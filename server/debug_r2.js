/**
 * Script debug untuk mendiagnosis error R2 "Access Denied"
 * Jalankan: node server/debug_r2.js
 */

import { S3Client, PutObjectCommand, ListBucketsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID?.trim();
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID?.trim();
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY?.trim();
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME?.trim();

console.log('=== R2 Debug Diagnosis ===\n');
console.log('Account ID :', R2_ACCOUNT_ID);
console.log('Access Key ID:', R2_ACCESS_KEY_ID ? R2_ACCESS_KEY_ID.substring(0, 8) + '...' : '(MISSING)');
console.log('Secret Key   :', R2_SECRET_ACCESS_KEY ? R2_SECRET_ACCESS_KEY.substring(0, 8) + '...' : '(MISSING)');
console.log('Bucket Name  :', R2_BUCKET_NAME);
console.log('Endpoint     :', `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`);
console.log('');

const client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

async function testListBuckets() {
  console.log('--- Test 1: ListBuckets ---');
  try {
    const cmd = new ListBucketsCommand({});
    const result = await client.send(cmd);
    console.log('✅ ListBuckets berhasil. Buckets:', result.Buckets?.map(b => b.Name).join(', ') || '(none)');
  } catch (err) {
    console.error('❌ ListBuckets gagal:', err.message);
    console.error('   Error name:', err.name);
    console.error('   HTTP Status:', err.$metadata?.httpStatusCode);
    console.error('   Request ID:', err.$metadata?.requestId);
    if (err.Code) console.error('   Error Code:', err.Code);
  }
}

async function testListObjects() {
  console.log('\n--- Test 2: ListObjects di bucket ---');
  try {
    const cmd = new ListObjectsV2Command({ Bucket: R2_BUCKET_NAME, MaxKeys: 5 });
    const result = await client.send(cmd);
    console.log('✅ ListObjects berhasil. Objects count:', result.KeyCount);
    if (result.Contents?.length > 0) {
      result.Contents.forEach(obj => console.log('   -', obj.Key));
    }
  } catch (err) {
    console.error('❌ ListObjects gagal:', err.message);
    console.error('   Error name:', err.name);
    console.error('   HTTP Status:', err.$metadata?.httpStatusCode);
    console.error('   Request ID:', err.$metadata?.requestId);
    if (err.Code) console.error('   Error Code:', err.Code);
  }
}

async function testPutObject() {
  console.log('\n--- Test 3: PutObject ke bucket ---');
  const testKey = `debug-test/${Date.now()}_test.txt`;
  const testBuffer = Buffer.from('test content debug r2 ' + new Date().toISOString());
  try {
    const cmd = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: testKey,
      Body: testBuffer,
      ContentType: 'text/plain',
      CacheControl: 'public, max-age=31536000, immutable',
    });
    await client.send(cmd);
    console.log('✅ PutObject (text) berhasil! Key:', testKey);
  } catch (err) {
    console.error('❌ PutObject (text) gagal:', err.message);
    console.error('   Error name:', err.name);
    console.error('   HTTP Status:', err.$metadata?.httpStatusCode);
    console.error('   Request ID:', err.$metadata?.requestId);
    if (err.Code) console.error('   Error Code:', err.Code);
    if (err.$response) {
      console.error('   Raw response status:', err.$response.statusCode);
    }
  }
}

async function testPutWebP() {
  console.log('\n--- Test 4: PutObject WebP ke bucket ---');
  // Minimal WebP file (1x1 pixel)
  const webpBuffer = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x4c,
    0x17, 0x00, 0x00, 0x00, 0x2f, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0xfe, 0xfb, 0x94,
    0x00, 0xfe, 0xfb, 0x94, 0x00, 0xfe, 0x00, 0x00
  ]);
  const testKey = `debug-test/${Date.now()}_test.webp`;
  try {
    const cmd = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: testKey,
      Body: webpBuffer,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    });
    await client.send(cmd);
    console.log('✅ PutObject (webp) berhasil! Key:', testKey);
    console.log('   URL:', `https://pub-833fe81e99c444fbbebfc847d136db26.r2.dev/${testKey}`);
  } catch (err) {
    console.error('❌ PutObject (webp) gagal:', err.message);
    console.error('   Error name:', err.name);
    console.error('   HTTP Status:', err.$metadata?.httpStatusCode);
    console.error('   Request ID:', err.$metadata?.requestId);
    if (err.Code) console.error('   Error Code:', err.Code);
  }
}

async function testPutWithoutCacheControl() {
  console.log('\n--- Test 5: PutObject WebP TANPA CacheControl ---');
  const webpBuffer = Buffer.from([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x4c,
    0x17, 0x00, 0x00, 0x00
  ]);
  const testKey = `debug-test/${Date.now()}_no_cache_test.webp`;
  try {
    const cmd = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: testKey,
      Body: webpBuffer,
      ContentType: 'image/webp',
      // No CacheControl
    });
    await client.send(cmd);
    console.log('✅ PutObject tanpa CacheControl berhasil! Key:', testKey);
  } catch (err) {
    console.error('❌ PutObject tanpa CacheControl gagal:', err.message);
    console.error('   Error name:', err.name);
    console.error('   HTTP Status:', err.$metadata?.httpStatusCode);
    if (err.Code) console.error('   Error Code:', err.Code);
  }
}

async function main() {
  await testListBuckets();
  await testListObjects();
  await testPutObject();
  await testPutWebP();
  await testPutWithoutCacheControl();
  console.log('\n=== Diagnosis selesai ===');
}

main().catch(console.error);

