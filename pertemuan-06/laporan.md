# Laporan Praktikum Pertemuan 6
## Relasi & Transaksi Peserta

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Mendaftarkan pengguna ke kelas dan menjaga batas kapasitas ketika beberapa request berjalan bersamaan, memakai relasi Prisma dan transaksi Serializable.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| MySQL | 8.4, container `lampiran-kode-lengkap-db-1` di port host 3307 |
| Prisma Client | 6.19.3 |

Backend aktif di port 3000, database sudah dimigrasi dan di-seed.

## 3. File yang Dipelajari

1. `backend/src/jadwal-service.js`: `serializable`, `daftarPeserta`, `ubahJadwal`.
2. `backend/prisma/schema.prisma`: model `Peserta` dengan `@@unique([jadwalId, userId])` dan `onDelete: Cascade`.
3. `backend/src/app.js`: endpoint `POST /jadwal/:id/peserta`, `DELETE /jadwal/:id/peserta/me`, `GET /peserta/me`.

## 4. Perintah Menjalankan

```bash
node lampiran-kode-lengkap/scripts/demo.mjs
npm --prefix lampiran-kode-lengkap/backend test
cd lampiran-kode-lengkap/backend
RUN_DB_TESTS=1 npm test
```

## 5. Hasil Aktual

### Demo HTTP

```text
POST /jadwal/1007/peserta -> 201 (expected 201)
POST /jadwal/1007/peserta -> 409 (expected 409)
GET /peserta/me -> 200 (expected 200)
DELETE /jadwal/1007/peserta/me -> 204 (expected 204)
```

Demo selesai dengan exit code 0. Pendaftaran pertama berhasil, pendaftaran kedua oleh akun yang sama ditolak 409, pembatalan berhasil, dan jadwal sementara dibersihkan.

### Uji unit aturan transaksi

```text
ok 1 transaksi menolak kelas penuh, duplikat, dan penurunan kapasitas
ok 2 retry hanya untuk P2034 dan dibatasi tiga percobaan
```

Uji memastikan `create` tidak dipanggil saat kelas penuh, opsi `isolationLevel: 'Serializable'` dipakai, dan retry berhenti setelah tiga percobaan.

### Uji MySQL nyata

`RUN_DB_TESTS=1 npm test` menghasilkan 4 lulus, 1 gagal. Test MySQL gagal pada baris:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
undefined !== 409
```

Penyelidikan tambahan dengan dua request bersamaan menunjukkan penyebabnya:

```text
#0 fulfilled { id: 5, jadwalId: 1009, userId: 6 }
#1 rejected name=PrismaClientKnownRequestError code=P2028
   message=Transaction API error: Unable to start a transaction in the given time.
count 1
```

Artinya aturan kapasitas tetap terjaga: tepat satu pendaftaran tersimpan. Namun request yang kalah gagal lebih awal dengan `P2028` (transaksi tidak sempat dimulai dalam batas `maxWait`) sebelum sempat membaca jumlah peserta dan melempar `HttpError(409, 'Kelas penuh')`. Karena `errorHandler` hanya memetakan `P2034`, respons yang diterima client adalah 500, bukan 409.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Mahasiswa mendaftar jadwal yang masih kosong | 201 dan baris Peserta dibuat | 201, `GET /peserta/me` menampilkan pendaftaran | `bukti/demo.log` |
| Berhasil | Mahasiswa membatalkan pendaftaran | 204 dan baris dihapus | 204, data hilang dari `/peserta/me` | `bukti/demo.log` |
| Gagal | Akun yang sama mendaftar dua kali | 409 `Sudah terdaftar` | 409 | `bukti/demo.log` |
| Gagal | Dua request berebut kursi terakhir | Tepat satu 201, satu 409 | Tepat satu tersimpan, yang lain gagal `P2028` sehingga API mengembalikan 500 | `bukti/test-db.log`, `bukti/p2028.log` |
| Gagal | Admin menurunkan kapasitas di bawah jumlah peserta | 409 `Kapasitas di bawah jumlah peserta` | 409 (diuji pada unit test) | `bukti/test-nodb.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

`jadwalId` berasal dari parameter URL `POST /jadwal/:id/peserta`, diperiksa `idSchema` di `backend/src/app.js`. `userId` tidak berasal dari body, melainkan dari `req.user.id` hasil verifikasi token di `backend/src/auth.js`. Aturan bisnis diperiksa di `daftarPeserta` pada `backend/src/jadwal-service.js`: jadwal harus ada, belum terdaftar, dan jumlah peserta masih di bawah kapasitas.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`daftarPeserta` mengubah data lewat `tx.peserta.create`, dan `DELETE /jadwal/:id/peserta/me` mengubah data lewat `db.peserta.delete`. Respons 201 dikirim setelah transaksi commit, 204 setelah delete selesai, dan 409 dikirim oleh `errorHandler` ketika aturan bisnis dilanggar.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Pada `daftarPeserta`, semua pemeriksaan dan insert berada dalam satu `$transaction`. Jika gagal sebelum insert (jadwal tidak ada, sudah terdaftar, kelas penuh), tidak ada perubahan yang tersimpan. Jika insert berhasil tetapi commit transaksi gagal, seluruh transaksi dibatalkan sehingga tidak ada baris setengah jadi. Inilah alasan pemeriksaan kapasitas dan insert tidak boleh dipisah.

## 8. Kendala

Test MySQL bawaan gagal karena `P2028` pada lingkungan ini. Perbaikan yang disarankan: tambahkan `maxWait` lebih besar pada `$transaction` dan petakan `P2028` ke 409 dengan pesan `Server sibuk, coba lagi`, sehingga client menerima status yang benar. Unit test tetap lulus karena memakai database palsu.

## 9. Bukti

- `bukti/demo.log`: pendaftaran 201, duplikat 409, batal 204.
- `bukti/test-nodb.log`: unit test aturan transaksi lulus.
- `bukti/test-db.log`: hasil `RUN_DB_TESTS=1`, satu test gagal.
- `bukti/p2028.log`: keluaran penyelidikan dua request bersamaan.
