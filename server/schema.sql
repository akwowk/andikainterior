-- Schema for MariaDB database 'furniture'
CREATE DATABASE IF NOT EXISTS furniture CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE furniture;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NULL,
  address TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status ENUM('Perencanaan', 'Pemotongan Bahan', 'Finishing', 'Instalasi', 'Selesai', 'Tertunda') NOT NULL DEFAULT 'Perencanaan',
  progress_percentage INT NOT NULL DEFAULT 0,
  description TEXT NULL,
  budget DECIMAL(15, 2) NULL,
  start_date DATE NULL,
  target_date DATE NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS project_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  update_date DATE NOT NULL,
  stage_title VARCHAR(255) NOT NULL,
  progress_percentage INT NOT NULL,
  description TEXT NOT NULL,
  images LONGTEXT NULL,
  notes TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS furniture_catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NULL,
  image_url VARCHAR(2048) NOT NULL,
  original_drive_file_id VARCHAR(255) NULL,
  original_drive_url VARCHAR(2048) NULL,
  thumbnail_r2_key VARCHAR(500) NULL,
  thumbnail_url VARCHAR(2048) NULL,
  medium_r2_key VARCHAR(500) NULL,
  medium_url VARCHAR(2048) NULL,
  original_filename VARCHAR(255) NULL,
  original_mime_type VARCHAR(100) NULL,
  original_size BIGINT NULL,
  original_width INT NULL,
  original_height INT NULL,
  processing_status VARCHAR(50) NOT NULL DEFAULT 'completed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS catalog_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  address TEXT NULL,
  phone VARCHAR(100) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS material_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NULL,
  price DECIMAL(15, 2) NOT NULL DEFAULT 0,
  unit VARCHAR(50) NOT NULL DEFAULT 'pcs',
  store_name VARCHAR(255) NOT NULL,
  notes TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO catalog_categories (name) VALUES
('Kitchen Set'),
('Lemari'),
('Walk-in Closet'),
('Meja & Rak'),
('Furnitur Studio'),
('Lainnya');

-- Seed default admin if not exists (Password: admin123 hashed with bcrypt)
INSERT INTO users (email, password, role, full_name, phone, address)
VALUES ('admin@arkayafurniture.com', '$2b$10$h5cg.ERVoIIabeDxkfY/UOGGfEy3stpRNCXqJkdvax3rp6aZbJjy2', 'admin', 'Administrator Arkaya', '081234567890', 'Workshop Arkaya, Bandung')
ON DUPLICATE KEY UPDATE email=email;

-- Seed initial customer demo if not exists (Password: rina123 hashed with bcrypt)
INSERT INTO users (email, password, role, full_name, phone, address)
VALUES ('rina@gmail.com', '$2b$10$P5I8213bLOFWBnWDUVPQU.X/wdPS3x.AI8jAKX6kb0b6CoUKzAKLS', 'customer', 'Ibu Rina Setiawan', '081298765432', 'Komp. Setiabudi Regency Blok C No. 12, Bandung')
ON DUPLICATE KEY UPDATE email=email;

-- Seed initial project for demo customer if none exists
INSERT INTO projects (id, customer_id, title, category, status, progress_percentage, description, budget, start_date, target_date)
SELECT 1, u.id, 'Kitchen Set L-Shape Modern Minimalis', 'Kitchen Set', 'Finishing', 75,
       'Kitchen set L-shape 3.2 x 2.4 meter. Rangka Blockboard melamin 18mm, finishing HPL Taco kombinasi Warm Woodgrain & Soft White Matte. Top table Solid Surface White Carara, rak piring stainless tarik.',
       38500000, '2026-11-01', '2026-11-25'
FROM users u WHERE u.email = 'rina@gmail.com' AND NOT EXISTS (SELECT 1 FROM projects WHERE id = 1);

-- Seed initial updates for demo project if none exists
INSERT INTO project_updates (project_id, update_date, stage_title, progress_percentage, description, images, notes)
SELECT 1, '2026-11-13', 'Pemasangan Top Table Solid Surface & Kelistrikan Lampu LED', 75,
       'Solid surface selesai dipasang dan disambung rata tanpa nat yang terlihat. Lubang sink undermount dan kompor tanam sudah dipotong presisi. Lampu LED warm white bawah kabinet atas telah terpasang dan diuji.',
       '["https://images.pexels.com/photos/6908565/pexels-photo-6908565.jpeg?auto=compress&cs=tinysrgb&h=650&w=940","https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]',
       'Besok dilanjutkan pemasangan pintu kabinet dan handle profil aluminium.'
WHERE EXISTS (SELECT 1 FROM projects WHERE id = 1) AND NOT EXISTS (SELECT 1 FROM project_updates WHERE project_id = 1 AND stage_title LIKE 'Pemasangan Top Table%');

INSERT INTO project_updates (project_id, update_date, stage_title, progress_percentage, description, images, notes)
SELECT 1, '2026-11-08', 'Instalasi Modul Kabinet Bawah & Rel Laci Tandem Slow-Motion', 50,
       'Modul kabinet bawah diangkut dari workshop ke lokasi. Dilakukan penyetelan kaki leveling waterpass agar presisi rata air. Rel laci tandem slow-motion diuji kelancaran buka-tutupnya.',
       '["https://images.pexels.com/photos/6580380/pexels-photo-6580380.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"]',
       'Kondisi dinding dapur sedikit miring 3mm, sudah disesuaikan dengan pengganjal khusus agar tetap rata sempurna.'
WHERE EXISTS (SELECT 1 FROM projects WHERE id = 1) AND NOT EXISTS (SELECT 1 FROM project_updates WHERE project_id = 1 AND stage_title LIKE 'Instalasi Modul Kabinet%');

