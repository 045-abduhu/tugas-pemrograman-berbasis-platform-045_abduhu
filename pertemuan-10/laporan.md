# Laporan Praktikum Pertemuan 10
## Pencarian, Pagination & State

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menambahkan pencarian, pagination, serta state loading, kosong, berhasil, dan gagal pada daftar jadwal.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| Svelte | 5.x |
| Vite | 6.4.6 |
| Backend | `http://localhost:3000/api/v1` |
| MySQL | 8.4, port host 3307 |

## 3. File yang Dipelajari

1. `web/src/App.svelte`: state `q`, `page`, `total`, `busy`, `pesan`, dan `daftar`.
2. `backend/src/app.js`: `querySchema` dan `GET /jadwal`.

`querySchema` memaksa `q` berupa string maksimal 120 karakter, `page` minimal 1, dan `limit` antara 1 dan 100. Nilai default: `q` kosong, `page` 1, `limit` 10.

## 4. Perintah Menjalankan

```bash
npm --prefix lampiran-kode-lengkap/web run dev
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
```

## 5. Hasil Aktual

| Request | Hasil |
|---|---|
| `GET /jadwal?page=1&limit=5` | `total=6`, `page=1`, `limit=5`, 5 data |
| `GET /jadwal?page=2&limit=5` | 1 data (`Dasar HTTP dan Routing`) |
| `GET /jadwal?q=Svelte` | `total=1`, `Integrasi Web Svelte` |
| `GET /jadwal?q=tidakada` | `total=0`, 0 data |
| `GET /jadwal?page=0` | 400 validasi |

Urutan data memakai `orderBy: { id: 'desc' }`, jadi halaman 1 berisi jadwal terbaru. `meta.total` dipakai untuk menghitung jumlah halaman dan mengaktifkan tombol Berikutnya.

Pemeriksaan web:

```text
svelte-check found 0 errors and 0 warnings
vite build: 110 modules transformed, built in 2.16s
```

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `limit=5`, halaman 1 | 5 data dan tombol Berikutnya aktif | 5 data, `total=6` | `bukti/pagination.log` |
| Berhasil | Halaman 2 dengan `limit=5` | 1 data sisa | 1 data | `bukti/pagination.log` |
| Berhasil | Pencarian `Svelte` | 1 hasil | 1 hasil | `bukti/pagination.log` |
| Gagal | Pencarian tanpa kecocokan | Daftar kosong dengan pesan | `total=0` dari API; tampilan kosong belum diuji manual | `bukti/pagination.log` |
| Gagal | `page=0` | 400 | 400 | `bukti/pagination.log` |
| Berhasil | Layout lebar 360 px | Tetap terbaca | Belum diuji visual | belum ada |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input pencarian dan halaman berasal dari state `q` dan `page` di `web/src/App.svelte`, dikirim sebagai query string oleh `web/src/lib/api.ts`. Pemeriksaan ada di `querySchema` pada `backend/src/app.js` sebelum query Prisma dijalankan.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Fungsi pemuat daftar mengubah state `daftar`, `total`, `busy`, dan `pesan`. Saat pencarian berubah, `page` dikembalikan ke 1 lalu daftar dimuat ulang. Tampilan diperbarui setelah promise selesai: spinner saat `busy`, daftar saat berhasil, pesan saat `ApiError`.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Endpoint ini hanya membaca data, jadi kegagalan tidak mengubah database. Jika backend mati, client menampilkan pesan dan daftar lama tetap ada atau dikosongkan sesuai implementasi. Tidak ada risiko data setengah tersimpan pada pencarian dan pagination.

## 8. Kendala

Pemeriksaan visual (tombol Berikutnya, keadaan kosong, layout 360 px) belum dilakukan di browser. Yang sudah terbukti adalah perilaku query API dan hasil build/type check.

## 9. Bukti

- `bukti/pagination.log`: hasil empat query dan satu validasi.
- `bukti/check.log`, `bukti/build.log`: hasil `svelte-check` dan `vite build`.
