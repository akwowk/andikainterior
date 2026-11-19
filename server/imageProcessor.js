import sharp from 'sharp';

/**
 * Validates file buffer by checking signature (magic bytes).
 * Supported: JPEG, PNG, WebP, GIF
 */
export function validateMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) {
    return { valid: false, error: 'File kosong atau ukuran terlalu kecil.' };
  }

  // Check JPEG (FF D8 FF)
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mime: 'image/jpeg', ext: '.jpg' };
  }

  // Check PNG (89 50 4E 47 0D 0A 1A 0A)
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, mime: 'image/png', ext: '.png' };
  }

  // Check WebP (RIFF .... WEBP)
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { valid: true, mime: 'image/webp', ext: '.webp' };
  }

  // Check GIF (GIF87a or GIF89a)
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return { valid: true, mime: 'image/gif', ext: '.gif' };
  }

  return {
    valid: false,
    error: 'Format file tidak didukung. Harap unggah gambar bertipe JPG, PNG, atau WebP.',
  };
}

/**
 * Process original image buffer using Sharp to produce:
 * 1. Thumbnail WebP (max width 300px, Q75, aspect ratio preserved, without enlargement)
 * 2. Medium WebP (max width 800px, Q82, aspect ratio preserved, without enlargement)
 * Automatically handles EXIF orientation and preserves transparency for PNG.
 */
export async function processImageVariants(buffer) {
  // 1. Verify buffer with magic bytes
  const magicCheck = validateMagicBytes(buffer);
  if (!magicCheck.valid) {
    throw new Error(magicCheck.error);
  }

  // 2. Read image metadata with Sharp & verify file integrity
  let metadata;
  try {
    metadata = await sharp(buffer).metadata();
  } catch (err) {
    throw new Error('File gambar rusak atau tidak valid: ' + err.message);
  }

  if (!metadata.width || !metadata.height) {
    throw new Error('Dimensi gambar tidak valid.');
  }

  const originalWidth = metadata.width;
  const originalHeight = metadata.height;
  const originalFormat = metadata.format || magicCheck.ext.replace('.', '');

  // 3. Generate Thumbnail: WebP, max width 300px, quality 75, without enlargement, keep aspect ratio
  const thumbnailBuffer = await sharp(buffer)
    .rotate() // auto-orient based on EXIF
    .resize({
      width: 300,
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({
      quality: 75,
      alphaQuality: 90, // preserve alpha channel for PNG/transparent sources
      effort: 4,
    })
    .toBuffer();

  const thumbMeta = await sharp(thumbnailBuffer).metadata();

  // 4. Generate Medium: WebP, max width 800px, quality 82, without enlargement, keep aspect ratio
  const mediumBuffer = await sharp(buffer)
    .rotate() // auto-orient based on EXIF
    .resize({
      width: 800,
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({
      quality: 82,
      alphaQuality: 90,
      effort: 4,
    })
    .toBuffer();

  const mediumMeta = await sharp(mediumBuffer).metadata();

  return {
    original: {
      buffer,
      width: originalWidth,
      height: originalHeight,
      format: originalFormat,
      size: buffer.length,
      mime: magicCheck.mime,
    },
    thumbnail: {
      buffer: thumbnailBuffer,
      width: thumbMeta.width,
      height: thumbMeta.height,
      format: 'webp',
      size: thumbnailBuffer.length,
      mime: 'image/webp',
    },
    medium: {
      buffer: mediumBuffer,
      width: mediumMeta.width,
      height: mediumMeta.height,
      format: 'webp',
      size: mediumBuffer.length,
      mime: 'image/webp',
    },
  };
}

