# Laporan Praktikum Pertemuan 13
## Pendaftaran & State Mobile

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menampilkan daftar asynchronous, mendaftar kelas, membatalkan pendaftaran, dan memperbarui tampilan setelah mutasi.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Flutter | 3.47.6 stable |
| Dart | 3.13.5 |
| Paket `http` | ^1.2.2 |
| Backend | `http://localhost:3000/api/v1` |

## 3. File yang Dipelajari

1. `mobile/lib/main.dart`: `PraktikumPage` dengan `FutureBuilder`, tombol Daftar dan Batal, serta `setState` setelah mutasi.
2. `mobile/lib/api.dart`: `daftar(int jadwalId)` memanggil `POST /jadwal/:id/peserta`, `batal(int jadwalId)` memanggil `DELETE /jadwal/:id/peserta/me`.

Alur: daftar dimuat lewat future, setiap kartu menampilkan kapasitas dan jumlah peserta. Tombol Daftar memanggil API lalu memuat ulang daftar dan data pendaftaran milik pengguna. Tombol Batal melakukan hal yang sama setelah delete.

## 4. Perintah Menjalankan

```bash
cd lampiran-kode-lengkap/mobile
flutter analyze
flutter test
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

## 5. Hasil Aktual

| Pemeriksaan | Hasil |
|---|---|
| `flutter analyze` | `No issues found! (ran in 16.7s)` |
| `flutter test` | 3 test lulus, termasuk respons 204 untuk pembatalan |
| `POST /jadwal/:id/peserta` (API nyata) | 201 pada pendaftaran pertama, 409 pada pendaftaran kedua |
| `DELETE /jadwal/:id/peserta/me` (API nyata) | 204, data hilang dari `/peserta/me` |
| `GET /jadwal` (API nyata) | 6 jadwal untuk daftar |

Nomor 201/409/204 diambil dari demo HTTP yang memakai endpoint yang sama dengan tombol Daftar dan Batal.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Buka halaman, daftar dimuat | Daftar dari backend tampil | FutureBuilder memuat `GET /jadwal`; data API 6 jadwal tersedia | `bukti/pagination.log` |
| Berhasil | Tekan Daftar pada kelas kosong | 201 dan daftar diperbarui | API 201, lalu daftar dimuat ulang | `bukti/demo.log` |
| Berhasil | Tekan Batal | 204 dan pendaftaran hilang | API 204, data hilang dari `/peserta/me` | `bukti/demo.log` |
| Gagal | Daftar dua kali | 409 `Sudah terdaftar` | 409 | `bukti/p2028.log` |
| Gagal | Daftar kelas penuh | Tombol nonaktif dan API menolak | Tombol nonaktif belum diuji visual; API menolak 409 `Kelas penuh` (unit test) | `bukti/test-nodb.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

`jadwalId` berasal dari kartu jadwal yang dipilih pengguna di `mobile/lib/main.dart`, dikirim oleh `Api.daftar` di `mobile/lib/api.dart`. `userId` tidak dikirim client; server memakai `req.user.id` dari token. Aturan kapasitas diperiksa `daftarPeserta` di `backend/src/jadwal-service.js`.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`Api.daftar` dan `Api.batal` mengubah data di server. Setelah respons sukses, `setState` memicu pemuatan ulang daftar dan pendaftaran sehingga tampilan berubah. Pesan error ditampilkan bila `ApiException` terjadi, misalnya 409 saat kelas penuh.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Pada pendaftaran, semua pemeriksaan dan insert berada dalam satu transaksi. Jika ditolak karena penuh atau duplikat, tidak ada baris baru. Jika insert berhasil tetapi respons gagal diterima, baris sudah tersimpan; pengguna perlu memuat ulang daftar agar tidak mendaftar dua kali. Inilah sebabnya tombol Daftar dinonaktifkan selama proses berjalan.

## 8. Kendala

Interaksi tombol di browser belum diuji manual. Bukti yang tersedia adalah analyze bersih, test kontrak API, dan status endpoint nyata 201/409/204. Perilaku tombol nonaktif saat kelas penuh baru diperiksa dari kode dan aturan API, belum lewat klik.

## 9. Bukti

- `bukti/analyze.log`: `No issues found!`.
- `bukti/flutter-test.log`: test termasuk 204.
- `bukti/demo.log`: 201, 409, 204 pada endpoint pendaftaran.
