# Laporan Praktikum Pertemuan 5
## CRUD, Validasi & Error

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Membangun operasi baca, tambah, ubah, dan hapus jadwal lewat API, dengan batas input yang diperiksa di server dan bentuk error yang konsisten.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Docker Engine | 29.10.1 |
| Docker Compose | v5.8.1 |
| MySQL | 8.4 (container `lampiran-kode-lengkap-db-1`, port host 3307) |
| Prisma Client | 6.19.3 |

Backend berjalan di `http://localhost:3000`, database sudah dimigrasi dan di-seed (3 akun, 6 jadwal, 2 peserta).

## 3. File yang Dipelajari

1. `backend/src/app.js` mendefinisikan router `/api/v1`, validasi Zod, dan urutan endpoint CRUD.
2. `backend/src/errors.js` berisi `HttpError`, `asyncRoute`, dan `errorHandler`.
3. `backend/src/jadwal-service.js` berisi `ubahJadwal` yang dipakai endpoint PUT.
4. `backend/src/auth.js` berisi `requireAuth` dan `requireRole`.

## 4. Perintah Menjalankan

```bash
# dari root repository, backend dan database sudah aktif
node lampiran-kode-lengkap/scripts/demo.mjs
```

## 5. Hasil Aktual

Skrip demo berjalan sampai selesai dengan exit code 0. Seluruh status yang dicetak sama dengan yang diharapkan:

```text
GET /health -> 200 (expected 200)
GET /auth/me -> 401 (expected 401)
POST /auth/login -> 401 (expected 401)
POST /auth/login -> 200 (expected 200)
GET /auth/me -> 200 (expected 200)
POST /jadwal -> 403 (expected 403)
POST /jadwal -> 400 (expected 400)
POST /jadwal -> 201 (expected 201)
GET /jadwal/1007 -> 200 (expected 200)
PUT /jadwal/1007 -> 200 (expected 200)
POST /jadwal/1007/peserta -> 201 (expected 201)
POST /jadwal/1007/peserta -> 409 (expected 409)
GET /peserta/me -> 200 (expected 200)
DELETE /jadwal/1007/peserta/me -> 204 (expected 204)
DELETE /jadwal/1007 -> 204 (expected 204)
GET /jadwal/1007 -> 404 (expected 404)
Demo selesai; jadwal sementara dibersihkan. Token tidak dicetak.
```

Uji batas input memakai akun admin `2026001`:

| Input | Status | Pesan server |
|---|---|---|
| `kapasitas: 0` | 400 | `Too small: expected number to be >=1` |
| `kapasitas: 501` | 400 | `Too big: expected number to be <=500` |
| `kapasitas: 2.5` | 400 | `Invalid input: expected int, received number` |
| `kapasitas: "2"` | 400 | `Invalid input: expected number, received string` |
| `judul: "ab"` | 400 | `Too small: expected string to have >=3 characters` |
| field asing `role` | 400 | `Unrecognized key: "role"` |
| JSON rusak | 400 | `Unexpected end of JSON input` |
| `GET /tidak-ada` | 404 | `Route tidak ditemukan` |
| `GET /jadwal/nope` | 400 | `Invalid input: expected number, received NaN` |
| DELETE tanpa token | 401 | `Silakan login` |
| POST jadwal tanpa token | 401 | `Silakan login` |

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `node scripts/demo.mjs` | Semua status sesuai kontrak | 16 pemeriksaan status sesuai, exit 0 | `bukti/demo.log` |
| Berhasil | POST `/jadwal` dengan token admin, `judul` 3-120 karakter, `kapasitas` 1-500 | 201 dan data jadwal | 201, data tersimpan | `bukti/demo.log` |
| Berhasil | DELETE `/jadwal/:id` | 204 tanpa body | 204, GET sesudahnya 404 | `bukti/demo.log` |
| Gagal | `kapasitas` 0, 501, 2.5, atau string | 400 dengan pesan validasi | 400, pesan per field | `bukti/edge-case.log` |
| Gagal | JSON rusak | 400 | 400 `Unexpected end of JSON input` | `bukti/edge-case.log` |
| Gagal | Mahasiswa menambah jadwal | 403 | 403 `Akses ditolak` | `bukti/demo.log` |
| Gagal | ID jadwal tidak ada | 404 | 404 `Jadwal tidak ditemukan` | `bukti/demo.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input CRUD berasal dari body JSON dan parameter URL request HTTP. Pemeriksaan berlapis ada di `backend/src/app.js`: `jadwalSchema` memeriksa `judul` setelah trim (3 sampai 120 karakter) dan `kapasitas` berupa integer 1 sampai 500 serta menolak field asing dengan `.strict()`. `idSchema` mengubah `req.params.id` dari string menjadi integer positif. `querySchema` memeriksa `q`, `page`, dan `limit`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`db.jadwal.create` pada POST, `ubahJadwal` pada `backend/src/jadwal-service.js` untuk PUT, dan `db.jadwal.delete` untuk DELETE adalah fungsi yang mengubah data. Respons dikirim setelah operasi database selesai: 201 untuk create, 200 untuk update, dan 204 tanpa body untuk delete. `errorHandler` mengirim respons error setelah `asyncRoute` meneruskan rejection.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Contohnya `POST /jadwal`. Jika validasi Zod gagal, `db.jadwal.create` tidak pernah dipanggil sehingga tidak ada baris baru. Jika request gagal setelah baris tersimpan tetapi sebelum respons terkirim (misalnya koneksi client terputus), data tetap ada di database, jadi client dapat mengulang dan berisiko membuat data ganda. Karena itu client perlu membaca ulang daftar setelah error jaringan, bukan menganggap operasi pasti batal.

## 8. Kendala

Tidak ada kendala pada pertemuan ini. Seluruh perintah berjalan dengan database lokal dan akun seed.

## 9. Bukti

- `bukti/demo.log` berisi keluaran `scripts/demo.mjs`.
- `bukti/edge-case.log` berisi status dan pesan untuk 11 input batas.
