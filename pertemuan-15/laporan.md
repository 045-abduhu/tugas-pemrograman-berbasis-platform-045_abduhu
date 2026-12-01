# Laporan Praktikum Pertemuan 15
## Build & Persiapan Rilis

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menghasilkan artefak produksi dan menyiapkan proses rilis yang dapat diverifikasi serta dipulihkan.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Vite | 6.4.6 |
| Flutter | 3.47.6 stable |
| MySQL | 8.4 |

## 3. File yang Dipelajari

1. `backend/package.json`: skrip `start` menjalankan `node src/server.js`.
2. `web/package.json`: skrip `build` dan `preview`.
3. `.github/workflows/praktikum.yml` pada repo kelompok: menjalankan test dengan service MySQL.

## 4. Perintah Menjalankan

```bash
npm --prefix lampiran-kode-lengkap/backend install
npm --prefix lampiran-kode-lengkap/backend run generate
npm --prefix lampiran-kode-lengkap/backend run db:deploy
npm --prefix lampiran-kode-lengkap/backend test
npm --prefix lampiran-kode-lengkap/web install
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
npm --prefix lampiran-kode-lengkap/web run preview
```

## 5. Hasil Aktual

### Artefak web

```text
vite v6.4.6 building for production...
110 modules transformed.
dist/index.html                 0.36 kB  gzip: 0.26 kB
dist/assets/index-2QERVQSG.css  1.07 kB  gzip: 0.56 kB
dist/assets/index-DipHK6MK.js  45.39 kB  gzip: 17.33 kB
built in 2.16s
```

### Artefak mobile

```text
Compiling lib\main.dart for the Web...
Built build\web
```

Build memakai `--dart-define=API_URL=http://localhost:3000/api/v1`. Folder `mobile/build/web` berisi berkas statis siap hosting.

### Backend produksi

`npm start` menjalankan `node src/server.js` tanpa watcher. Server membaca `DATABASE_URL`, `JWT_SECRET`, `PORT`, dan `WEB_ORIGIN` dari `.env`. Sebelum start, `db:deploy` harus dijalankan agar tabel tersedia.

### Integritas data

Seed idempoten dan migrasi dapat diulang. Pemulihan data: `docker compose down` menghentikan container tanpa menghapus volume, sedangkan `docker compose down -v` menghapus data dan harus diikuti migrasi serta seed.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `npm run build` web | `web/dist` berisi aset | 3 berkas, 2.16 s | `bukti/build.log` |
| Berhasil | `flutter build web` | `build/web` terbentuk | `Built build\web`, 91.1 s | `bukti/build-web.log` |
| Berhasil | `npm start` backend | Server berjalan tanpa watcher | `API siap pada port 3000` | `bukti/start.log` |
| Gagal | Build tanpa `.env` web | Alamat API kosong | `.env` dibuat dari `.env.example` sehingga tidak terjadi | `bukti/build.log` |
| Gagal | CI tanpa service MySQL | Test database dilewati atau gagal | Workflow menyediakan service MySQL 8.4; hasil run bergantung repo kelompok | `bukti/praktikum.yml` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Konfigurasi produksi berasal dari environment: `DATABASE_URL`, `JWT_SECRET`, `PORT`, dan `WEB_ORIGIN` dibaca `backend/src/server.js` dan `backend/src/app.js`. `createApp` menolak secret kosong atau kurang dari 32 karakter. Web membaca `VITE_API_URL` saat build.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`server.listen` mengubah state proses menjadi siap menerima koneksi, lalu mencetak `API siap pada port 3000`. `vite build` mengubah kode menjadi aset statis di `dist`. Pesan keberhasilan ditampilkan setelah proses selesai dan exit code 0.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Jika `db:deploy` belum dijalankan, request gagal sebelum penyimpanan karena tabel tidak ada. Jika database sudah terisi lalu `docker compose down -v` dijalankan, data hilang total dan harus dipulihkan lewat migrasi serta seed. Karena itu rilis perlu backup volume sebelum menghapus container.

## 8. Kendala

Workflow CI belum dijalankan pada repository kelompok karena repo kelompok belum tersedia pada sesi ini. Berkas workflow disiapkan pada `bukti/praktikum.yml` dan siap disalin ke `.github/workflows/` repo kelompok.

## 9. Bukti

- `bukti/build.log`: hasil build web.
- `bukti/build-web.log`: hasil build Flutter web.
- `bukti/start.log`: `npm start`.
- `bukti/praktikum.yml`: workflow CI siap pakai.
