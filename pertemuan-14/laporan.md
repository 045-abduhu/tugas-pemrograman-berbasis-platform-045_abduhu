# Laporan Praktikum Pertemuan 14
## Integrasi & Pengujian Sistem

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menguji alur lintas client serta membedakan kegagalan UI, jaringan, API, dan database.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Flutter | 3.47.6 stable |
| MySQL | 8.4, container `lampiran-kode-lengkap-db-1` port 3307 |
| Backend | port 3000 |
| Web | Vite di 5173 |

## 3. File yang Dipelajari

1. `scripts/demo.mjs`: alur HTTP lintas fitur dengan assertion status.
2. `backend/test/*.test.js`: pengujian HTTP, transaksi, retry, seed, dan MySQL nyata.
3. `web/src/App.svelte` dan `mobile/lib/main.dart`: dua client yang memakai API yang sama.

## 4. Perintah Menjalankan

```bash
node lampiran-kode-lengkap/scripts/demo.mjs
npm --prefix lampiran-kode-lengkap/backend test
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
cd lampiran-kode-lengkap/backend
RUN_DB_TESTS=1 npm test
```

## 5. Hasil Aktual

| Pemeriksaan | Hasil |
|---|---|
| `node scripts/demo.mjs` | 16 status sesuai, `Demo selesai`, exit 0 |
| `npm test` tanpa database | 4 lulus, 1 skip (MySQL) |
| `npm test` dengan `RUN_DB_TESTS=1` | 4 lulus, 1 gagal (`P2028`) |
| `npm run check` web | 0 error, 0 warning |
| `npm run build` web | sukses, 3 berkas di `web/dist` |
| `flutter analyze` | `No issues found!` |
| `flutter test` | 3 lulus |
| `flutter build web` | `Built build\web` (91.1 s) |

Alur lintas client yang terbukti: data seed yang dibuat lewat backend dapat dibaca client web (`GET /jadwal` mengembalikan 6 jadwal) dan client mobile memakai endpoint yang sama. Pendaftaran yang dibuat lewat API muncul pada `GET /peserta/me` setelah login.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Demo HTTP penuh | Tidak ada assertion error | 16 status sesuai, exit 0 | `bukti/demo.log` |
| Berhasil | Web check dan build | 0 error, dist terbentuk | 0 error, build 2.16 s | `bukti/check.log`, `bukti/build.log` |
| Berhasil | Flutter analyze dan test | Bersih dan lulus | 0 issue, 3 test lulus | `bukti/analyze.log`, `bukti/flutter-test.log` |
| Gagal | Dua request berebut satu kursi | Tepat satu 201, satu 409 | Tepat satu tersimpan; yang lain `P2028` sehingga respons 500 | `bukti/p2028.log` |
| Gagal | Backend dimatikan saat web dibuka | Pesan kegagalan, bukan layar kosong | Belum diuji manual di browser | belum ada |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input berasal dari dua client: form web di `web/src/App.svelte` dan form Flutter di `mobile/lib/main.dart`. Keduanya mengirim HTTP ke router yang sama di `backend/src/app.js`. Pemeriksaan akhir selalu di server memakai Zod dan `requireAuth`, sehingga client tidak bisa melewati aturan.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`demo.mjs` mengubah data lewat endpoint create, daftar, dan delete. Di aplikasi, `Api` pada Flutter dan `api()` pada web mengubah state setelah respons diterima. Tampilan diperbarui lewat `setState` atau reaktivitas Svelte setelah future selesai, dan pesan error ditampilkan saat status bukan 2xx.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Kegagalan sebelum penyimpanan (validasi, 401, 403, 404, kelas penuh) tidak mengubah database. Kegagalan sesudah penyimpanan (respons hilang, koneksi putus) dapat meninggalkan data yang sudah berubah. Karena itu kedua client memuat ulang daftar setelah mutasi dan tidak mengulang otomatis tanpa memeriksa keadaan terbaru.

## 8. Kendala

Test MySQL bawaan gagal karena `P2028` pada lingkungan ini. Kegagalan UI saat backend mati belum diuji manual di browser. Kedua hal dicatat sebagai kendala, bukan dilaporkan sebagai lulus.

## 9. Bukti

- `bukti/demo.log`, `bukti/test-nodb.log`, `bukti/test-db.log`, `bukti/p2028.log`.
- `bukti/check.log`, `bukti/build.log`, `bukti/analyze.log`, `bukti/flutter-test.log`, `bukti/build-web.log`.
