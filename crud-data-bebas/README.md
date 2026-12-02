# CRUD Catatan

Aplikasi fullstack CRUD (Create, Read, Update, Delete) untuk data catatan.

**Stack:**

- Backend: Node.js + Express 5
- Database: SQLite via `node:sqlite` (bawaan Node.js, tanpa native addon)
- Frontend: HTML + CSS + JavaScript vanilla (dilayani oleh Express, tanpa build step)

## Menjalankan

```bash
npm install
npm start
```

Buka http://localhost:3000

Untuk mode development dengan auto-restart:

```bash
npm run dev
```

Port dapat diubah lewat variabel environment `PORT`:

```bash
PORT=5000 npm start
```

> **Syarat:** Node.js >= 22.5.0 (direkomendasikan 24+).

## Endpoint API

| Method   | Endpoint          | Deskripsi                    |
| -------- | ----------------- | ---------------------------- |
| `GET`    | `/api/notes`      | Ambil semua catatan          |
| `GET`    | `/api/notes/:id`  | Ambil satu catatan           |
| `POST`   | `/api/notes`      | Buat catatan baru            |
| `PUT`    | `/api/notes/:id`  | Perbarui catatan             |
| `DELETE` | `/api/notes/:id`  | Hapus catatan                |
| `GET`    | `/api/health`     | Cek status server            |

### Contoh

```bash
# buat
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title": "Belanja", "content": "Susu, telur, roti"}'

# ambil semua
curl http://localhost:3000/api/notes

# perbarui
curl -X PUT http://localhost:3000/api/notes/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Belanja mingguan", "content": "Susu, telur, roti, buah"}'

# hapus
curl -X DELETE http://localhost:3000/api/notes/1
```

## Struktur Project

```
crud-catatan/
├── server.js        # Express app + REST API
├── db.js            # Koneksi & skema SQLite (node:sqlite)
├── public/
│   ├── index.html   # Halaman UI
│   ├── app.js       # Logika frontend (fetch API)
│   └── style.css    # Styling
├── data/            # File database (di-gitignore)
├── package.json
└── README.md
```

## Catatan

- Database tersimpan di `data/app.db` dan otomatis dibuat saat server pertama kali dijalankan.
- Validasi: judul wajib diisi, maksimal 120 karakter; isi maksimal 5000 karakter.
