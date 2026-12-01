# Laporan Praktikum Pertemuan 12
## Login & HTTP Flutter

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Mengirim login dari Flutter, menyimpan token dalam memori, dan meneruskan token pada request terlindungi.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Flutter | 3.47.6 stable |
| Dart | 3.13.5 |
| Paket `http` | ^1.2.2 |
| Backend | `http://localhost:3000/api/v1` |

## 3. File yang Dipelajari

1. `mobile/lib/api.dart`: kelas `Api`, `ApiException`, dan metode `login`, `saya`, `daftarJadwal`, `daftar`, `batal`.
2. `mobile/test/api_test.dart`: pengujian memakai `MockClient`.

Perilaku penting pada `Api`:

- Login mengirim body JSON `{nim, password}` dan menyimpan `token` di field memori.
- Setiap request terlindungi menambahkan header `Authorization: Bearer <token>`.
- Respons 401 menghapus token dan meneruskan pesan server.
- Respons 204 tidak diparse sebagai JSON.

## 4. Perintah Menjalankan

```bash
cd lampiran-kode-lengkap/mobile
flutter pub get
flutter test
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

## 5. Hasil Aktual

```text
00:00 +0: login mengirim JSON dan request berikutnya membawa token
00:00 +1: 401 membersihkan token dan meneruskan pesan
00:00 +2: 204 tidak diparse sebagai JSON
00:00 +3: All tests passed!
```

`flutter analyze` juga bersih: `No issues found!`.

Test pertama memeriksa tiga hal sekaligus: body login berisi `nim` dan `password`, request berikutnya membawa header Bearer, dan respons login diubah menjadi `User`. Test kedua memastikan token dibersihkan setelah 401. Test ketiga memastikan 204 tidak memicu error parsing JSON.

Pengujian ke API nyata memakai akun seed: login `2026002` / `mhs123` berhasil (200, nama `Citra Contoh`), sedangkan password salah menghasilkan 401.

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Login `2026002` / `mhs123` | Token tersimpan, nama tampil | Test lulus; API nyata 200 | `bukti/flutter-test.log`, `bukti/login.log` |
| Berhasil | Request terlindungi sesudah login | Header Bearer dikirim | Diperiksa di test | `bukti/flutter-test.log` |
| Gagal | Password salah | 401 dan pesan API | Test lulus; API nyata 401 | `bukti/flutter-test.log`, `bukti/login.log` |
| Gagal | Token kedaluwarsa / ditolak | Token dibersihkan | Diperiksa di test 401 | `bukti/flutter-test.log` |
| Berhasil | Respons 204 saat batal daftar | Tidak diparse sebagai JSON | Test lulus | `bukti/flutter-test.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

`nim` dan `password` berasal dari `TextEditingController` di `mobile/lib/main.dart`, lalu dikirim oleh `Api.login` pada `mobile/lib/api.dart`. Server memeriksa ulang lewat `akunSchema` di `backend/src/app.js`; client tidak dianggap sumber kebenaran.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

`Api.login` mengubah state `token` dan `user` setelah respons 200. `Api.saya` dan `Api.daftarJadwal` memakai token tersebut. UI diperbarui lewat `setState` setelah future selesai, dan pesan error ditampilkan bila `ApiException` tertangkap.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Jika login gagal, server tidak mengubah data dan client tidak menyimpan token. Jika login berhasil tetapi request berikutnya gagal karena token kedaluwarsa, client menghapus token dan meminta login ulang. Untuk mutasi, kegagalan sebelum server memproses tidak mengubah data; kegagalan setelah server memproses tetapi sebelum respons diterima dapat meninggalkan data yang sudah berubah, sehingga daftar perlu dimuat ulang.

## 8. Kendala

Menjalankan aplikasi di Chrome belum dibuktikan lewat interaksi manual. Yang sudah terbukti adalah analyze bersih, tiga test kontrak API lulus, dan build web berhasil pada Pertemuan 11.

## 9. Bukti

- `bukti/flutter-test.log`: tiga test lulus.
- `bukti/analyze.log`: `No issues found!`.
- `bukti/login.log`: login nyata ke API.
