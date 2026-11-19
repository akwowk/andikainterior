import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Ensure .env is always loaded from project root regardless of cwd
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'ILHAM2705I',
  database: process.env.DB_NAME || 'furniture',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function ensureCatalogSchema() {
  try {
    const [columns] = await pool.query('SHOW COLUMNS FROM furniture_catalog');
    const existing = new Set(columns.map((c) => c.Field));

    const columnsToAdd = [
      { name: 'original_drive_file_id', type: 'VARCHAR(255) NULL' },
      { name: 'original_drive_url', type: 'VARCHAR(2048) NULL' },
      { name: 'thumbnail_r2_key', type: 'VARCHAR(500) NULL' },
      { name: 'thumbnail_url', type: 'VARCHAR(2048) NULL' },
      { name: 'medium_r2_key', type: 'VARCHAR(500) NULL' },
      { name: 'medium_url', type: 'VARCHAR(2048) NULL' },
      { name: 'original_filename', type: 'VARCHAR(255) NULL' },
      { name: 'original_mime_type', type: 'VARCHAR(100) NULL' },
      { name: 'original_size', type: 'BIGINT NULL' },
      { name: 'original_width', type: 'INT NULL' },
      { name: 'original_height', type: 'INT NULL' },
      { name: 'processing_status', type: "VARCHAR(50) NOT NULL DEFAULT 'completed'" },
    ];

    for (const col of columnsToAdd) {
      if (!existing.has(col.name)) {
        await pool.query(`ALTER TABLE furniture_catalog ADD COLUMN ${col.name} ${col.type}`);
        console.log(`[Database Migration] Added column ${col.name} to furniture_catalog.`);
      }
    }

    // Backfill legacy items if thumbnail_url is empty
    await pool.query(`
      UPDATE furniture_catalog
      SET thumbnail_url = image_url,
          original_drive_url = image_url,
          processing_status = 'legacy'
      WHERE (thumbnail_url IS NULL OR thumbnail_url = '') AND image_url IS NOT NULL
    `);

    console.log('[Database Migration] Schema for furniture_catalog is up to date.');
    return true;
  } catch (err) {
    console.warn('[Database Migration Notice] Could not auto-migrate furniture_catalog columns:', err.message);
    return false;
  }
}

export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(`[MariaDB] Connected to database '${process.env.DB_NAME || 'furniture'}' successfully.`);
    conn.release();
    await ensureCatalogSchema();
    return true;
  } catch (err) {
    console.error('[MariaDB] Connection error:', err.message);
    return false;
  }
}

