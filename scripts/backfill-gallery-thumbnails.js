import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { pool } from '../server/db.js';
import { getGoogleDriveImage } from '../server/googleDrive.js';
import { isR2Configured, uploadToR2 } from '../server/r2Storage.js';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const ids = [...new Set(args.filter((arg) => arg !== '--apply'))];

async function backfill(id) {
  const [[row]] = await pool.execute(
    `SELECT image_url, thumbnail_url, medium_url, original_drive_url, original_drive_file_id
     FROM furniture_catalog WHERE id = ?`,
    [id],
  );
  if (!row) throw new Error('Gallery record not found.');
  if (/_card640\.webp$/.test(row.thumbnail_url || '')) {
    console.log(`#${id}: gallery thumbnail already present.`);
    return;
  }

  const source = row.original_drive_url || row.image_url;
  const driveId = row.original_drive_file_id
    || source.match(/^(?:\/api\/drive-image\/|https:\/\/lh3\.googleusercontent\.com\/d\/|https:\/\/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?id=))([\w-]+)/)?.[1];
  if (!driveId || !/^[\w-]+$/.test(driveId)) throw new Error('No supported Google Drive original.');
  if (!apply) {
    console.log(`#${id}: eligible for a 640 px WebP card thumbnail.`);
    return;
  }

  const original = await getGoogleDriveImage(driveId);
  if (!original) throw new Error('Google Drive original unavailable.');
  const thumbnail = await sharp(original.buffer, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 76, effort: 4 })
    .toBuffer();
  const version = createHash('sha256').update(thumbnail).digest('hex').slice(0, 24);
  const result = await uploadToR2({
    key: `catalog/thumbnails/${id}-${version}_card640.webp`,
    buffer: thumbnail,
  });

  // Keep the original URL and preview variant available. Avoid overwriting a concurrent edit.
  const [update] = await pool.execute(
    `UPDATE furniture_catalog
     SET thumbnail_url = ?, thumbnail_r2_key = ?,
         original_drive_url = COALESCE(NULLIF(original_drive_url, ''), ?),
         medium_url = COALESCE(NULLIF(medium_url, ''), ?)
     WHERE id = ? AND image_url = ? AND thumbnail_url <=> ? AND medium_url <=> ?
       AND original_drive_url <=> ? AND original_drive_file_id <=> ?`,
    [result.url, result.key, source, row.thumbnail_url || row.image_url,
      id, row.image_url, row.thumbnail_url, row.medium_url, row.original_drive_url, row.original_drive_file_id],
  );
  if (!update.affectedRows) throw new Error('Image changed during processing. Database update skipped.');
  console.log(`#${id}: thumbnail saved (${thumbnail.length} bytes).`);
}

try {
  if (!ids.length || ids.some((id) => !/^[1-9]\d{0,9}$/.test(id))) {
    throw new Error('Usage: node scripts/backfill-gallery-thumbnails.js [--apply] ID [ID ...]');
  }
  if (apply && !isR2Configured()) throw new Error('Cloudflare R2 credentials are required.');
  for (const id of ids) {
    try {
      await backfill(id);
    } catch (error) {
      console.error(`#${id}: ${error.message}`);
      process.exitCode = 1;
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
