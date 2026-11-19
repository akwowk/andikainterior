/**
 * Minimal Express server test - hanya endpoint upload untuk diagnosis
 */
import express from 'express';
import multer from 'multer';
import { uploadHybridImage } from './hybridStorage.js';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.post('/test-upload', upload.single('file'), async (req, res) => {
  console.log('[Test Server] Received upload request. File:', req.file?.originalname, 'Size:', req.file?.size);
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const result = await uploadHybridImage(req.file);
    console.log('[Test Server] Upload SUCCESS:', result.thumbnail_url);
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('[Test Server] Upload FAILED:', err.message, err.stack);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

app.listen(5001, () => {
  console.log('[Test Server] Running on http://localhost:5001');
  console.log('[Test Server] R2_ACCOUNT_ID:', process.env.R2_ACCOUNT_ID ? process.env.R2_ACCOUNT_ID.substring(0, 8) + '...' : 'MISSING');
  console.log('[Test Server] R2_ACCESS_KEY_ID:', process.env.R2_ACCESS_KEY_ID ? process.env.R2_ACCESS_KEY_ID.substring(0, 8) + '...' : 'MISSING');
  console.log('[Test Server] R2_BUCKET_NAME:', process.env.R2_BUCKET_NAME || 'MISSING');
});

