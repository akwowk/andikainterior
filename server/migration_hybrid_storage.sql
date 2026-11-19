-- Migration: Hybrid Storage (Google Drive + Cloudflare R2) for Andika Interior
-- Aman dijalankan berulang kali tanpa merusak data lama.

USE furniture;

-- 1. Tambahkan kolom hybrid storage ke tabel furniture_catalog
ALTER TABLE furniture_catalog
  ADD COLUMN IF NOT EXISTS original_drive_file_id VARCHAR(255) NULL AFTER image_url,
  ADD COLUMN IF NOT EXISTS original_drive_url VARCHAR(2048) NULL AFTER original_drive_file_id,
  ADD COLUMN IF NOT EXISTS thumbnail_r2_key VARCHAR(500) NULL AFTER original_drive_url,
  ADD COLUMN IF NOT EXISTS thumbnail_url VARCHAR(2048) NULL AFTER thumbnail_r2_key,
  ADD COLUMN IF NOT EXISTS medium_r2_key VARCHAR(500) NULL AFTER thumbnail_url,
  ADD COLUMN IF NOT EXISTS medium_url VARCHAR(2048) NULL AFTER medium_r2_key,
  ADD COLUMN IF NOT EXISTS original_filename VARCHAR(255) NULL AFTER medium_url,
  ADD COLUMN IF NOT EXISTS original_mime_type VARCHAR(100) NULL AFTER original_filename,
  ADD COLUMN IF NOT EXISTS original_size BIGINT NULL AFTER original_mime_type,
  ADD COLUMN IF NOT EXISTS original_width INT NULL AFTER original_size,
  ADD COLUMN IF NOT EXISTS original_height INT NULL AFTER original_width,
  ADD COLUMN IF NOT EXISTS processing_status VARCHAR(50) NOT NULL DEFAULT 'completed' AFTER original_height;

-- 2. Migrasi data lama: isi thumbnail_url & original_drive_url dari image_url lama jika masih kosong
UPDATE furniture_catalog
SET thumbnail_url = image_url,
    original_drive_url = image_url,
    processing_status = 'legacy'
WHERE (thumbnail_url IS NULL OR thumbnail_url = '') AND image_url IS NOT NULL;

