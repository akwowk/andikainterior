import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Always load .env from project root (works regardless of cwd)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const driveCacheDir = path.resolve(__dirname, '..', 'uploads', 'drive-cache');
if (!fs.existsSync(driveCacheDir)) {
  fs.mkdirSync(driveCacheDir, { recursive: true });
}

let cachedAccessToken = null;
let tokenExpiresAt = 0;

export async function getDriveAccessToken() {
  const clientId = process.env.GOOGLE_DRIVE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_DRIVE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_DRIVE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  // Use cached token if still valid
  if (cachedAccessToken && Date.now() < tokenExpiresAt - 60000) {
    return cachedAccessToken;
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Gagal refresh token Google Drive');
    }

    cachedAccessToken = tokenData.access_token;
    tokenExpiresAt = Date.now() + (tokenData.expires_in || 3600) * 1000;
    return cachedAccessToken;
  } catch (err) {
    console.error('[Google Drive Auth Error]', err.message);
    return null;
  }
}

// Upload file to Google Drive with full metadata object
export async function uploadToGoogleDriveWithMeta(file) {
  const accessToken = await getDriveAccessToken();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : Buffer.from([]));

  if (accessToken) {
    try {
      const metadata = {
        name: `${Date.now()}-${file.originalname}`,
        mimeType: file.mimetype,
        ...(folderId ? { parents: [folderId] } : {}),
      };

      const boundary = '-------' + crypto.randomBytes(16).toString('hex');
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelimiter = `\r\n--${boundary}--`;

      const multipartBody = Buffer.concat([
        Buffer.from(
          delimiter +
            'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
            JSON.stringify(metadata) +
            delimiter +
            `Content-Type: ${file.mimetype}\r\n\r\n`
        ),
        fileBuffer,
        Buffer.from(closeDelimiter),
      ]);

      const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartBody,
      });

      const uploadData = await uploadRes.json();
      if (!uploadData.id) {
        throw new Error('Google Drive upload response invalid: ' + JSON.stringify(uploadData));
      }

      const fileId = uploadData.id;

      // Make file readable to anyone with link
      try {
        await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            role: 'reader',
            type: 'anyone',
          }),
        });
      } catch (permErr) {
        console.warn('Set permission notice:', permErr.message);
      }

      // Save to local cache immediately so first view is instant
      const cachePath = path.join(driveCacheDir, fileId);
      const metaPath = path.join(driveCacheDir, `${fileId}.meta`);
      fs.writeFileSync(cachePath, fileBuffer);
      fs.writeFileSync(metaPath, JSON.stringify({ contentType: file.mimetype }));

      console.log(`[Google Drive API] File successfully uploaded to Google Drive! File ID: ${fileId}`);
      return {
        fileId,
        url: `/api/drive-image/${fileId}`,
        storage: 'drive',
        originalFilename: file.originalname,
      };
    } catch (err) {
      console.warn('[Google Drive API] Upload failed, falling back to local storage:', err.message);
    }
  }

  // Fallback: Save file to local uploads directory and serve through Express
  const uploadsDir = path.resolve(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = path.extname(file.originalname) || '.jpg';
  const filename = `${crypto.randomUUID()}${ext}`;
  const filepath = path.join(uploadsDir, filename);

  if (fileBuffer.length > 0) {
    fs.writeFileSync(filepath, fileBuffer);
  }

  return {
    fileId: null,
    url: `/uploads/${filename}`,
    storage: 'local',
    originalFilename: file.originalname,
  };
}

// Upload file to Google Drive (legacy signature, returns string URL)
export async function uploadToGoogleDrive(file) {
  const result = await uploadToGoogleDriveWithMeta(file);
  return result.url;
}

// Delete file from Google Drive (for cleanup or deletion)
export async function deleteFromGoogleDrive(fileId) {
  if (!fileId) return false;
  try {
    const accessToken = await getDriveAccessToken();
    if (accessToken) {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (res.ok || res.status === 204) {
        console.log(`[Google Drive API] Deleted file: ${fileId}`);
      }
    }

    // Also remove from local cache
    const cachePath = path.join(driveCacheDir, fileId);
    const metaPath = path.join(driveCacheDir, `${fileId}.meta`);
    if (fs.existsSync(cachePath)) fs.unlinkSync(cachePath);
    if (fs.existsSync(metaPath)) fs.unlinkSync(metaPath);
    return true;
  } catch (err) {
    console.warn(`[Google Drive Delete Error] Failed to delete ${fileId}:`, err.message);
    return false;
  }
}

// Fetch file from Google Drive via API or local cache
export async function getGoogleDriveImage(fileId) {
  const cachePath = path.join(driveCacheDir, fileId);
  const metaPath = path.join(driveCacheDir, `${fileId}.meta`);

  // If already in local cache, return cached buffer
  if (fs.existsSync(cachePath)) {
    try {
      const buffer = fs.readFileSync(cachePath);
      let contentType = 'image/jpeg';
      if (fs.existsSync(metaPath)) {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
        if (meta.contentType) contentType = meta.contentType;
      }
      return { buffer, contentType };
    } catch {
      // Fall through to re-download if cache read fails
    }
  }

  // Fetch using Google Drive API
  const accessToken = await getDriveAccessToken();
  if (accessToken) {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = res.headers.get('content-type') || 'image/jpeg';

      // Save to cache
      fs.writeFileSync(cachePath, buffer);
      fs.writeFileSync(metaPath, JSON.stringify({ contentType }));

      return { buffer, contentType };
    }
  }

  // Fallback: Try downloading via direct web view if access token unavailable
  try {
    const webRes = await fetch(`https://lh3.googleusercontent.com/d/${fileId}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    if (webRes.ok) {
      const arrayBuffer = await webRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const contentType = webRes.headers.get('content-type') || 'image/jpeg';

      fs.writeFileSync(cachePath, buffer);
      fs.writeFileSync(metaPath, JSON.stringify({ contentType }));

      return { buffer, contentType };
    }
  } catch (err) {
    console.warn('Fallback web download error:', err.message);
  }

  return null;
}
