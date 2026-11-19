import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

let s3ClientInstance = null;
let lastCredsKey = null;

export function isR2Configured() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();

  return Boolean(accountId && accessKeyId && secretAccessKey && bucketName);
}

export function getR2Client() {
  if (!isR2Configured()) {
    return null;
  }

  const accountId = process.env.R2_ACCOUNT_ID.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY.trim();
  const currentCredsKey = `${accountId}:${accessKeyId}:${secretAccessKey}`;

  if (!s3ClientInstance || lastCredsKey !== currentCredsKey) {
    lastCredsKey = currentCredsKey;
    s3ClientInstance = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  return s3ClientInstance;
}

export function getR2PublicBaseUrl() {
  let publicUrl = process.env.R2_PUBLIC_URL?.trim() || '';
  if (publicUrl) {
    return publicUrl.replace(/\/+$/, '');
  }
  // Fallback to r2.dev domain if custom domain is not specified
  const bucket = process.env.R2_BUCKET_NAME?.trim() || '';
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || '';
  if (bucket && accountId) {
    return `https://${bucket}.${accountId}.r2.cloudflarestorage.com`;
  }
  return '';
}

/**
 * Uploads a buffer to Cloudflare R2.
 * If R2 is not configured, saves to local uploads folder as fallback.
 *
 * @param {Object} options
 * @param {string} options.key - Unique object key, e.g. "catalog/thumbnails/uuid.webp"
 * @param {Buffer} options.buffer - File buffer
 * @param {string} [options.contentType='image/webp']
 * @param {string} [options.cacheControl='public, max-age=31536000, immutable']
 * @returns {Promise<{ key: string, url: string, storage: 'r2' | 'local' }>}
 */
export async function uploadToR2({
  key,
  buffer,
  contentType = 'image/webp',
  cacheControl = 'public, max-age=31536000, immutable',
}) {
  const client = getR2Client();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();

  if (client && bucketName) {
    try {
      const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        CacheControl: cacheControl,
      });

      await client.send(command);
      const baseUrl = getR2PublicBaseUrl();
      const url = `${baseUrl}/${key}`;

      console.log(`[Cloudflare R2] Successfully uploaded object to R2: ${key}`);
      return { key, url, storage: 'r2' };
    } catch (err) {
      console.error(`[Cloudflare R2 Upload Error] Failed to upload ${key} to bucket '${bucketName}':`, err.message);
      if (err.name === 'AccessDenied' || (err.message && err.message.includes('Access Denied'))) {
        throw new Error(
          `Cloudflare R2 Access Denied. Pastikan R2 API Token memiliki izin 'Object Read & Write' untuk bucket '${bucketName}'.`
        );
      }
      throw err;
    }
  }

  // Fallback to local storage if R2 is not configured
  console.warn(
    `[Cloudflare R2] R2 credentials not configured in .env. Falling back to local storage for ${key}.`
  );
  const localTarget = path.resolve(__dirname, '..', 'uploads', key);
  const localDir = path.dirname(localTarget);
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }

  fs.writeFileSync(localTarget, buffer);
  const localUrl = `/uploads/${key}`;
  return { key, url: localUrl, storage: 'local' };
}

/**
 * Deletes an object from Cloudflare R2 (or local fallback).
 *
 * @param {string} key
 * @returns {Promise<boolean>}
 */
export async function deleteFromR2(key) {
  if (!key) return false;

  const client = getR2Client();
  const bucketName = process.env.R2_BUCKET_NAME;

  if (client && bucketName) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      });
      await client.send(command);
      console.log(`[Cloudflare R2] Deleted object from R2: ${key}`);
      return true;
    } catch (err) {
      console.warn(`[Cloudflare R2 Delete Error] Failed to delete ${key}:`, err.message);
    }
  }

  // Also check local fallback
  const localTarget = path.resolve(__dirname, '..', 'uploads', key);
  if (fs.existsSync(localTarget)) {
    try {
      fs.unlinkSync(localTarget);
      return true;
    } catch {
      // ignore
    }
  }

  return false;
}

/**
 * Checks if an object exists in Cloudflare R2.
 */
export async function checkR2Object(key) {
  if (!key) return false;
  const client = getR2Client();
  const bucketName = process.env.R2_BUCKET_NAME;

  if (client && bucketName) {
    try {
      const command = new HeadObjectCommand({
        Bucket: bucketName,
        Key: key,
      });
      await client.send(command);
      return true;
    } catch {
      return false;
    }
  }

  const localTarget = path.resolve(__dirname, '..', 'uploads', key);
  return fs.existsSync(localTarget);
}

