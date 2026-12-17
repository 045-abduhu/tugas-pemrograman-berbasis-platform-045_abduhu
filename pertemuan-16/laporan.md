# Laporan Praktikum Pertemuan 16
## Proyek Full-Stack RuangKu — Sistem Peminjaman Ruangan Kampus

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Membangun dan menjalankan aplikasi full-stack RuangKu: REST API (Express + Prisma + MySQL), dashboard administrator (SvelteKit), dan aplikasi mobile (Flutter) pada satu database yang sama, lalu memverifikasi build, pengujian, dan alur keamanan dasarnya.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Flutter | 3.47.6 stable |
| MySQL/MariaDB | MariaDB 10.4.32 (XAMPP) |
| Prisma | 6.19.0 |
| Express | 5.3.0 |
| SvelteKit / Svelte | Svelte 5 |
| OS | Windows 11 |

## 3. File yang Dipelajari

1. `backend/src/server.ts`: perakitan aplikasi Express (helmet, CORS, JSON limit), pemasangan route `/api/v1`, penanganan error terpusat, dan shutdown aman.
2. `backend/src/lib/env.ts`: validasi environment saat startup (`DATABASE_URL` harus `mysql://`, `JWT_SECRET` minimal 32 karakter, `CORS_ORIGIN` wajib di production).
3. `backend/src/middleware/auth.middleware.ts`: verifikasi JWT lalu pengecekan ulang akun di database (aktif/tidak, role terbaru, versi token).
4. `backend/src/lib/booking.ts` dan `backend/src/controllers/booking.controller.ts`: kunci baris ruangan (`SELECT ... FOR UPDATE`) di dalam transaksi, deteksi bentrok, dan promosi antrean FIFO.
5. `backend/prisma/schema.prisma`: model User, Room, Booking, BookingQueue, PasswordResetToken, dan relasi-relasinya.
6. `admin-web/src/lib/api.ts`: penyimpanan token sesi dan pemanggilan API dari dashboard.
7. `mobile/lib/core/api_client.dart` dan `mobile/lib/state/auth_state.dart`: klien HTTP Flutter, penanganan 401/403, dan penyimpanan token di perangkat.

## 4. Perintah Menjalankan

```powershell
# database (MySQL XAMPP)
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS ruangku_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# backend
cd pertemuan-16\backend
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run db:seed      # akun demo + data contoh (opsional, development)
npm run dev          # http://localhost:3000

# admin web
cd ..\admin-web
npm ci
npm run dev          # http://localhost:5173

# mobile
cd ..\mobile
flutter pub get
flutter test
flutter run -d chrome --web-port=5174 --dart-define=API_BASE_URL=http://localhost:3000/api/v1
```

## 5. Hasil Aktual

### Migrasi database

```text
15 migrations found in prisma/migrations
Database schema is up to date!
```

### Seed data demo

| Tabel | Jumlah |
|---|---|
| User | 6 (1 admin, 3 mahasiswa, 1 dosen, 1 pimpinan) |
| Room | 5 |
| Booking | 10 |
| BookingQueue | 0 |

### Build dan pemeriksaan statis

```text
backend : npx tsc --noEmit          -> exit code 0
admin-web: svelte-check            -> 0 errors, 0 warnings
mobile   : dart analyze           -> No issues found!
```

### Pengujian otomatis

```text
backend unit test : Test Files 12 passed (12) · Tests 40 passed (40)
mobile            : 15 tests passed
```

### Layanan berjalan

```text
GET http://localhost:3000/api/v1/health    -> {"success":true,"message":"Server RuangKu berjalan",...}
GET http://localhost:3000/api/v1/health/db -> {"success":true,"message":"Koneksi database RuangKu berhasil"}
GET http://localhost:5173 (admin web)      -> HTTP 200
GET http://localhost:5174 (Flutter web)    -> HTTP 200
```

### Uji pencabutan token setelah ganti password

```text
1. login admin berhasil; GET /auth/me dengan token baru = 200
2. password diganti; GET /auth/me dengan token lama = 401
3. login dengan password lama = ditolak
4. login dengan password baru; GET /auth/me = 200
5. password dikembalikan; GET /auth/me dengan token t2 = 401
6. login ulang dengan password demo = True
```

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `prisma migrate deploy` | 15 migrasi diterapkan, skema terbaru | `Database schema is up to date!` | `bukti/migrate-status.log` |
| Berhasil | `npm run db:seed` | Akun demo dan data contoh dibuat | 6 user, 5 ruangan, 10 booking | `bukti/seed-data.log` |
| Berhasil | `tsc --noEmit` backend | Tidak ada error TypeScript | exit code 0 | `bukti/backend-build.log` |
| Berhasil | `npm run test:unit` | Seluruh unit test lulus | 12 file, 40 tes lulus | `bukti/unit-test.log` |
| Berhasil | `npm run check` admin web | Tidak ada error Svelte | 0 errors, 0 warnings | `bukti/svelte-check.log` |
| Berhasil | `flutter test` | Seluruh widget test lulus | 15 tes lulus | `bukti/flutter-test.log` |
| Berhasil | Ganti password lalu pakai token lama | Token lama ditolak 401 | 401, login ulang wajib | `bukti/api-token-revocation.log` |
| Berhasil | Ketiga layanan berjalan | Health check 200 | API, DB, web, mobile 200 | `bukti/runtime.log` |
| Gagal lalu diperbaiki | Kartu ruangan `compact` pada beranda web | Layout muat tanpa overflow | Semula `RenderFlex overflowed by 10 px`; `RoomCard` diubah memakai `Expanded` dan overflow hilang | `bukti/runtime.log` |
| Gagal (lingkungan) | `flutter build apk` / emulator Android | APK terbentuk | Android SDK tidak terpasang; aplikasi diverifikasi lewat Flutter web | `bukti/runtime.log` |
| Gagal (lingkungan) | `docker compose up --build -d` | Stack MySQL+backend+web via Docker | Docker Desktop tidak berjalan; dipakai MySQL XAMPP | `bukti/runtime.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input berasal dari tiga sumber. (a) HTTP request: body, query, dan parameter rute divalidasi dengan skema Zod di `backend/src/validators/*.ts` melalui `parse()` dan `parseId()` pada `backend/src/lib/http.ts`. (b) Environment: `process.env` diperiksa `backend/src/lib/env.ts` saat `server.ts` dimuat (URL database harus `mysql://`, JWT secret minimal 32 karakter, CORS wajib di production). (c) Form di klien: widget Flutter memvalidasi isian sebelum memanggil `ApiService`, dan admin web memakai schema yang sama di sisi server. Contoh: `createBookingSchema(rules)` membatasi durasi, jumlah peserta, dan format waktu sebelum masuk ke controller.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`createBooking` (`booking.controller.ts`) adalah fungsi yang mengubah data: di dalam `prisma.$transaction` ia mengunci baris ruangan (`lockRoom`), memeriksa bentrok, lalu membuat `Booking` beserta log dan notifikasi. Respons HTTP 201 baru dikirim setelah transaksi commit; bila bentrok, transaksi batal dan klien menerima 409. `changePassword` mengubah hash password sekaligus menaikkan `User.tokenVersion`, sehingga token lama langsung ditolak middleware. Di Flutter, `setState` setelah `await` hanya dijalankan bila `mounted`, dan SnackBar ditampilkan setelah respons API diterima.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Sebelum penyimpanan: validasi Zod gagal (400), pengguna tidak berhak (403), atau slot bentrok (409) — tidak ada data yang tersimpan karena seluruh perubahan berjalan dalam satu transaksi Prisma yang di-rollback saat error. Sesudah penyimpanan: data sudah commit, maka kegagalan lanjutan (misalnya SMTP mati saat mengirim email) hanya dicatat di log server dan tidak membatalkan booking. Contoh lain: setelah password diubah, token lama sudah dicabut meskipun klien belum mengetahuinya; request berikutnya menerima 401 dan aplikasi kembali ke halaman login. Pada reset password, klaim token memakai `UPDATE ... WHERE usedAt IS NULL` sehingga token yang sama tidak dapat dipakai dua kali meski dua request datang bersamaan.

## 8. Kendala

- Android SDK tidak terpasang di mesin praktikum, sehingga aplikasi mobile diverifikasi sebagai Flutter web (`flutter run -d chrome`) dan lewat `flutter test`; build APK belum dapat dilakukan.
- Docker Desktop tidak berjalan, sehingga stack dijalankan langsung di atas MySQL XAMPP (MariaDB 10.4.32) alih-alih `docker compose`.
- `npm run build` mengompilasi file `*.test.ts` ke `dist/` sehingga Vitest menjalankan tes ganda dan gagal; diperbaiki dengan `vitest.config.ts` yang mengecualikan `dist/`.
- `flutter analyze` pada mesin ini mengembalikan keluaran tidak standar; verifikasi akhir memakai `dart analyze` (No issues found).
- Kartu ruangan pada beranda web mengalami overflow 10 px; diperbaiki dengan membuat teks bawah fleksibel (`Expanded`/`Flexible`) di `RoomCard` compact.

## 9. Bukti

- `bukti/migrate-status.log`: status 15 migrasi Prisma.
- `bukti/seed-data.log`: jumlah data demo di database.
- `bukti/backend-build.log`: hasil `tsc --noEmit`.
- `bukti/unit-test.log`: hasil `npm run test:unit`.
- `bukti/svelte-check.log`: hasil `npm run check` admin web.
- `bukti/flutter-test.log`: hasil `flutter test`.
- `bukti/api-token-revocation.log`: uji token lama ditolak setelah ganti password.
- `bukti/runtime.log`: health check keempat layanan yang berjalan.
