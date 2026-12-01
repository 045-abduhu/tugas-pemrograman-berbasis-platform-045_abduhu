# Laporan Praktikum Pertemuan 4
## Database, Migrasi & Seed

**Nama:** Abduhu Rafik  
**NIM:** 2024520045  
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Praktikum ini membahas penggantian array sementara dengan database MySQL untuk menyimpan data akun, jadwal, dan pendaftaran. Materi juga mempelajari schema Prisma, migrasi, Prisma Client, seed, relasi, transaksi, dan pengujian API.

## 2. Struktur Database

Struktur database didefinisikan pada `backend/prisma/schema.prisma` dan menggunakan MySQL. Terdapat tiga model:

1. **User** menyimpan `id`, `nim`, `nama`, `passwordHash`, dan `role`. NIM bersifat unik.
2. **Jadwal** menyimpan `id`, `judul`, `kapasitas`, dan `createdAt`.
3. **Peserta** menghubungkan User dan Jadwal melalui `userId` dan `jadwalId`.

Model Peserta memiliki batas unik gabungan `jadwalId` dan `userId`, sehingga satu pengguna hanya dapat mendaftar sekali pada jadwal yang sama. Relasi menggunakan foreign key dengan aturan `onDelete: Cascade`.

## 3. Migrasi dan Prisma Client

Perintah `npm run generate` membuat Prisma Client berdasarkan schema. Perintah `npm run db:deploy` menjalankan migrasi SQL yang tersedia untuk menerapkan struktur database. Menjalankan generate saja tidak membuat tabel.

Untuk perubahan schema saat pengembangan, materi menjelaskan perintah:

```bash
npm run db:migrate -- --name nama_perubahan
```

Folder migrasi perlu disimpan bersama perubahan proyek.

## 4. Seed Database

Seed membaca data contoh dari `fixtures.json`. Pada database baru, fixture menyediakan tiga akun, enam jadwal dengan ID 1001–1006, dan dua pendaftaran contoh.

Fungsi `seedDemo(db)` pada `backend/prisma/seed-data.js` mengisi database dalam satu transaksi. Akun dan jadwal menggunakan `upsert` dengan bagian `update` kosong sehingga data yang sudah ada tidak ditimpa. Peserta hanya dibuat jika belum ada dan kapasitas jadwal masih mencukupi.

Password dari fixture di-hash menggunakan `bcrypt` sebelum disimpan sebagai `passwordHash`, bukan disimpan sebagai password asli.

## 5. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Data awal akun, jadwal, dan peserta berasal dari `backend/prisma/fixtures.json`. Konfigurasi koneksi database dibaca dari file `.env` melalui variabel `DATABASE_URL`, sedangkan secret JWT dibaca melalui `JWT_SECRET`.

File `backend/prisma/seed-data.js` membaca fixture dan menjalankan fungsi `seedDemo(db)`. Pada fungsi tersebut, akun diperiksa atau dibuat menggunakan `upsert` berdasarkan NIM. Jadwal diperiksa atau dibuat berdasarkan ID. Peserta diperiksa menggunakan kombinasi `jadwalId` dan `userId`, kemudian jumlah peserta dibandingkan dengan kapasitas jadwal sebelum pendaftaran dibuat.

Aturan struktur dan relasi data didefinisikan dalam `backend/prisma/schema.prisma`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Fungsi yang mengubah data adalah `seedDemo(db)` pada `backend/prisma/seed-data.js`. Fungsi ini menambahkan akun, jadwal, dan pendaftaran contoh melalui operasi Prisma di dalam `$transaction`.

Setelah `seedDemo(db)` selesai, file `backend/prisma/seed.js` menampilkan pesan di terminal:

```text
Data fiktif siap: 3 akun, 6 jadwal (ID 1001–1006), dan contoh pendaftaran.
Seed tidak menimpa field yang sudah ada; jalankan sebelum memulai latihan.
```

Pada sisi server, `backend/src/server.js` menampilkan pesan `API siap pada port 3000` ketika server mulai menerima koneksi.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan? Gunakan satu fungsi konkret dari source di atas.

Contoh yang digunakan adalah fungsi `seedDemo(db)`. Jika proses gagal sebelum transaksi penyimpanan dimulai, data belum ditulis oleh proses seed tersebut. Jika terjadi kegagalan ketika operasi di dalam `$transaction` berlangsung, transaksi dibatalkan sehingga perubahan dalam transaksi tidak disimpan sebagian.

Dengan demikian, operasi penambahan akun, jadwal, dan peserta pada seed diperlakukan sebagai satu kesatuan transaksi. Hal ini membantu menjaga konsistensi database ketika terjadi kegagalan.

## 6. Langkah Menjalankan dan Verifikasi

Sesuai panduan materi, perintah dijalankan dari root folder `lampiran-kode-lengkap`, kecuali setelah berpindah ke folder `backend`.

```bash
cd lampiran-kode-lengkap
docker compose up -d --wait
cd backend
npm install
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Hasil perintah pembuat secret disalin ke variabel `JWT_SECRET` pada `.env`. Pastikan `DATABASE_URL` sesuai konfigurasi MySQL pada Docker Compose. Jika `.env` sudah berisi konfigurasi benar, jangan menimpanya tanpa memeriksa isinya.

Kemudian jalankan:

```bash
npm run generate
npm run db:deploy
npm run db:seed
npm run dev
```

Dari terminal lain, uji endpoint:

```bash
curl -i http://localhost:3000/api/v1/health
```

Hasil yang diharapkan menurut modul adalah HTTP `200` dengan respons:

```json
{"status":"ok"}
```

### Lingkungan yang benar-benar dipakai

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Docker Engine | 29.10.1 (backend WSL 2) |
| Docker Compose | v5.8.1 |
| MySQL | 8.4 (container `lampiran-kode-lengkap-db-1`, host port 3307) |
| Prisma CLI dan Client | 6.19.3 |

Secret JWT dibuat dengan `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` dan disalin ke `JWT_SECRET` pada `backend/.env`. Nilai `DATABASE_URL` tidak diubah dari contoh karena sudah cocok dengan kredensial `compose.yaml`.

### Hasil aktual

1. `docker compose up -d --wait` menarik image `mysql:8.4` lalu menjalankan container. Status akhir: `Up (healthy)` dengan pemetaan `127.0.0.1:3307->3306/tcp`.
2. `npm run generate` menghasilkan Prisma Client 6.19.3.
3. `npm run db:deploy` menemukan 1 migrasi, menerapkan `202611180001_init`, dan berakhir dengan `All migrations have been successfully applied.`
4. `npm run db:seed` dijalankan dua kali. Keduanya mencetak pesan `Data fiktif siap: 3 akun, 6 jadwal (ID 1001–1006), dan contoh pendaftaran.` Setelah dua kali seed, isi database tetap 3 user, 6 jadwal, dan 2 peserta sehingga seed terbukti idempoten.
5. `npm run dev` menampilkan `API siap pada port 3000`.
6. `curl -i http://localhost:3000/api/v1/health` menghasilkan `HTTP/1.1 200 OK` dengan body `{"status":"ok"}`.
7. Login `2026002` / `mhs123` menghasilkan token JWT dan data user. Login dengan password salah menghasilkan `401` dan pesan `NIM atau password salah`.
8. API dihentikan lalu dinyalakan kembali; login dengan akun seed tetap berhasil, membuktikan data tersimpan di MySQL, bukan pada array di memori.

## 7. Catatan Hasil Praktikum

Isi kolom hasil aktual berdasarkan percobaan yang benar-benar dilakukan. Jangan menandai berhasil apabila belum dijalankan atau diperiksa.

| Kasus | Langkah/Input | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|
| Berhasil | `docker compose up -d --wait` | Container database siap | Image `mysql:8.4` ditarik, container `lampiran-kode-lengkap-db-1` berstatus `Up (healthy)` pada `127.0.0.1:3307->3306/tcp` |
| Berhasil | `npm run generate` | Prisma Client dibuat | `✔ Generated Prisma Client (v6.19.3) to .\node_modules\@prisma\client in 388ms` |
| Berhasil | `npm run db:deploy` | Migrasi diterapkan ke MySQL | `1 migration found`, `Applying migration 202611180001_init`, `All migrations have been successfully applied.` |
| Berhasil | `npm run db:seed` (dua kali) | Data contoh tersedia dan seed aman diulang | Kedua eksekusi mencetak `Data fiktif siap: 3 akun, 6 jadwal (ID 1001–1006), dan contoh pendaftaran.` Jumlah baris tetap 3 user, 6 jadwal, 2 peserta |
| Berhasil | `npm run dev` | API aktif pada port 3000 | `API siap pada port 3000` dan health merespons `200` |
| Berhasil | `curl -i /api/v1/health` | HTTP 200 dan `{"status":"ok"}` | `HTTP/1.1 200 OK`, `Content-Type: application/json`, body `{"status":"ok"}` |
| Berhasil | Login `2026002` / `mhs123` | Token JWT diterima | `200 OK`, token diterima, `user.id=2`, `nama=Citra Contoh`, `role=MAHASISWA` |
| Berhasil | API dimatikan lalu dinyalakan, login ulang akun seed | Data tetap ada setelah restart | `health_after_restart=200`, `login_after_restart: id=2 nama=Citra Contoh` |
| Gagal | `DATABASE_URL` diubah ke password salah | Koneksi gagal dan server tidak mulai menerima request | `PrismaClientInitializationError: Authentication failed against database server`, `errorCode: P1000`, proses berakhir `EXIT=1` sebelum listen |
| Gagal | Login `2026002` / `salah123` | Ditolak dengan status 401 | `401 Unauthorized` dengan body `{"message":"NIM atau password salah"}` |

## 8. Kesimpulan

Prisma Schema mendefinisikan struktur tabel dan relasi database. Migrasi menerapkan struktur tersebut ke MySQL, sedangkan Prisma Client digunakan aplikasi untuk mengakses database. Seed menyediakan data awal dan menggunakan `upsert` agar akun maupun jadwal yang sudah ada tidak dibuat ulang atau ditimpa. Foreign key menghubungkan peserta dengan akun dan jadwal, sedangkan batas unik gabungan mencegah pendaftaran ganda pada jadwal yang sama.

Penggunaan `$transaction` membantu menjaga konsistensi saat beberapa data dibuat dalam satu proses. Password di-hash menggunakan bcrypt sebelum disimpan. Dengan database, data akun, jadwal, dan pendaftaran tetap tersimpan meskipun server API dimatikan.

## 9. Bukti Praktikum

Bukti tersimpan di folder `bukti/` dan diambil dari eksekusi nyata pada 1 Desember 2026:

- `database.png` dan `database.log`: status container MySQL, isi tabel User dan Jadwal, serta kasus gagal `P1000`.
- `migrasi.png` dan `migrasi.log`: keluaran `npm run db:deploy`.
- `seed.png` dan `seed.log`: keluaran `npm run db:seed` dua kali beserta verifikasi jumlah baris.
- `api-health.png` dan `api-health.log`: respons `200 {"status":"ok"}`, hasil login benar dan salah, serta bukti persistensi setelah API dimatikan.

Setiap berkas `.log` berisi teks keluaran asli dari terminal, dan berkas `.png` adalah render dari teks yang sama agar mudah dibaca. Screenshot tambahan dari layar dapat ditambahkan bila diminta.

## 10. Referensi

1. Modul Praktikum Pemrograman Berbasis Platform, Pertemuan 4 — Database, Migrasi & Seed.
2. Panduan kode lengkap: https://pemrograman-platform.vercel.app/lampiran-kode-lengkap/README.html
3. Panduan API dan database: https://pemrograman-platform.vercel.app/modul-praktikum/api-dan-database-praktikum.html
