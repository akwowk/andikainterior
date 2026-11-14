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

export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(`[MariaDB] Connected to database '${process.env.DB_NAME || 'furniture'}' successfully.`);
    conn.release();
    return true;
  } catch (err) {
    console.error('[MariaDB] Connection error:', err.message);
    return false;
  }
}

