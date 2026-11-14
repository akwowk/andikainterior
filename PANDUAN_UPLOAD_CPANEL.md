# Panduan Deploy Arkaya Furniture ke Hosting cPanel

Proyek ini sudah dikonfigurasi menjadi **Dual-Mode**:
1. **Mode Lokal (Develop)**: Tetap berjalan normal untuk pengembangan dan update mendatang (`npm run dev`).
2. **Mode Publisher (Production)**: Express server otomatis menyajikan frontend (`dist/`), API backend (`/api`), gambar Google Drive, dan uploads dalam **1 server utuh** tanpa error CORS.

---

## 1. Persiapan Database di cPanel (phpMyAdmin)
1. Buka cPanel hosting Anda.
2. Buka menu **MySQL® Databases** (atau **Database Wizard**):
   - Buat database baru (contoh: `username_furniture`).
   - Buat user database baru (contoh: `username_furniuser`) dengan password yang kuat.
   - Sambungkan user ke database dan centang **ALL PRIVILEGES**.
3. Buka menu **phpMyAdmin** di cPanel:
   - Pilih database yang baru dibuat.
   - Klik tab **Import** di bagian atas.
   - Pilih file `server/schema.sql` dari proyek ini, lalu klik **Go / Kirim**.

---

## 2. File yang Diunggah ke cPanel
Saat mengupload ke cPanel (via **File Manager** atau **FTP**), zip semua folder proyek **KECUALI** folder `node_modules`.

### Yang WAJIB diupload:
```
├── app.js               (Startup file cPanel)
├── dist/                (Hasil build frontend)
├── server/              (Backend API & database logic)
├── uploads/             (Folder penyimpanan gambar lokal)
├── package.json         (Daftar dependensi)
├── package-lock.json
├── .env                 (Konfigurasi environment cPanel)
└── .htaccess            (Optimasi HTTPS & kompresi)
```
*(Folder `node_modules/` **JANGAN** diupload langsung, karena akan di-install otomatis melalui cPanel).*

---

## 3. Konfigurasi File `.env` di cPanel
Buat file bernama `.env` di root folder hosting Anda (atau edit file `.env` yang diupload):

```env
# Sesuaikan dengan database cPanel Anda
DB_HOST=localhost
DB_PORT=3306
DB_USER=username_furniuser
DB_PASSWORD=PasswordDatabaseAnda
DB_NAME=username_furniture

# Port server (di cPanel otomatis diatur oleh Phusion Passenger)
PORT=5000

# Google Drive API (Sesuai credentials Anda)
GOOGLE_DRIVE_CLIENT_ID=1098070012370-cjffhmofg8ltmojeb637uugp2u6o4o07.apps.googleusercontent.com
GOOGLE_DRIVE_CLIENT_SECRET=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
GOOGLE_DRIVE_REFRESH_TOKEN=1//04jY5EdrrlHEBCgYIARAAGAQSNwF-L9Ir3o_bC2n0sK6rZ0-Zz9rY2i7T_E9d1B3i4F0_D9g1...
GOOGLE_DRIVE_FOLDER_ID=1T0nyGJNu-q6wT_JM_H7ZGfubJInDD-aI
```

---

## 4. Setup Node.js App di cPanel
1. Di cPanel, cari dan buka menu **Setup Node.js App** (di bagian Software).
2. Klik tombol **Create Application**:
   - **Node.js version**: Pilih versi **18.x**, **20.x**, atau **22.x**.
   - **Application mode**: Pilih **Production**.
   - **Application root**: Isi nama folder lokasi upload (misalnya `public_html` atau `arkaya`).
   - **Application URL**: Pilih domain/subdomain Anda.
   - **Application startup file**: Ketik `app.js`.
3. Klik tombol **Create** di kanan atas.
4. Setelah aplikasi dibuat, klik tombol **Run NPM Install** (cPanel akan mendownload semua dependensi `node_modules` secara otomatis di server hosting).
5. Klik **Restart Application**.
6. Selesai! Buka domain Anda, website sudah live dan langsung terhubung ke database.

---

## 5. Cara Melakukan Update di Kemudian Hari (Tetap Mudah & Aman)
Jika suatu hari Anda ingin menambah fitur baru atau mengubah tampilan:
1. **Kerjakan di Komputer Lokal**:
   Jalankan `npm run dev` seperti biasa untuk edit dan uji fitur baru di `http://localhost:5173/`.
2. **Saat Mau Update ke Hosting**:
   Cukup jalankan satu perintah di terminal lokal:
   ```bash
   npm run build
   ```
3. **Upload File Hasil Update ke Hosting**:
   - Jika yang diubah tampilan/frontend: Upload ulang isi folder `dist/` ke hosting.
   - Jika yang diubah backend/server: Upload ulang file di folder `server/` lalu klik **Restart Application** di menu Node.js cPanel.

