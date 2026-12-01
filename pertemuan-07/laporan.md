# Laporan Praktikum Pertemuan 7
## Pengujian API & Hak Akses

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Membuktikan kontrak HTTP, authentication, authorization, dan aturan bisnis memakai pengujian otomatis, serta membedakan arti status 401 dan 403.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| MySQL | 8.4, container `lampiran-kode-lengkap-db-1` port 3307 |
| Prisma Client | 6.19.3 |

## 3. File yang Dipelajari

1. `backend/src/auth.js`: `publicUser`, `requireAuth`, `requireRole`.
2. `backend/test/api.test.js`: pengujian HTTP memakai `app.listen(0)` dan database palsu.
3. `backend/test/mysql.test.js`: pengujian dua request berebut satu kursi pada MySQL nyata.
4. `backend/test/seed.test.js`: pengujian seed idempoten.

## 4. Perintah Menjalankan

```bash
npm --prefix lampiran-kode-lengkap/backend test
cd lampiran-kode-lengkap/backend
RUN_DB_TESTS=1 npm test
```

## 5. Hasil Aktual

### Tanpa database (`npm test`)

```text
ok 1 HTTP: autentikasi, hak akses, validasi dan respons CRUD (1067 ms)
ok 2 transaksi menolak kelas penuh, duplikat, dan penurunan kapasitas (11.5 ms)
ok 3 retry hanya untuk P2034 dan dibatasi tiga percobaan (8.7 ms)
-- 4 MySQL: dua request berebut satu kursi ... # SKIP
ok 5 seed dapat diulang tanpa menggandakan data atau menimpa pekerjaan mahasiswa (1883.7 ms)
tests 5, pass 4, fail 0, skipped 1
```

### Dengan MySQL (`RUN_DB_TESTS=1 npm test`)

```text
ok 1 HTTP: autentikasi, hak akses, validasi dan respons CRUD (550.6 ms)
ok 2 transaksi menolak kelas penuh, duplikat, dan penurunan kapasitas (3.7 ms)
ok 3 retry hanya untuk P2034 dan dibatasi tiga percobaan (2.4 ms)
not ok 4 MySQL: dua request berebut satu kursi (4303.2 ms)
ok 5 seed dapat diulang tanpa menggandakan data (1408.7 ms)
tests 5, pass 4, fail 1, skipped 0
```

Kegagalan test MySQL dianalisis pada laporan Pertemuan 6: request yang kalah berhenti dengan `P2028` sebelum aturan kapasitas dievaluasi. Yang tetap terbukti adalah tepat satu peserta tersimpan.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `GET /auth/me` dengan token sah | 200 dan data user | 200, `{id:2, nim:2026002, nama:Citra Contoh}` | `bukti/demo.log` |
| Berhasil | `POST /auth/login` benar | 200 dan token | 200, token diterima | `bukti/demo.log` |
| Gagal | `GET /auth/me` tanpa token | 401 | 401 `Silakan login` | `bukti/demo.log` |
| Gagal | `GET /auth/me` dengan token palsu atau kedaluwarsa | 401 | 401 (diuji di `api.test.js`) | `bukti/test-nodb.log` |
| Gagal | Mahasiswa `POST /jadwal` | 403 | 403 `Akses ditolak` | `bukti/demo.log` |
| Gagal | Register mengirim `role: ADMIN` | 400, field asing ditolak | 400 `Unrecognized key: "role"` | `bukti/test-nodb.log` |
| Gagal | `GET /jadwal?page=0` | 400 | 400 validasi query | `bukti/test-nodb.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Identitas berasal dari header `Authorization: Bearer <token>`, diperiksa `requireAuth` di `backend/src/auth.js`: format header, signature HS256, waktu kedaluwarsa, lalu `sub` diubah menjadi angka dan dicocokkan ke tabel User. Role tidak diambil dari token, melainkan dibaca ulang dari database. Body request diperiksa skema Zod di `backend/src/app.js`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`requireAuth` mengubah state request dengan mengisi `req.user`. Endpoint register mengubah data lewat `db.user.create`, sedangkan login tidak mengubah data, hanya membandingkan hash dan menandatangani token. Respons dikirim setelah pemeriksaan selesai: 200 untuk login, 401 untuk identitas gagal, 403 untuk role kurang.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Contohnya `POST /jadwal`. Jika token tidak ada atau tidak sah, `requireAuth` melempar 401 sebelum handler dan sebelum `db.jadwal.create`, sehingga tidak ada data. Jika role salah, 403 juga terjadi sebelum penyimpanan. Jika create berhasil tetapi respons gagal terkirim, jadwal sudah tersimpan. Perbedaan 401 dan 403 penting: 401 berarti identitas belum terbukti, 403 berarti identitas sah tetapi tidak berwenang.

## 8. Kendala

Test MySQL gagal karena `P2028`, bukan karena aturan bisnis. Hasil ini dicatat apa adanya dan tidak dilaporkan sebagai lulus. Test lain berjalan penuh tanpa skip saat `RUN_DB_TESTS=1`.

## 9. Bukti

- `bukti/test-nodb.log`: 4 lulus, 1 skip.
- `bukti/test-db.log`: 4 lulus, 1 gagal `P2028`.
- `bukti/demo.log`: bukti 401, 403, dan 200 pada API nyata.
