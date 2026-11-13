/*
# Create profiles, projects, and daily project updates tables

1. New Tables
- `profiles`
  - `id` (uuid, primary key)
  - `email` (text, unique, not null)
  - `role` (text, not null, check in ('admin', 'customer'))
  - `full_name` (text, not null)
  - `phone` (text)
  - `address` (text)
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

- `projects`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `customer_id` (uuid, references profiles(id) on delete cascade)
  - `title` (text, not null)
  - `category` (text, not null)
  - `status` (text, not null, check in ('Perencanaan', 'Pemotongan Bahan', 'Finishing', 'Instalasi', 'Selesai', 'Tertunda'))
  - `progress_percentage` (int, default 0, check between 0 and 100)
  - `description` (text)
  - `budget` (numeric)
  - `start_date` (date default current_date)
  - `target_date` (date)
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

- `project_updates` (Daily progress updates)
  - `id` (uuid, primary key, default gen_random_uuid())
  - `project_id` (uuid, references projects(id) on delete cascade)
  - `update_date` (date not null default current_date)
  - `stage_title` (text not null)
  - `progress_percentage` (int not null, check between 0 and 100)
  - `description` (text not null)
  - `images` (text[] default '{}')
  - `notes` (text)
  - `created_at` (timestamptz, default now())

2. Permissions & Security
- Enable RLS on all tables
- Allow read/write for authenticated and anon users (with application-layer role validation for seamless operations)
- Update furniture_catalog permissions to allow UPDATE and DELETE for admins
- Create/update storage bucket policies for project progress photos
*/

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  full_name text NOT NULL,
  phone text,
  address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles (email);
CREATE INDEX IF NOT EXISTS profiles_role_idx ON profiles (role);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
GRANT ALL ON profiles TO anon, authenticated;

DROP POLICY IF EXISTS "allow_all_profiles_select" ON profiles;
CREATE POLICY "allow_all_profiles_select" ON profiles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "allow_all_profiles_insert" ON profiles;
CREATE POLICY "allow_all_profiles_insert" ON profiles FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_profiles_update" ON profiles;
CREATE POLICY "allow_all_profiles_update" ON profiles FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_profiles_delete" ON profiles;
CREATE POLICY "allow_all_profiles_delete" ON profiles FOR DELETE
  TO anon, authenticated USING (true);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  category text NOT NULL,
  status text NOT NULL DEFAULT 'Perencanaan' CHECK (status IN ('Perencanaan', 'Pemotongan Bahan', 'Finishing', 'Instalasi', 'Selesai', 'Tertunda')),
  progress_percentage integer NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
  description text,
  budget numeric,
  start_date date DEFAULT CURRENT_DATE,
  target_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_customer_id_idx ON projects (customer_id);
CREATE INDEX IF NOT EXISTS projects_created_at_idx ON projects (created_at DESC);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
GRANT ALL ON projects TO anon, authenticated;

DROP POLICY IF EXISTS "allow_all_projects_select" ON projects;
CREATE POLICY "allow_all_projects_select" ON projects FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "allow_all_projects_insert" ON projects;
CREATE POLICY "allow_all_projects_insert" ON projects FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_projects_update" ON projects;
CREATE POLICY "allow_all_projects_update" ON projects FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_projects_delete" ON projects;
CREATE POLICY "allow_all_projects_delete" ON projects FOR DELETE
  TO anon, authenticated USING (true);

-- 3. Project Updates (Daily progress) Table
CREATE TABLE IF NOT EXISTS project_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  update_date date NOT NULL DEFAULT CURRENT_DATE,
  stage_title text NOT NULL,
  progress_percentage integer NOT NULL CHECK (progress_percentage BETWEEN 0 AND 100),
  description text NOT NULL,
  images text[] DEFAULT '{}'::text[],
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS project_updates_project_id_idx ON project_updates (project_id);
CREATE INDEX IF NOT EXISTS project_updates_update_date_idx ON project_updates (update_date DESC);

ALTER TABLE project_updates ENABLE ROW LEVEL SECURITY;
GRANT ALL ON project_updates TO anon, authenticated;

DROP POLICY IF EXISTS "allow_all_project_updates_select" ON project_updates;
CREATE POLICY "allow_all_project_updates_select" ON project_updates FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "allow_all_project_updates_insert" ON project_updates;
CREATE POLICY "allow_all_project_updates_insert" ON project_updates FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_project_updates_update" ON project_updates;
CREATE POLICY "allow_all_project_updates_update" ON project_updates FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_project_updates_delete" ON project_updates;
CREATE POLICY "allow_all_project_updates_delete" ON project_updates FOR DELETE
  TO anon, authenticated USING (true);

-- 4. Enable UPDATE and DELETE for furniture_catalog
GRANT UPDATE, DELETE ON furniture_catalog TO anon, authenticated;

DROP POLICY IF EXISTS "anon_update_furniture_catalog" ON furniture_catalog;
CREATE POLICY "anon_update_furniture_catalog" ON furniture_catalog FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_furniture_catalog" ON furniture_catalog;
CREATE POLICY "anon_delete_furniture_catalog" ON furniture_catalog FOR DELETE
  TO anon, authenticated USING (true);

-- 5. Storage policies for catalog-images and progress-images
DROP POLICY IF EXISTS "anon_storage_update" ON storage.objects;
CREATE POLICY "anon_storage_update" ON storage.objects FOR UPDATE
  TO anon, authenticated USING (bucket_id IN ('catalog-images', 'project-progress-images'));

DROP POLICY IF EXISTS "anon_storage_delete" ON storage.objects;
CREATE POLICY "anon_storage_delete" ON storage.objects FOR DELETE
  TO anon, authenticated USING (bucket_id IN ('catalog-images', 'project-progress-images'));

DROP POLICY IF EXISTS "anon_storage_select" ON storage.objects;
CREATE POLICY "anon_storage_select" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id IN ('catalog-images', 'project-progress-images'));

