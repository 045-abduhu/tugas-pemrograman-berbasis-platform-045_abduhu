# Laporan Praktikum Pertemuan 9
## Form, Login & CRUD Web

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menghubungkan form login, pemeriksaan profil, dan CRUD admin pada web Svelte ke API yang sama dengan client mobile.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Node.js | 24.21.0 |
| Svelte | 5.x |
| Vite | 6.4.6 |
| Backend | `http://localhost:3000/api/v1` |
| MySQL | 8.4, port host 3307 |

## 3. File yang Dipelajari

1. `web/src/App.svelte`: state `user`, `token`, `nim`, `password`, `daftar`, `milikSaya`, `pesan`, `busy`, `judul`, `kapasitas`, `editId`.
2. `web/src/lib/api.ts`: fungsi `api`, kelas `ApiError`, tipe `User`, `Jadwal`, `DaftarJadwal`, `Pendaftaran`.

Alur utama: `nim` dan `password` dikirim ke `POST /auth/login`, token disimpan di variabel memori, lalu dipakai sebagai header `Authorization` pada request berikutnya. Token tidak disimpan di `localStorage` sehingga refresh menghapus sesi.

## 4. Perintah Menjalankan

```bash
npm --prefix lampiran-kode-lengkap/web run dev
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
```

## 5. Hasil Aktual

| Pemeriksaan | Hasil |
|---|---|
| `npm run check` | `0 errors and 0 warnings` |
| `npm run build` | sukses, 3 berkas di `web/dist` |
| Login admin `2026001` / `admin123` | 200, `role=ADMIN` |
| Login mahasiswa `2026002` / `mhs123` | 200, `role=MAHASISWA`, nama `Citra Contoh` |
| Login password salah | 401 `NIM atau password salah` |
| `GET /auth/me` tanpa token | 401 `Silakan login` |
| `GET /auth/me` dengan token | 200, data user |

Status login dan profil diuji langsung ke API yang dipakai form. Pemeriksaan tombol per role (admin melihat tambah/ubah/hapus, mahasiswa melihat tombol daftar) belum diuji dengan klik di browser.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Login `2026001` / `admin123` | 200 dan data admin | 200, `role=ADMIN` | `bukti/login.log` |
| Berhasil | Login `2026002` / `mhs123` | 200 dan data mahasiswa | 200, `role=MAHASISWA` | `bukti/login.log` |
| Berhasil | `GET /auth/me` dengan token | 200 data user | 200 | `bukti/login.log` |
| Gagal | Login `2026002` / `salah123` | 401 dengan pesan | 401 `NIM atau password salah` | `bukti/login.log` |
| Gagal | `GET /auth/me` tanpa token | 401 | 401 `Silakan login` | `bukti/login.log` |
| Berhasil | Refresh halaman | Sesi hilang karena token di memori | Belum diuji manual; token tidak ditulis ke `localStorage` pada source | belum ada |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input login berasal dari dua field form yang terikat ke state `nim` dan `password` di `web/src/App.svelte`. Sebelum dikirim, nilai tersebut dibaca fungsi login pada `web/src/lib/api.ts`; validasi sebenarnya tetap dilakukan server lewat `akunSchema` di `backend/src/app.js`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Fungsi `api()` mengubah state dengan menyimpan token dan `user` setelah login berhasil, lalu memuat `daftar` jadwal dan `milikSaya`. Pesan error ditampilkan saat `ApiError` tertangkap. Setelah mutasi CRUD, daftar dimuat ulang agar tampilan sesuai database.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Pada login, kegagalan sebelum penyimpanan tidak mengubah apa pun karena server hanya membandingkan hash. Pada create jadwal, jika server menolak dengan 400 atau 403, tidak ada baris baru. Jika create berhasil tetapi respons jaringan gagal diterima, jadwal mungkin sudah tersimpan; karena itu daftar dimuat ulang sebelum pengguna mengulang.

## 8. Kendala

Interaksi UI tidak dapat dijalankan otomatis dari terminal. Bukti yang tersedia adalah type check, build, dan pengujian kontrak API yang dipakai form.

## 9. Bukti

- `bukti/check.log`, `bukti/build.log`: hasil `svelte-check` dan `vite build`.
- `bukti/login.log`: login admin, login mahasiswa, login salah, dan `/auth/me`.
