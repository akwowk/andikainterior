/**
 * Test full hybrid upload menggunakan file yang ada
 */
import { uploadHybridImage } from './hybridStorage.js';
import fs from 'node:fs';

const buf = fs.readFileSync('/tmp/test_furniture.jpg');
console.log('File buffer size:', buf.length);

const mockFile = {
  buffer: buf,
  originalname: 'test-furniture.jpg',
  mimetype: 'image/jpeg',
  size: buf.length,
};

try {
  const result = await uploadHybridImage(mockFile);
  console.log('\n✅ SUCCESS!');
  console.log('  thumbnail_url   :', result.thumbnail_url);
  console.log('  medium_url      :', result.medium_url);
  console.log('  original_drive  :', result.original_drive_url);
  console.log('  drive_file_id   :', result.original_drive_file_id);
  console.log('  status          :', result.processing_status);
} catch (e) {
  console.error('\n❌ FAILED:', e.message);
  console.error(e.stack);
}

