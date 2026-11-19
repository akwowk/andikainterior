import crypto from 'node:crypto';
import path from 'node:path';
import { processImageVariants, validateMagicBytes } from './imageProcessor.js';
import { uploadToGoogleDriveWithMeta, deleteFromGoogleDrive } from './googleDrive.js';
import { uploadToR2, deleteFromR2, isR2Configured } from './r2Storage.js';

/**
 * Uploads an image using the Hybrid Image Architecture:
 * - Original -> Google Drive
 * - Thumbnail (WebP, max 300px, Q75) -> Cloudflare R2
 * - Medium (WebP, max 800px, Q82) -> Cloudflare R2
 *
 * Implements atomic cleanup on failure and returns full metadata.
 */
export async function uploadHybridImage(file) {
  if (!file) {
    throw new Error('File gambar tidak ditemukan.');
  }

  const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
  if (!fileBuffer || fileBuffer.length === 0) {
    throw new Error('Buffer file kosong.');
  }

  // 1. Validate magic bytes & size (Max 10 MB)
  if (fileBuffer.length > 10 * 1024 * 1024) {
    throw new Error('Ukuran file melebihi batas maksimal 10 MB.');
  }

  const magic = validateMagicBytes(fileBuffer);
  if (!magic.valid) {
    throw new Error(magic.error);
  }

  // 2. Process image variants with Sharp (Thumbnail 300px & Medium 800px)
  const variants = await processImageVariants(fileBuffer);

  const imageId = crypto.randomUUID();
  const safeOriginalName = path.basename(file.originalname || `image-${imageId}${magic.ext}`).replace(/[^a-zA-Z0-9._-]/g, '_');

  let driveResult = null;
  let thumbResult = null;
  let mediumResult = null;

  try {
    // 3. Upload Original to Google Drive
    driveResult = await uploadToGoogleDriveWithMeta({
      ...file,
      originalname: safeOriginalName,
      buffer: fileBuffer,
      mimetype: magic.mime,
    });

    if (!driveResult || !driveResult.url) {
      throw new Error('Gagal menyimpan file original ke Google Drive.');
    }

    // 4. Upload Thumbnail and Medium to Cloudflare R2
    const thumbKey = `catalog/thumbnails/${imageId}_thumb.webp`;
    const mediumKey = `catalog/medium/${imageId}_medium.webp`;

    thumbResult = await uploadToR2({
      key: thumbKey,
      buffer: variants.thumbnail.buffer,
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000, immutable',
    });

    mediumResult = await uploadToR2({
      key: mediumKey,
      buffer: variants.medium.buffer,
      contentType: 'image/webp',
      cacheControl: 'public, max-age=31536000, immutable',
    });

    // 5. Build full metadata
    return {
      id: imageId,
      original_drive_file_id: driveResult.fileId || null,
      original_drive_url: driveResult.url,
      thumbnail_r2_key: thumbResult.key,
      thumbnail_url: thumbResult.url,
      medium_r2_key: mediumResult.key,
      medium_url: mediumResult.url,
      original_filename: safeOriginalName,
      original_mime_type: magic.mime,
      original_size: variants.original.size,
      original_width: variants.original.width,
      original_height: variants.original.height,
      processing_status: 'completed',
      // Backward-compatible properties
      url: thumbResult.url || driveResult.url,
      imageUrl: thumbResult.url || driveResult.url,
      thumbnailWidth: variants.thumbnail.width,
      thumbnailHeight: variants.thumbnail.height,
      mediumWidth: variants.medium.width,
      mediumHeight: variants.medium.height,
    };
  } catch (uploadErr) {
    console.error('[Hybrid Upload Error] Failure detected during multi-target upload. Initiating cleanup...', uploadErr.message);

    // Atomic Cleanup: Roll back any uploaded assets
    if (driveResult && driveResult.fileId) {
      try {
        await deleteFromGoogleDrive(driveResult.fileId);
      } catch (cleanErr) {
        console.error('[Hybrid Cleanup] Failed to clean Google Drive file:', cleanErr.message);
      }
    }

    if (thumbResult && thumbResult.key) {
      try {
        await deleteFromR2(thumbResult.key);
      } catch (cleanErr) {
        console.error('[Hybrid Cleanup] Failed to clean thumbnail from R2:', cleanErr.message);
      }
    }

    if (mediumResult && mediumResult.key) {
      try {
        await deleteFromR2(mediumResult.key);
      } catch (cleanErr) {
        console.error('[Hybrid Cleanup] Failed to clean medium from R2:', cleanErr.message);
      }
    }

    throw new Error('Proses upload hybrid gagal dan aset telah dibersihkan: ' + uploadErr.message);
  }
}

