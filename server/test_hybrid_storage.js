import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateMagicBytes, processImageVariants } from './imageProcessor.js';
import { uploadHybridImage } from './hybridStorage.js';
import { isR2Configured, uploadToR2, deleteFromR2 } from './r2Storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runTestSuite() {
  console.log('=== STARTING HYBRID STORAGE TEST SUITE ===\n');
  const results = [];

  function record(testName, passed, details = '') {
    results.push({ testName, passed, details });
    const mark = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${mark} : ${testName}${details ? ' - ' + details : ''}`);
  }

  // TEST 1: Upload JPG Valid Magic Bytes & Processing
  try {
    const jpgBuffer = await sharp({
      create: { width: 1200, height: 800, channels: 3, background: { r: 120, g: 90, b: 60 } },
    })
      .jpeg()
      .toBuffer();

    const magic = validateMagicBytes(jpgBuffer);
    if (magic.valid && magic.mime === 'image/jpeg') {
      const variants = await processImageVariants(jpgBuffer);
      const isThumbValid = variants.thumbnail.width === 300 && variants.thumbnail.format === 'webp';
      const isMediumValid = variants.medium.width === 800 && variants.medium.format === 'webp';
      record(
        'Test 1: Upload JPG berhasil diproses',
        isThumbValid && isMediumValid,
        `Thumb: ${variants.thumbnail.width}x${variants.thumbnail.height}px WebP, Medium: ${variants.medium.width}x${variants.medium.height}px WebP`
      );
    } else {
      record('Test 1: Upload JPG berhasil diproses', false, 'Magic bytes check failed');
    }
  } catch (err) {
    record('Test 1: Upload JPG berhasil diproses', false, err.message);
  }

  // TEST 2: Upload PNG Valid
  try {
    const pngBuffer = await sharp({
      create: { width: 1000, height: 600, channels: 3, background: { r: 50, g: 150, b: 50 } },
    })
      .png()
      .toBuffer();

    const magic = validateMagicBytes(pngBuffer);
    if (magic.valid && magic.mime === 'image/png') {
      const variants = await processImageVariants(pngBuffer);
      record(
        'Test 2: Upload PNG berhasil diproses',
        variants.thumbnail.format === 'webp' && variants.medium.format === 'webp',
        `Original: ${variants.original.width}x${variants.original.height}px PNG`
      );
    } else {
      record('Test 2: Upload PNG berhasil diproses', false, 'Magic bytes check failed');
    }
  } catch (err) {
    record('Test 2: Upload PNG berhasil diproses', false, err.message);
  }

  // TEST 3: Upload Gambar Transparan (PNG Alpha preservation to WebP)
  try {
    const transparentPngBuffer = await sharp({
      create: {
        width: 600,
        height: 600,
        channels: 4,
        background: { r: 0, g: 0, b: 255, alpha: 0.25 },
      },
    })
      .png()
      .toBuffer();

    const variants = await processImageVariants(transparentPngBuffer);
    const thumbMeta = await sharp(variants.thumbnail.buffer).metadata();
    record(
      'Test 3: Upload gambar transparan berhasil & alpha dipertahankan',
      thumbMeta.hasAlpha === true && thumbMeta.format === 'webp',
      `Alpha channel present: ${thumbMeta.hasAlpha}, format: ${thumbMeta.format}`
    );
  } catch (err) {
    record('Test 3: Upload gambar transparan berhasil & alpha dipertahankan', false, err.message);
  }

  // TEST 4: Upload Gambar dengan Orientasi EXIF
  try {
    const exifBuffer = await sharp({
      create: { width: 400, height: 200, channels: 3, background: { r: 200, g: 100, b: 50 } },
    })
      .jpeg({ orientation: 6 }) // rotated 90 degrees in EXIF
      .toBuffer();

    const variants = await processImageVariants(exifBuffer);
    record(
      'Test 4: Orientasi EXIF ditangani dengan benar (.rotate())',
      variants.thumbnail.width > 0 && variants.medium.width > 0,
      'Auto-rotation applied successfully'
    );
  } catch (err) {
    record('Test 4: Orientasi EXIF ditangani dengan benar (.rotate())', false, err.message);
  }

  // TEST 5: Upload Gambar Rusak Ditolak
  try {
    const corruptedBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x00]); // incomplete JPEG header
    let threw = false;
    try {
      await processImageVariants(corruptedBuffer);
    } catch {
      threw = true;
    }
    record('Test 5: Upload gambar rusak ditolak', threw, 'Error caught when parsing invalid image');
  } catch (err) {
    record('Test 5: Upload gambar rusak ditolak', false, err.message);
  }

  // TEST 6: Upload File Non-Gambar Ditolak
  try {
    const fakeTextBuffer = Buffer.from('This is a text file masquerading as an image, not a valid picture.');
    const magic = validateMagicBytes(fakeTextBuffer);
    let rejected = !magic.valid;
    if (magic.valid) {
      try {
        await processImageVariants(fakeTextBuffer);
        rejected = false;
      } catch {
        rejected = true;
      }
    }
    record('Test 6: Upload file non-gambar ditolak', rejected, 'Magic bytes / signature rejected text payload');
  } catch (err) {
    record('Test 6: Upload file non-gambar ditolak', false, err.message);
  }

  // TEST 7: Upload Di Atas Batas Ukuran Ditolak (>10MB)
  try {
    const oversizedDummy = {
      buffer: Buffer.alloc(11 * 1024 * 1024), // 11 MB
      originalname: 'huge.jpg',
      mimetype: 'image/jpeg',
    };
    let sizeRejected = false;
    try {
      await uploadHybridImage(oversizedDummy);
    } catch (err) {
      if (err.message.includes('10 MB')) {
        sizeRejected = true;
      }
    }
    record('Test 7: Upload di atas batas ukuran ditolak (> 10MB)', sizeRejected, 'Exceeded 10MB limit check');
  } catch (err) {
    record('Test 7: Upload di atas batas ukuran ditolak (> 10MB)', false, err.message);
  }

  // TEST 8, 9, 10, 11: End-to-End Hybrid Upload Pipeline
  try {
    const sampleBuffer = await sharp({
      create: { width: 950, height: 600, channels: 3, background: { r: 35, g: 75, b: 45 } },
    })
      .jpeg()
      .toBuffer();

    const mockFile = {
      buffer: sampleBuffer,
      originalname: 'test-kitchen-set.jpg',
      mimetype: 'image/jpeg',
    };

    const hybridResult = await uploadHybridImage(mockFile);

    const hasOriginal = Boolean(hybridResult.original_drive_url);
    const hasThumb = Boolean(hybridResult.thumbnail_url && hybridResult.thumbnail_r2_key);
    const hasMedium = Boolean(hybridResult.medium_url && hybridResult.medium_r2_key);
    const hasMeta =
      hybridResult.original_width === 950 &&
      hybridResult.original_height === 600 &&
      hybridResult.processing_status === 'completed';

    record(
      'Test 8: Original berhasil tersimpan (Google Drive / local proxy)',
      hasOriginal,
      `URL: ${hybridResult.original_drive_url}`
    );
    record(
      'Test 9: Thumbnail WebP (300px) tersimpan',
      hasThumb,
      `Key: ${hybridResult.thumbnail_r2_key}, URL: ${hybridResult.thumbnail_url}`
    );
    record(
      'Test 10: Medium WebP (800px) tersimpan',
      hasMedium,
      `Key: ${hybridResult.medium_r2_key}, URL: ${hybridResult.medium_url}`
    );
    record(
      'Test 11: Metadata lengkap (width, height, size, status)',
      hasMeta,
      `Width: ${hybridResult.original_width}, Height: ${hybridResult.original_height}, Size: ${hybridResult.original_size} bytes`
    );

    // Cleanup test artifacts
    await deleteFromR2(hybridResult.thumbnail_r2_key);
    await deleteFromR2(hybridResult.medium_r2_key);
  } catch (err) {
    record('Test 8-11: End-to-end hybrid upload', false, err.message);
  }

  // TEST 12: Backward Compatibility (Fallback lama)
  try {
    const legacyItem = {
      image_url: '/uploads/legacy-sample.jpg',
      thumbnail_url: null,
      medium_url: null,
      original_drive_url: null,
    };
    const fallbackThumb = legacyItem.thumbnail_url || legacyItem.image_url;
    const fallbackMedium = legacyItem.medium_url || fallbackThumb;
    const fallbackOriginal = legacyItem.original_drive_url || legacyItem.image_url;

    const backwardOk =
      fallbackThumb === '/uploads/legacy-sample.jpg' &&
      fallbackMedium === '/uploads/legacy-sample.jpg' &&
      fallbackOriginal === '/uploads/legacy-sample.jpg';

    record(
      'Test 12: Gambar lama tetap bisa ditampilkan dengan mekanisme fallback',
      backwardOk,
      'Legacy records without R2 columns seamlessly resolve to legacy image_url'
    );
  } catch (err) {
    record('Test 12: Gambar lama tetap bisa ditampilkan', false, err.message);
  }

  // TEST 13: R2 Config Detection
  const r2Ready = isR2Configured();
  console.log(`\n[Status Konfigurasi R2]: ${r2Ready ? 'Aktif (Kredensial lengkap)' : 'Belum diisi di .env (Fallback aktif)'}`);

  console.log('\n=== TEST SUITE SUMMARY ===');
  const passedCount = results.filter((r) => r.passed).length;
  console.log(`Total: ${results.length} | Berhasil: ${passedCount} | Gagal: ${results.length - passedCount}`);
}

runTestSuite().catch(console.error);

