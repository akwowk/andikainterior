/*
# Create furniture catalog table and image storage bucket

1. New Tables
- `furniture_catalog`: one row per example furniture photo shown on the catalog page.
  - `id` (uuid, primary key)
  - `title` (text, required, max 120 characters)
  - `category` (text, required, one of: Kitchen Set, Lemari, Walk-in Closet, Meja & Rak, Furnitur Studio, Lainnya)
  - `description` (text, optional, max 500 characters)
  - `image_url` (text, required, public URL of the uploaded image)
  - `created_at` (timestamptz, upload time, used for newest/oldest sorting)

2. Storage
- New public bucket `catalog-images` for uploaded photos. Limited to 5 MB per file and to JPEG, PNG, and WebP.

3. Security
- Row level security enabled on `furniture_catalog`.
- The catalog is public and has no sign-in, so the anon and authenticated roles can read and add entries. Updates and deletes are not allowed from the app.
- Uploads to `catalog-images` are allowed for anon and authenticated only inside that bucket, and the bucket enforces size and file type limits.

4. Important notes
- No existing data is changed or removed.
- Re-running this migration is safe: all statements are idempotent.
*/

CREATE TABLE IF NOT EXISTS furniture_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  category text NOT NULL CHECK (category IN ('Kitchen Set', 'Lemari', 'Walk-in Closet', 'Meja & Rak', 'Furnitur Studio', 'Lainnya')),
  description text CHECK (description IS NULL OR char_length(description) <= 500),
  image_url text NOT NULL CHECK (char_length(image_url) <= 2048),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS furniture_catalog_created_at_idx ON furniture_catalog (created_at DESC);

ALTER TABLE furniture_catalog ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON furniture_catalog TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_furniture_catalog" ON furniture_catalog;
CREATE POLICY "anon_select_furniture_catalog" ON furniture_catalog FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_furniture_catalog" ON furniture_catalog;
CREATE POLICY "anon_insert_furniture_catalog" ON furniture_catalog FOR INSERT
  TO anon, authenticated WITH CHECK (true);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'catalog-images',
  'catalog-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "anon_upload_catalog_images" ON storage.objects;
CREATE POLICY "anon_upload_catalog_images" ON storage.objects FOR INSERT
  TO anon, authenticated WITH CHECK (bucket_id = 'catalog-images');
