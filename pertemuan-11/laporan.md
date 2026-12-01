# Laporan Praktikum Pertemuan 11
## Fondasi Flutter & Model Data

**Nama:** Abduhu Rafik
**NIM:** 2024520045
**Mata Kuliah:** Pemrograman Berbasis Platform

---

## 1. Tujuan Praktikum

Menyiapkan proyek Flutter yang dapat dijalankan dan memetakan respons JSON menjadi model Dart.

## 2. Lingkungan

| Komponen | Versi |
|---|---|
| Flutter | 3.47.6 stable |
| Dart | 3.13.5 |
| DevTools | 2.60.0 |
| Backend | `http://localhost:3000/api/v1` |

## 3. File yang Dipelajari

1. `mobile/pubspec.yaml`: nama `praktikum_mobile`, dependensi `http ^1.2.2`.
2. `mobile/lib/api.dart`: kelas `Api`, `ApiException`, `Jadwal`, `Pendaftaran`, `User`.
3. `mobile/test/api_test.dart`: pengujian kontrak API memakai client palsu.

Model `Jadwal` membaca `id`, `judul`, `kapasitas`, dan `_count.peserta` menjadi field `jumlah`:

```dart
factory Jadwal.fromJson(Map<String, dynamic> json) => Jadwal(
  json['id'] as int,
  json['judul'] as String,
  json['kapasitas'] as int,
  (json['_count']?['peserta'] as int?) ?? 0,
);
```

## 4. Perintah Menjalankan

```bash
cd lampiran-kode-lengkap/mobile
flutter pub get
flutter analyze
flutter test
```

Scaffolding platform dibuat terpisah agar `lib/` tidak tertimpa:

```bash
flutter create --platforms=android,web --project-name praktikum_mobile <folder-sementara>
# lalu salin android/ dan web/ ke folder mobile
```

## 5. Hasil Aktual

| Langkah | Hasil |
|---|---|
| `flutter pub get` | `Changed 28 dependencies!`, exit 0 |
| `flutter analyze` | `No issues found! (ran in 16.7s)` |
| `flutter test` | 3 test lulus |
| Scaffolding `flutter create` | `web/` dan `android/` dibuat lalu disalin ke `mobile/` |
| `flutter build web` | `Built build\web` (91.1 s) |

Keluaran test:

```text
00:00 +0: login mengirim JSON dan request berikutnya membawa token
00:00 +1: 401 membersihkan token dan meneruskan pesan
00:00 +2: 204 tidak diparse sebagai JSON
00:00 +3: All tests passed!
```

## 6. Tabel Kasus

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | `flutter pub get` | Dependency terpasang | 28 dependency berubah, exit 0 | `bukti/pubget.log` |
| Berhasil | `flutter analyze` | Tidak ada issue | `No issues found!` | `bukti/analyze.log` |
| Berhasil | `flutter test` | Semua test lulus | 3 test lulus | `bukti/flutter-test.log` |
| Berhasil | `flutter build web` | `build/web` terbentuk | `Built build\web` | `bukti/build-web.log` |
| Gagal | `flutter run -d chrome` tanpa scaffolding | Gagal karena `web/` tidak ada | Scaffolding sudah dibuat sehingga prasyarat terpenuhi | `bukti/create.log` |

## 7. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Data berasal dari respons JSON `GET /jadwal`. Pemetaan dan pemeriksaan tipe ada di factory `Jadwal.fromJson` pada `mobile/lib/api.dart`. Jika field wajib tidak ada atau tipenya salah, Dart melempar error cast sehingga kegagalan terlihat saat pengembangan.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Pada tahap ini `Api` hanya membaca data. State UI diubah ketika `FutureBuilder` menerima hasil future dari `api.daftarJadwal()`. Tampilan loading tampil selama future belum selesai, lalu daftar atau pesan error ditampilkan.

### 3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?

Karena fitur ini hanya membaca, kegagalan tidak mengubah data. Jika `GET /jadwal` gagal, `ApiException` dilempar dan UI menampilkan pesan. Data di database tetap seperti sebelumnya.

## 8. Kendala

Menjalankan aplikasi di Chrome membutuhkan scaffolding `web/` yang tidak disertakan pada paket awal. Scaffolding sudah dibuat dengan `flutter create` dan disalin ke folder `mobile`, lalu build web berhasil.

## 9. Bukti

- `bukti/pubget.log`: hasil `flutter pub get`.
- `bukti/analyze.log`: `No issues found!`.
- `bukti/flutter-test.log`: tiga test lulus.
- `bukti/create.log`: hasil `flutter create` scaffolding.
- `bukti/build-web.log`: hasil build Flutter web.
