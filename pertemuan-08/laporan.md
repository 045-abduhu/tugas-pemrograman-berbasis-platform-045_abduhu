# Laporan Praktikum Pertemuan 8
## UTS & Fondasi Web Svelte

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Melakukan checkpoint UTS backend lalu menjalankan shell web Svelte yang akan dikembangkan pada Pertemuan 9 dan 10.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Svelte | 5.x (lewat `@sveltejs/vite-plugin-svelte` 5.1.1) |
| Vite | 6.4.6 |
| svelte-check | sesuai `package.json` web |
| Backend | Express di port 3000 |

## 3. File yang Dipelajari

1. `web/package.json`: skrip `dev`, `build`, `preview`, `check`.
2. `web/src/main.ts`: entry point yang memasang komponen ke `#app`.
3. `web/src/App.svelte`: shell aplikasi.
4. `web/src/lib/api.ts`: pembungkus `fetch` dan tipe data.
5. `web/.env.example`: `VITE_API_URL=http://localhost:3000/api/v1`.

## 4. Perintah Menjalankan

```bash
npm --prefix lampiran-kode-lengkap/web install
cp lampiran-kode-lengkap/web/.env.example lampiran-kode-lengkap/web/.env
npm --prefix lampiran-kode-lengkap/web run dev
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
```

Di PowerShell, penyalinan `.env` dilakukan dengan `Copy-Item`.

## 5. Hasil Aktual

| Langkah | Hasil |
|---|---|
| `npm install` | selesai, exit 0, dependency terpasang |
| `.env` | dibuat dari `.env.example`, berisi `VITE_API_URL=http://localhost:3000/api/v1` |
| `npm run check` | `svelte-check found 0 errors and 0 warnings` |
| `npm run build` | `110 modules transformed`, `built in 2.16s`, exit 0 |
| `npm run dev` | server di `http://127.0.0.1:5173`, HTTP 200 |
| Isi halaman | `<title>Jadwal Praktikum</title>`, elemen `<div id="app">` |

Artefak build:

```text
dist/index.html                 0.36 kB  (gzip 0.26 kB)
dist/assets/index-2QERVQSG.css  1.07 kB  (gzip 0.56 kB)
dist/assets/index-DipHK6MK.js  45.39 kB  (gzip 17.33 kB)
```

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `npm run check` | 0 error | 0 error, 0 warning | `bukti/check.log` |
| Berhasil | `npm run build` | `web/dist` berisi aset | 3 berkas, build 2.16 s | `bukti/build.log` |
| Berhasil | `npm run dev` lalu buka `http://127.0.0.1:5173` | Halaman shell tampil | HTTP 200, judul `Jadwal Praktikum` | `bukti/dev.log` |
| Gagal | Backend dimatikan lalu halaman dimuat | Pesan kegagalan, bukan layar kosong | Belum diuji manual di browser | belum ada |
| Berhasil | Enam jadwal seed tampil | 6 baris jadwal | Belum diuji visual; data API tersedia 6 jadwal | `bukti/jadwal-api.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Alamat API berasal dari `import.meta.env.VITE_API_URL` yang dibaca `web/src/lib/api.ts` dari berkas `.env`. Respons server diperiksa di fungsi `api` pada berkas yang sama: status bukan 2xx diubah menjadi `ApiError`, sedangkan 204 ditangani tanpa memanggil `response.json()`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Pada tahap fondasi ini, `mount` dari Svelte memasang komponen ke `#app` di `web/src/main.ts`. Perubahan state terjadi di dalam `App.svelte` saat data dari API diterima. Tampilan diperbarui setelah promise `api()` selesai, dan pesan error ditampilkan bila `ApiError` tertangkap.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Jika backend mati, `fetch` di `web/src/lib/api.ts` menolak dan `App.svelte` menampilkan pesan kegagalan, bukan layar kosong. Jika server sempat memproses permintaan tetapi respons hilang, data mungkin sudah berubah di database; client harus memuat ulang daftar untuk memastikan keadaan sebenarnya, bukan mengulang mutasi secara otomatis.

## 8. Kendala

Pemeriksaan visual di browser (enam jadwal tampil, daftar kosong saat pencarian tidak cocok, pesan saat API mati) tidak dapat dilakukan otomatis dari terminal. Yang sudah dibuktikan adalah build, type check, server dev, dan ketersediaan enam jadwal pada API.

## 9. Bukti

- `bukti/check.log`: keluaran `svelte-check`.
- `bukti/build.log`: keluaran `vite build` beserta ukuran aset.
- `bukti/dev.log`: respons HTTP 200 dan HTML shell.
- `bukti/jadwal-api.log`: `GET /jadwal` mengembalikan 6 jadwal.
