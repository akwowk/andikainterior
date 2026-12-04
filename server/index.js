import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { publicPages, siteOrigin } from '../seo.config.js';

// Load .env from project root with absolute path before anything else
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

import { pool, testConnection } from './db.js';
import { uploadToGoogleDrive, getGoogleDriveImage, deleteFromGoogleDrive } from './googleDrive.js';
import { uploadHybridImage } from './hybridStorage.js';
import { deleteFromR2 } from './r2Storage.js';
import bcrypt from 'bcryptjs';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function normalizeDriveUrl(url) {
  if (!url || typeof url !== 'string') return url;
  const matchLh3 = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (matchLh3) return `/api/drive-image/${matchLh3[1]}`;
  const matchDrive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (matchDrive) return `/api/drive-image/${matchDrive[1]}`;
  return url;
}

// Serve local uploads folder
const uploadsDir = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir, { index: false, redirect: false }));

// Google Drive Image Stream Proxy Endpoint
app.get('/api/drive-image/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const result = await getGoogleDriveImage(fileId);
    if (!result) {
      return res.status(404).send('Gambar tidak ditemukan di Google Drive.');
    }

    res.setHeader('Content-Type', result.contentType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.send(result.buffer);
  } catch (err) {
    console.error('Drive image proxy error:', err);
    res.status(500).send('Gagal memuat gambar');
  }
});

// Multer memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// Health check
app.get('/api/health', async (req, res) => {
  res.json({ status: 'ok', server: 'Andika Interior MariaDB Backend' });
});

// --- AUTH & CUSTOMERS ---
const adminSessionCookie = 'andika_admin_session';
const adminSessionLifetime = 8 * 60 * 60 * 1000;

function adminCookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: 'strict',
    secure: req.secure || req.get('X-Forwarded-Proto') === 'https',
    path: '/api',
  };
}

function signAdminSession(payload, passwordHash) {
  // Use the private account hash so sessions work across workers and expire on password changes.
  return createHmac('sha256', passwordHash).update(`admin-upload:${payload}`).digest('hex');
}

async function authenticateUser(email, password) {
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  const cleanEmail = email.trim().toLowerCase();
  const [rows] = await pool.query(
    'SELECT id, email, password, full_name, role, phone, address, created_at FROM users WHERE LOWER(email) = ?',
    [cleanEmail]
  );

  if (!rows.length) return null;

  const user = rows[0];
  let isMatch = false;

  // 1. Try bcrypt compare (secure hashed passwords)
  try {
    isMatch = await bcrypt.compare(password, user.password);
  } catch {
    isMatch = false;
  }

  // 2. Backward compatibility & auto-migration: if legacy plaintext matches, auto-hash and update
  if (!isMatch && user.password === password) {
    isMatch = true;
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, user.id]);
    user.password = hashedPassword;
    console.log(`[Security] Upgraded legacy password for user ${user.email} to bcrypt hash.`);
  }

  return isMatch ? user : null;
}

app.post('/api/auth/login', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan password wajib diisi.' });
    }

    const user = await authenticateUser(email, password);

    if (!user) {
      return res.status(401).json({ error: 'Email atau password salah.' });
    }

    if (user.role === 'admin') {
      const payload = `${user.id}.${Date.now() + adminSessionLifetime}`;
      const signature = signAdminSession(payload, user.password);
      res.cookie(adminSessionCookie, `${payload}.${signature}`, {
        ...adminCookieOptions(req),
        maxAge: adminSessionLifetime,
      });
    } else {
      res.clearCookie(adminSessionCookie, adminCookieOptions(req));
    }

    // Exclude password from response payload
    const { password: _, ...userSafe } = user;
    res.json(userSafe);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan pada database.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.clearCookie(adminSessionCookie, adminCookieOptions(req));
  res.sendStatus(204);
});

app.get('/api/auth/customers', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, email, full_name, role, phone, address, created_at FROM users WHERE role = "customer" ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Get customers error:', err);
    res.status(500).json({ error: 'Gagal mengambil data customer.' });
  }
});

app.post('/api/auth/customers', async (req, res) => {
  try {
    const { full_name, email, password, phone, address } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email tersebut sudah terdaftar.' });
    }

    // Hash password with bcrypt before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password, role, phone, address) VALUES (?, ?, ?, "customer", ?, ?)',
      [full_name.trim(), cleanEmail, hashedPassword, phone?.trim() || null, address?.trim() || null]
    );

    const newCustomerId = result.insertId;
    const [created] = await pool.query(
      'SELECT id, email, full_name, role, phone, address, created_at FROM users WHERE id = ?',
      [newCustomerId]
    );

    res.status(201).json(created[0]);
  } catch (err) {
    console.error('Create customer error:', err);
    res.status(500).json({ error: 'Gagal membuat akun customer.' });
  }
});

// --- PROJECTS ---
app.get('/api/projects', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*,
             u.id as cust_id, u.full_name as customer_name, u.email as customer_email,
             u.phone as customer_phone, u.address as customer_address
      FROM projects p
      LEFT JOIN users u ON p.customer_id = u.id
      ORDER BY p.created_at DESC
    `);

    const formatted = rows.map((p) => ({
      id: String(p.id),
      customer_id: String(p.customer_id),
      title: p.title,
      category: p.category,
      status: p.status,
      progress_percentage: Number(p.progress_percentage),
      description: p.description,
      budget: p.budget ? Number(p.budget) : null,
      start_date: p.start_date,
      target_date: p.target_date,
      created_at: p.created_at,
      updated_at: p.updated_at,
      customer: p.cust_id
        ? {
            id: String(p.cust_id),
            full_name: p.customer_name,
            email: p.customer_email,
            phone: p.customer_phone,
            address: p.customer_address,
          }
        : undefined,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Get projects error:', err);
    res.status(500).json({ error: 'Gagal mengambil data proyek.' });
  }
});

// Get all projects for a specific customer (query by ID or Email)
app.get('/api/projects/customer/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    const isNum = !isNaN(Number(identifier));

    const [rows] = await pool.query(
      `
      SELECT p.*,
             u.id as cust_id, u.full_name as customer_name, u.email as customer_email,
             u.phone as customer_phone, u.address as customer_address
      FROM projects p
      JOIN users u ON p.customer_id = u.id
      WHERE (p.customer_id = ? OR LOWER(u.email) = ?)
      ORDER BY p.created_at DESC
    `,
      [isNum ? Number(identifier) : -1, identifier.toLowerCase()]
    );

    const formatted = rows.map((p) => ({
      id: String(p.id),
      customer_id: String(p.customer_id),
      title: p.title,
      category: p.category,
      status: p.status,
      progress_percentage: Number(p.progress_percentage),
      description: p.description,
      budget: p.budget ? Number(p.budget) : null,
      start_date: p.start_date,
      target_date: p.target_date,
      created_at: p.created_at,
      updated_at: p.updated_at,
      customer: {
        id: String(p.cust_id),
        full_name: p.customer_name,
        email: p.customer_email,
        phone: p.customer_phone,
        address: p.customer_address,
      },
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Get customer projects error:', err);
    res.status(500).json({ error: 'Gagal mengambil data proyek customer.' });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const {
      customer_id,
      title,
      category,
      status = 'Perencanaan',
      progress_percentage = 0,
      description,
      budget,
      start_date,
      target_date,
    } = req.body;

    if (!customer_id || !title) {
      return res.status(400).json({ error: 'Customer dan nama proyek wajib diisi.' });
    }

    const [result] = await pool.query(
      `INSERT INTO projects
       (customer_id, title, category, status, progress_percentage, description, budget, start_date, target_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(customer_id),
        title.trim(),
        category,
        status,
        Number(progress_percentage) || 0,
        description?.trim() || null,
        budget ? Number(budget) : null,
        start_date || null,
        target_date || null,
      ]
    );

    const newId = result.insertId;
    const [rows] = await pool.query(
      `SELECT p.*,
              u.id as cust_id, u.full_name as customer_name, u.email as customer_email,
              u.phone as customer_phone, u.address as customer_address
       FROM projects p
       LEFT JOIN users u ON p.customer_id = u.id
       WHERE p.id = ?`,
      [newId]
    );

    const p = rows[0];
    res.status(201).json({
      id: String(p.id),
      customer_id: String(p.customer_id),
      title: p.title,
      category: p.category,
      status: p.status,
      progress_percentage: Number(p.progress_percentage),
      description: p.description,
      budget: p.budget ? Number(p.budget) : null,
      start_date: p.start_date,
      target_date: p.target_date,
      created_at: p.created_at,
      updated_at: p.updated_at,
      customer: p.cust_id
        ? {
            id: String(p.cust_id),
            full_name: p.customer_name,
            email: p.customer_email,
            phone: p.customer_phone,
            address: p.customer_address,
          }
        : undefined,
    });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(500).json({ error: 'Gagal membuat proyek baru.' });
  }
});

app.put('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, status, progress_percentage, description, budget, start_date, target_date } =
      req.body;

    await pool.query(
      `UPDATE projects
       SET title = COALESCE(?, title),
           category = COALESCE(?, category),
           status = COALESCE(?, status),
           progress_percentage = COALESCE(?, progress_percentage),
           description = COALESCE(?, description),
           budget = COALESCE(?, budget),
           start_date = COALESCE(?, start_date),
           target_date = COALESCE(?, target_date)
       WHERE id = ?`,
      [
        title?.trim() || null,
        category || null,
        status || null,
        progress_percentage !== undefined ? Number(progress_percentage) : null,
        description !== undefined ? description?.trim() : null,
        budget !== undefined ? (budget ? Number(budget) : null) : null,
        start_date !== undefined ? start_date : null,
        target_date !== undefined ? target_date : null,
        Number(id),
      ]
    );

    const [rows] = await pool.query(
      `SELECT p.*,
              u.id as cust_id, u.full_name as customer_name, u.email as customer_email,
              u.phone as customer_phone, u.address as customer_address
       FROM projects p
       LEFT JOIN users u ON p.customer_id = u.id
       WHERE p.id = ?`,
      [Number(id)]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Proyek tidak ditemukan.' });

    const p = rows[0];
    res.json({
      id: String(p.id),
      customer_id: String(p.customer_id),
      title: p.title,
      category: p.category,
      status: p.status,
      progress_percentage: Number(p.progress_percentage),
      description: p.description,
      budget: p.budget ? Number(p.budget) : null,
      start_date: p.start_date,
      target_date: p.target_date,
      created_at: p.created_at,
      updated_at: p.updated_at,
      customer: p.cust_id
        ? {
            id: String(p.cust_id),
            full_name: p.customer_name,
            email: p.customer_email,
            phone: p.customer_phone,
            address: p.customer_address,
          }
        : undefined,
    });
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ error: 'Gagal memperbarui proyek.' });
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM projects WHERE id = ?', [Number(id)]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ error: 'Gagal menghapus proyek.' });
  }
});

// --- PROJECT UPDATES (DAILY PROGRESS) ---
app.get('/api/projects/:projectId/updates', async (req, res) => {
  try {
    const { projectId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM project_updates WHERE project_id = ? ORDER BY update_date DESC, created_at DESC',
      [Number(projectId)]
    );

    const formatted = rows.map((u) => {
      let images = [];
      try {
        images = u.images ? JSON.parse(u.images) : [];
      } catch {
        images = [];
      }
      return {
        id: String(u.id),
        project_id: String(u.project_id),
        update_date: u.update_date,
        stage_title: u.stage_title,
        progress_percentage: Number(u.progress_percentage),
        description: u.description,
        images: images.map(normalizeDriveUrl),
        notes: u.notes,
        created_at: u.created_at,
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Get updates error:', err);
    res.status(500).json({ error: 'Gagal mengambil progress harian.' });
  }
});

app.post('/api/projects/:projectId/updates', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { update_date, stage_title, progress_percentage, description, images = [], notes } = req.body;

    if (!stage_title || !description) {
      return res.status(400).json({ error: 'Tahapan dan deskripsi wajib diisi.' });
    }

    const imagesJson = JSON.stringify(images);
    const [result] = await pool.query(
      `INSERT INTO project_updates
       (project_id, update_date, stage_title, progress_percentage, description, images, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(projectId),
        update_date || new Date().toISOString().split('T')[0],
        stage_title.trim(),
        Number(progress_percentage) || 0,
        description.trim(),
        imagesJson,
        notes?.trim() || null,
      ]
    );

    const newUpdateId = result.insertId;

    // Update parent project progress_percentage & status if completed
    const pct = Number(progress_percentage) || 0;
    const statusUpdate = pct === 100 ? ', status = "Selesai"' : '';
    await pool.query(
      `UPDATE projects SET progress_percentage = ? ${statusUpdate} WHERE id = ?`,
      [pct, Number(projectId)]
    );

    const [rows] = await pool.query('SELECT * FROM project_updates WHERE id = ?', [newUpdateId]);
    const u = rows[0];

    res.status(201).json({
      id: String(u.id),
      project_id: String(u.project_id),
      update_date: u.update_date,
      stage_title: u.stage_title,
      progress_percentage: Number(u.progress_percentage),
      description: u.description,
      images,
      notes: u.notes,
      created_at: u.created_at,
    });
  } catch (err) {
    console.error('Create update error:', err);
    res.status(500).json({ error: 'Gagal menyimpan update progress.' });
  }
});

app.delete('/api/projects/:projectId/updates/:updateId', async (req, res) => {
  try {
    const { projectId, updateId } = req.params;
    await pool.query('DELETE FROM project_updates WHERE id = ? AND project_id = ?', [
      Number(updateId),
      Number(projectId),
    ]);

    // Recalculate latest progress for project
    const [latest] = await pool.query(
      'SELECT progress_percentage FROM project_updates WHERE project_id = ? ORDER BY update_date DESC, created_at DESC LIMIT 1',
      [Number(projectId)]
    );

    if (latest.length > 0) {
      await pool.query('UPDATE projects SET progress_percentage = ? WHERE id = ?', [
        latest[0].progress_percentage,
        Number(projectId),
      ]);
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Delete update error:', err);
    res.status(500).json({ error: 'Gagal menghapus progress.' });
  }
});

// --- CATALOG ---
function formatPublicCatalogItem(item) {
  const fallbackUrl = normalizeDriveUrl(item.image_url);
  const thumb = item.thumbnail_url || fallbackUrl;
  return {
    id: String(item.id),
    title: item.title,
    category: item.category,
    description: item.description,
    imageUrl: thumb,
    thumbnailUrl: thumb,
    mediumUrl: item.medium_url || thumb,
    originalDriveUrl: item.original_drive_url || fallbackUrl,
    originalWidth: item.original_width ? Number(item.original_width) : null,
    originalHeight: item.original_height ? Number(item.original_height) : null,
    createdAt: item.created_at,
  };
}

app.get('/api/catalog', async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const [rows] = await pool.query('SELECT * FROM furniture_catalog ORDER BY created_at DESC, id DESC');
    res.json(rows.map((item) => ({
      ...formatPublicCatalogItem(item),
      originalDriveFileId: item.original_drive_file_id || null,
      thumbnailR2Key: item.thumbnail_r2_key || null,
      mediumR2Key: item.medium_r2_key || null,
      originalFilename: item.original_filename || null,
      originalMimeType: item.original_mime_type || null,
      originalSize: item.original_size ? Number(item.original_size) : null,
      processingStatus: item.processing_status || 'completed',
    })));
  } catch (err) {
    console.error('Get catalog error:', err);
    res.status(500).json({ error: 'Gagal memuat katalog.' });
  }
});

async function insertCatalogItem(input, db = pool) {
  const {
    title,
    category,
    description,
    imageUrl,
    thumbnailUrl,
    mediumUrl,
    originalDriveUrl,
    originalDriveFileId,
    thumbnailR2Key,
    mediumR2Key,
    originalFilename,
    originalMimeType,
    originalSize,
    originalWidth,
    originalHeight,
    processingStatus = 'completed',
  } = input;

  const finalThumb = thumbnailUrl || imageUrl;
  const finalMedium = mediumUrl || finalThumb;
  const finalOriginal = originalDriveUrl || finalThumb;

  const [result] = await db.query(
    `INSERT INTO furniture_catalog
     (title, category, description, image_url,
      original_drive_file_id, original_drive_url,
      thumbnail_r2_key, thumbnail_url,
      medium_r2_key, medium_url,
      original_filename, original_mime_type,
      original_size, original_width, original_height,
      processing_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title.trim(),
      category,
      description?.trim() || null,
      finalThumb,
      originalDriveFileId || null,
      finalOriginal,
      thumbnailR2Key || null,
      finalThumb,
      mediumR2Key || null,
      finalMedium,
      originalFilename || null,
      originalMimeType || null,
      originalSize ? Number(originalSize) : null,
      originalWidth ? Number(originalWidth) : null,
      originalHeight ? Number(originalHeight) : null,
      processingStatus,
    ]
  );

  const [rows] = await db.query('SELECT * FROM furniture_catalog WHERE id = ?', [result.insertId]);
  const item = rows[0];
  const fallbackUrl = normalizeDriveUrl(item.image_url);
  const thumb = item.thumbnail_url || fallbackUrl;

  return {
    id: String(item.id),
    title: item.title,
    category: item.category,
    description: item.description,
    imageUrl: thumb,
    thumbnailUrl: thumb,
    mediumUrl: item.medium_url || thumb,
    originalDriveUrl: item.original_drive_url || fallbackUrl,
    originalDriveFileId: item.original_drive_file_id || null,
    thumbnailR2Key: item.thumbnail_r2_key || null,
    mediumR2Key: item.medium_r2_key || null,
    originalFilename: item.original_filename || null,
    originalWidth: item.original_width || null,
    originalHeight: item.original_height || null,
    processingStatus: item.processing_status,
    createdAt: item.created_at,
  };
}

app.post('/api/catalog', async (req, res) => {
  try {
    const { title, thumbnailUrl, imageUrl } = req.body;
    if (!title || !(thumbnailUrl || imageUrl)) {
      return res.status(400).json({ error: 'Judul dan gambar wajib diisi.' });
    }
    res.status(201).json(await insertCatalogItem(req.body));
  } catch (err) {
    console.error('Create catalog error:', err);
    res.status(500).json({ error: 'Gagal menambahkan item katalog.' });
  }
});

app.put('/api/catalog/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      description,
      imageUrl,
      thumbnailUrl,
      mediumUrl,
      originalDriveUrl,
      originalDriveFileId,
      thumbnailR2Key,
      mediumR2Key,
      originalFilename,
      originalMimeType,
      originalSize,
      originalWidth,
      originalHeight,
    } = req.body;

    const [existingRows] = await pool.query('SELECT * FROM furniture_catalog WHERE id = ?', [Number(id)]);
    if (existingRows.length === 0) return res.status(404).json({ error: 'Item katalog tidak ditemukan.' });
    const existing = existingRows[0];

    const finalThumb = thumbnailUrl || imageUrl || existing.thumbnail_url || existing.image_url;
    const finalMedium = mediumUrl || existing.medium_url || finalThumb;
    const finalOriginal = originalDriveUrl || existing.original_drive_url || finalThumb;

    await pool.query(
      `UPDATE furniture_catalog
       SET title = COALESCE(?, title),
           category = COALESCE(?, category),
           description = COALESCE(?, description),
           image_url = COALESCE(?, image_url),
           thumbnail_url = COALESCE(?, thumbnail_url),
           medium_url = COALESCE(?, medium_url),
           original_drive_url = COALESCE(?, original_drive_url),
           original_drive_file_id = COALESCE(?, original_drive_file_id),
           thumbnail_r2_key = COALESCE(?, thumbnail_r2_key),
           medium_r2_key = COALESCE(?, medium_r2_key),
           original_filename = COALESCE(?, original_filename),
           original_mime_type = COALESCE(?, original_mime_type),
           original_size = COALESCE(?, original_size),
           original_width = COALESCE(?, original_width),
           original_height = COALESCE(?, original_height)
       WHERE id = ?`,
      [
        title?.trim() || null,
        category || null,
        description?.trim() || null,
        finalThumb || null,
        finalThumb || null,
        finalMedium || null,
        finalOriginal || null,
        originalDriveFileId || null,
        thumbnailR2Key || null,
        mediumR2Key || null,
        originalFilename || null,
        originalMimeType || null,
        originalSize ? Number(originalSize) : null,
        originalWidth ? Number(originalWidth) : null,
        originalHeight ? Number(originalHeight) : null,
        Number(id),
      ]
    );

    const [rows] = await pool.query('SELECT * FROM furniture_catalog WHERE id = ?', [Number(id)]);
    const item = rows[0];
    const fallbackUrl = normalizeDriveUrl(item.image_url);
    const thumb = item.thumbnail_url || fallbackUrl;

    res.json({
      id: String(item.id),
      title: item.title,
      category: item.category,
      description: item.description,
      imageUrl: thumb,
      thumbnailUrl: thumb,
      mediumUrl: item.medium_url || thumb,
      originalDriveUrl: item.original_drive_url || fallbackUrl,
      originalDriveFileId: item.original_drive_file_id || null,
      thumbnailR2Key: item.thumbnail_r2_key || null,
      mediumR2Key: item.medium_r2_key || null,
      originalFilename: item.original_filename || null,
      originalWidth: item.original_width || null,
      originalHeight: item.original_height || null,
      processingStatus: item.processing_status,
      createdAt: item.created_at,
    });
  } catch (err) {
    console.error('Update catalog error:', err);
    res.status(500).json({ error: 'Gagal memperbarui item katalog.' });
  }
});

app.delete('/api/catalog/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM furniture_catalog WHERE id = ?', [Number(id)]);
    if (rows.length > 0) {
      const item = rows[0];
      if (item.thumbnail_r2_key) {
        await deleteFromR2(item.thumbnail_r2_key).catch((err) =>
          console.warn('Failed to delete thumbnail from R2:', err.message)
        );
      }
      if (item.medium_r2_key) {
        await deleteFromR2(item.medium_r2_key).catch((err) =>
          console.warn('Failed to delete medium from R2:', err.message)
        );
      }
      if (item.original_drive_file_id) {
        await deleteFromGoogleDrive(item.original_drive_file_id).catch((err) =>
          console.warn('Failed to delete original from Google Drive:', err.message)
        );
      }
    }

    await pool.query('DELETE FROM furniture_catalog WHERE id = ?', [Number(id)]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete catalog error:', err);
    res.status(500).json({ error: 'Gagal menghapus item katalog.' });
  }
});

// --- RATE LIMITER FOR DOWNLOADS (20 downloads / minute per IP) ---
const downloadLogs = new Map(); // ip -> Array<timestamp>

function checkDownloadRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 20;

  const timestamps = (downloadLogs.get(ip) || []).filter((time) => now - time < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfter = Math.ceil((oldest + windowMs - now) / 1000);
    return { allowed: false, retryAfter, remaining: 0 };
  }

  timestamps.push(now);
  downloadLogs.set(ip, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length };
}

// Cleanup stale download rate limit records every 5 minutes
setInterval(() => {
  const now = Date.now();
  const windowMs = 60 * 1000;
  for (const [ip, times] of downloadLogs.entries()) {
    const active = times.filter((t) => now - t < windowMs);
    if (active.length === 0) {
      downloadLogs.delete(ip);
    } else {
      downloadLogs.set(ip, active);
    }
  }
}, 5 * 60 * 1000);

// Helper to fetch buffer from any image URL (Google Drive, local uploads, external CDN)
async function getImageBufferFromUrl(imageUrl) {
  if (!imageUrl) return null;

  // 1. Google Drive file
  const matchDrive = imageUrl.match(
    /(?:drive-image\/|lh3\.googleusercontent\.com\/d\/|drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=))([a-zA-Z0-9_-]+)/
  );
  if (matchDrive) {
    const fileId = matchDrive[1];
    const driveResult = await getGoogleDriveImage(fileId);
    if (driveResult && driveResult.buffer) {
      return { buffer: driveResult.buffer, contentType: driveResult.contentType || 'image/jpeg' };
    }
  }

  // 2. Local uploads file
  if (imageUrl.startsWith('/uploads/') || imageUrl.startsWith('uploads/')) {
    const cleanPath = imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl;
    const localPath = path.resolve(cleanPath);
    if (fs.existsSync(localPath)) {
      const buffer = fs.readFileSync(localPath);
      const ext = path.extname(localPath).toLowerCase();
      const contentType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      return { buffer, contentType };
    }
  }

  // 3. Remote URL (e.g. Pexels or other CDN)
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    try {
      const fetchRes = await fetch(imageUrl);
      if (fetchRes.ok) {
        const arrayBuf = await fetchRes.arrayBuffer();
        return {
          buffer: Buffer.from(arrayBuf),
          contentType: fetchRes.headers.get('content-type') || 'image/jpeg',
        };
      }
    } catch (fetchErr) {
      console.warn('Fetch external image error:', fetchErr.message);
    }
  }

  return null;
}

// Download catalog image endpoint with 20/min rate limit per IP
app.get('/api/catalog/:id/download', async (req, res) => {
  try {
    const clientIp =
      req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'unknown';

    const rateLimit = checkDownloadRateLimit(clientIp);
    res.setHeader('X-RateLimit-Limit', '20');
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, rateLimit.remaining || 0)));

    if (!rateLimit.allowed) {
      res.setHeader('Retry-After', String(rateLimit.retryAfter || 60));
      return res.status(429).json({
        error: `Batas download tercapai (maksimal 20 download per menit). Silakan coba lagi dalam ${rateLimit.retryAfter} detik.`,
        retryAfter: rateLimit.retryAfter,
      });
    }

    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM furniture_catalog WHERE id = ?', [Number(id)]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Item katalog tidak ditemukan.' });
    }

    const item = rows[0];
    const targetDownloadUrl = item.original_drive_url || item.image_url;
    const imageResult = await getImageBufferFromUrl(targetDownloadUrl);
    if (!imageResult || !imageResult.buffer) {
      return res.status(404).json({ error: 'File gambar tidak dapat ditemukan.' });
    }

    // Determine extension
    let ext = '.jpg';
    const ct = (imageResult.contentType || '').toLowerCase();
    if (ct.includes('png')) ext = '.png';
    else if (ct.includes('webp')) ext = '.webp';
    else if (ct.includes('jpeg') || ct.includes('jpg')) ext = '.jpg';

    // Sanitize title for filename
    const safeTitle =
      item.title
        .replace(/[^a-zA-Z0-9_\- ]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .toLowerCase() || 'katalog-furnitur';
    const filename = `${safeTitle}-${item.id}${ext}`;

    res.setHeader('Content-Type', imageResult.contentType || 'image/jpeg');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`
    );
    res.setHeader('Content-Length', imageResult.buffer.length);
    res.send(imageResult.buffer);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: 'Gagal mendownload gambar.' });
  }
});

// --- CATEGORIES CRUD ---
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM catalog_categories ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Gagal memuat kategori.' });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
    }
    const trimmed = name.trim();
    if (trimmed.length > 100) {
      return res.status(400).json({ error: 'Nama kategori maksimal 100 karakter.' });
    }

    const [existing] = await pool.query('SELECT id FROM catalog_categories WHERE LOWER(name) = LOWER(?)', [trimmed]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Kategori dengan nama tersebut sudah ada.' });
    }

    const [result] = await pool.query('INSERT INTO catalog_categories (name) VALUES (?)', [trimmed]);
    const [rows] = await pool.query('SELECT * FROM catalog_categories WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create category error:', err);
    res.status(500).json({ error: 'Gagal menambahkan kategori.' });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama kategori wajib diisi.' });
    }
    const trimmed = name.trim();

    const [current] = await pool.query('SELECT * FROM catalog_categories WHERE id = ?', [Number(id)]);
    if (current.length === 0) {
      return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
    }
    const oldName = current[0].name;

    const [duplicate] = await pool.query(
      'SELECT id FROM catalog_categories WHERE LOWER(name) = LOWER(?) AND id != ?',
      [trimmed, Number(id)]
    );
    if (duplicate.length > 0) {
      return res.status(400).json({ error: 'Kategori dengan nama tersebut sudah ada.' });
    }

    await pool.query('UPDATE catalog_categories SET name = ? WHERE id = ?', [trimmed, Number(id)]);

    // Update existing catalog items with the old category name so they match the updated name
    await pool.query('UPDATE furniture_catalog SET category = ? WHERE category = ?', [trimmed, oldName]);

    res.json({ id: Number(id), name: trimmed });
  } catch (err) {
    console.error('Update category error:', err);
    res.status(500).json({ error: 'Gagal memperbarui kategori.' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [current] = await pool.query('SELECT * FROM catalog_categories WHERE id = ?', [Number(id)]);
    if (current.length === 0) {
      return res.status(404).json({ error: 'Kategori tidak ditemukan.' });
    }
    const categoryName = current[0].name;

    // Reassign catalog items using this category to 'Lainnya' if exists
    const [fallback] = await pool.query(
      "SELECT name FROM catalog_categories WHERE name = 'Lainnya' AND id != ?",
      [Number(id)]
    );
    const fallbackName = fallback.length > 0 ? 'Lainnya' : 'Umum';
    await pool.query('UPDATE furniture_catalog SET category = ? WHERE category = ?', [fallbackName, categoryName]);

    await pool.query('DELETE FROM catalog_categories WHERE id = ?', [Number(id)]);
    res.json({ success: true, message: `Kategori ${categoryName} berhasil dihapus.` });
  } catch (err) {
    console.error('Delete category error:', err);
    res.status(500).json({ error: 'Gagal menghapus kategori.' });
  }
});

// --- MATERIAL PRICES & STORES (ADMIN ONLY) ---

app.get('/api/stores', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM stores ORDER BY name ASC');
    res.json(rows);
  } catch (err) {
    console.error('Get stores error:', err);
    res.status(500).json({ error: 'Gagal memuat daftar toko.' });
  }
});

app.post('/api/stores', async (req, res) => {
  try {
    const { name, address, phone } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama toko wajib diisi.' });
    }
    const trimmed = name.trim();
    const [existing] = await pool.query('SELECT id FROM stores WHERE LOWER(name) = LOWER(?)', [trimmed]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Toko dengan nama tersebut sudah ada.' });
    }

    const [result] = await pool.query('INSERT INTO stores (name, address, phone) VALUES (?, ?, ?)', [
      trimmed,
      address?.trim() || null,
      phone?.trim() || null,
    ]);

    const [rows] = await pool.query('SELECT * FROM stores WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create store error:', err);
    res.status(500).json({ error: 'Gagal menambahkan toko.' });
  }
});

app.delete('/api/stores/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM stores WHERE id = ?', [Number(id)]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete store error:', err);
    res.status(500).json({ error: 'Gagal menghapus toko.' });
  }
});

app.get('/api/materials', async (req, res) => {
  try {
    const { search, store } = req.query;
    let query = 'SELECT * FROM material_prices WHERE 1=1';
    const params = [];

    if (store && store !== 'Semua') {
      query += ' AND store_name = ?';
      params.push(store);
    }

    if (search && typeof search === 'string' && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      query += ' AND (LOWER(name) LIKE ? OR LOWER(store_name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(notes) LIKE ?)';
      params.push(q, q, q, q);
    }

    query += ' ORDER BY updated_at DESC, id DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Get materials error:', err);
    res.status(500).json({ error: 'Gagal memuat daftar harga material.' });
  }
});

app.post('/api/materials', async (req, res) => {
  try {
    const { name, category, price, unit, store_name, notes } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama barang wajib diisi.' });
    }
    if (!store_name || typeof store_name !== 'string' || !store_name.trim()) {
      return res.status(400).json({ error: 'Nama toko wajib diisi atau dipilih.' });
    }
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({ error: 'Harga harus berupa angka valid.' });
    }

    const trimmedStore = store_name.trim();

    // Auto add store into stores table if not exists
    await pool.query('INSERT IGNORE INTO stores (name) VALUES (?)', [trimmedStore]);

    const [result] = await pool.query(
      'INSERT INTO material_prices (name, category, price, unit, store_name, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [
        name.trim(),
        category?.trim() || 'Umum',
        numPrice,
        unit?.trim() || 'pcs',
        trimmedStore,
        notes?.trim() || null,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM material_prices WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Create material error:', err);
    res.status(500).json({ error: 'Gagal menambahkan harga barang.' });
  }
});

app.put('/api/materials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, unit, store_name, notes } = req.body;

    const [existing] = await pool.query('SELECT * FROM material_prices WHERE id = ?', [Number(id)]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Data barang tidak ditemukan.' });
    }

    let finalStore = existing[0].store_name;
    if (store_name && typeof store_name === 'string' && store_name.trim()) {
      finalStore = store_name.trim();
      await pool.query('INSERT IGNORE INTO stores (name) VALUES (?)', [finalStore]);
    }

    const numPrice = price !== undefined ? Number(price) : existing[0].price;

    await pool.query(
      `UPDATE material_prices
       SET name = COALESCE(?, name),
           category = COALESCE(?, category),
           price = ?,
           unit = COALESCE(?, unit),
           store_name = ?,
           notes = COALESCE(?, notes),
           updated_at = NOW()
       WHERE id = ?`,
      [
        name?.trim() || null,
        category?.trim() || null,
        numPrice,
        unit?.trim() || null,
        finalStore,
        notes !== undefined ? (notes?.trim() || null) : existing[0].notes,
        Number(id),
      ]
    );

    const [rows] = await pool.query('SELECT * FROM material_prices WHERE id = ?', [Number(id)]);
    res.json(rows[0]);
  } catch (err) {
    console.error('Update material error:', err);
    res.status(500).json({ error: 'Gagal memperbarui harga barang.' });
  }
});

app.delete('/api/materials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM material_prices WHERE id = ?', [Number(id)]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete material error:', err);
    res.status(500).json({ error: 'Gagal menghapus harga barang.' });
  }
});

// --- HYBRID IMAGE STORAGE (GOOGLE DRIVE + CLOUDFLARE R2) ---
app.post('/api/upload', upload.array('files', 10), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0 && req.file) {
      files.push(req.file);
    }

    if (files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }

    const results = [];
    for (const file of files) {
      const result = await uploadHybridImage(file);
      results.push(result);
    }

    res.json({
      url: results[0].thumbnail_url || results[0].url,
      urls: results.map((r) => r.thumbnail_url || r.url),
      data: results[0],
      items: results,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Gagal mengunggah gambar: ' + err.message });
  }
});

// Single file upload endpoint for convenience
app.post('/api/upload/single', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }
    const result = await uploadHybridImage(req.file);
    res.json({
      url: result.thumbnail_url || result.url,
      ...result,
    });
  } catch (err) {
    console.error('Single upload error:', err);
    res.status(500).json({ error: 'Gagal mengunggah gambar: ' + err.message });
  }
});

async function verifyCatalogAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const cookie = req.get('Cookie')?.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${adminSessionCookie}=`));
  const session = cookie?.slice(adminSessionCookie.length + 1).match(/^(\d{1,10})\.(\d{13})\.([a-f0-9]{64})$/);
  const unauthorized = () => res.status(401).json({ error: 'Sesi admin tidak aktif. Silakan login kembali.' });
  if (!session || Number(session[2]) <= Date.now()) return unauthorized();

  try {
    const [, id, expires, signature] = session;
    const [[user]] = await pool.execute('SELECT role, password FROM users WHERE id = ?', [id]);
    if (user?.role !== 'admin') return unauthorized();
    const expected = signAdminSession(`${id}.${expires}`, user.password);
    if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) return unauthorized();
    next();
  } catch (err) {
    next(err);
  }
}

app.post('/api/catalog/upload', verifyCatalogAdmin, upload.single('file'), async (req, res) => {
  const { title, category, description } = req.body ?? {};
  if (!req.file || typeof title !== 'string' || !title.trim() || title.length > 120
    || typeof category !== 'string' || !category.trim() || category.length > 100
    || (description !== undefined && (typeof description !== 'string' || description.length > 500))) {
    return res.status(400).json({ error: 'Periksa gambar, judul, kategori, dan deskripsi.' });
  }

  try {
    const image = await uploadHybridImage(req.file);
    const db = await pool.getConnection();
    try {
      await db.beginTransaction();
      const item = await insertCatalogItem({
        title,
        category: category.trim(),
        description,
        thumbnailUrl: image.thumbnail_url || image.url,
        mediumUrl: image.medium_url,
        originalDriveUrl: image.original_drive_url,
        originalDriveFileId: image.original_drive_file_id,
        thumbnailR2Key: image.thumbnail_r2_key,
        mediumR2Key: image.medium_r2_key,
        originalFilename: image.original_filename,
        originalMimeType: image.original_mime_type,
        originalSize: image.original_size,
        originalWidth: image.original_width,
        originalHeight: image.original_height,
        processingStatus: image.processing_status,
      }, db);
      await db.commit();
      return res.status(201).json(item);
    } catch (err) {
      await db.rollback();
      throw err;
    } finally {
      db.release();
    }
  } catch (err) {
    console.error('Verified catalog upload error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan gambar ke katalog.' });
  }
});

app.get(['/kategori', '/kategori/'], (_req, res) => res.redirect(302, '/katalog/'));

// Keep unmatched API requests out of the frontend.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

async function renderCatalog(res) {
  res.set('Cache-Control', 'no-store');
  try {
    const [{ renderDocument, CATALOG_PAGE_SIZE }, template] = await Promise.all([
      import('../dist/server/prerender.js'),
      readFile(path.join(distDir, 'server', 'catalog.html'), 'utf8'),
    ]);
    const [rows] = await pool.execute(
      `SELECT id, title, category, description, image_url, thumbnail_url, medium_url,
              original_drive_url, original_width, original_height, created_at
       FROM furniture_catalog
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
      [CATALOG_PAGE_SIZE],
    );
    return res.type('html').send(renderDocument(template, '/katalog/', rows.map(formatPublicCatalogItem)));
  } catch (err) {
    console.error('Render catalog error:', err);
    // Serve the existing interactive shell while a temporary backend failure is retried.
    return res.status(503).set('Retry-After', '60').sendFile(path.join(distDir, 'katalog', 'index.html'));
  }
}

const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  console.log('[Frontend] Serving production build.');
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();

    const route = req.path.replace(/\/index\.html$/, '/').replace(/\/*$/, '/');
    if (!Object.hasOwn(publicPages, route)) return next();

    // Apache handles HTTPS at the edge. Only known aliases use an absolute redirect.
    const isHostAlias = /^(www\.andikainterior\.com|(www\.)?andikainterior\.my\.id)$/i.test(req.hostname);
    if (isHostAlias || req.path !== route) {
      const query = req.originalUrl.slice(req.path.length);
      return res.redirect(301, (isHostAlias ? siteOrigin : '') + route + query);
    }
    if (route === '/katalog/') return renderCatalog(res);
    return res.sendFile(path.join(distDir, route, 'index.html'));
  });

  app.get(/^\/(login|admin|customer)(?:\/(?:index\.html)?)?$/, (req, res) => {
    res.set('X-Robots-Tag', 'noindex');
    res.sendFile(path.join(distDir, req.params[0], 'index.html'));
  });

  app.use('/assets', express.static(path.join(distDir, 'assets'), {
    index: false,
    redirect: false,
    setHeaders(res, filePath) {
      if (/-[A-Za-z0-9_-]{8}\.(?:js|css)$/.test(path.basename(filePath))) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }));
  app.use('/images', express.static(path.join(distDir, 'images'), { index: false, redirect: false }));
  app.get(/^\/(robots\.txt|sitemap\.xml)$/, (req, res) => {
    res.sendFile(path.join(distDir, req.params[0]));
  });
}

app.listen(PORT, async () => {
  console.log(`[Backend Server] Running on http://localhost:${PORT}`);
  await testConnection();
});

