import express from 'express';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

const MAX_TITLE = 120;
const MAX_CONTENT = 5000;

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(express.static(join(__dirname, 'public')));

/* ------------------------------------------------------------------ */
/* Statement SQL (prepared sekali, dipakai ulang)                     */
/* ------------------------------------------------------------------ */

const listStmt = db.prepare(
  'SELECT * FROM notes ORDER BY updated_at DESC, id DESC'
);
const getStmt = db.prepare('SELECT * FROM notes WHERE id = ?');
const insertStmt = db.prepare(
  "INSERT INTO notes (title, content) VALUES (?, ?)"
);
const updateStmt = db.prepare(
  "UPDATE notes SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?"
);
const deleteStmt = db.prepare('DELETE FROM notes WHERE id = ?');

/* ------------------------------------------------------------------ */
/* Helper                                                             */
/* ------------------------------------------------------------------ */

const mapNote = (row) => ({
  id: row.id,
  title: row.title,
  content: row.content,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validate(body = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const errors = [];

  if (!title) errors.push('Judul wajib diisi.');
  if (title.length > MAX_TITLE)
    errors.push(`Judul maksimal ${MAX_TITLE} karakter.`);
  if (content.length > MAX_CONTENT)
    errors.push(`Isi maksimal ${MAX_CONTENT} karakter.`);

  return { title, content, errors };
}

/* ------------------------------------------------------------------ */
/* Routes API                                                         */
/* ------------------------------------------------------------------ */

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// READ — semua catatan
app.get('/api/notes', (_req, res) => {
  const notes = listStmt.all().map(mapNote);
  res.json({ data: notes });
});

// READ — satu catatan
app.get('/api/notes/:id', (req, res) => {
  const id = parseId(req.params.id);
  const row = id ? getStmt.get(id) : undefined;

  if (!row) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }
  res.json({ data: mapNote(row) });
});

// CREATE
app.post('/api/notes', (req, res) => {
  const { title, content, errors } = validate(req.body);
  if (errors.length) {
    return res.status(400).json({ error: errors[0], errors });
  }

  const result = insertStmt.run(title, content);
  const row = getStmt.get(Number(result.lastInsertRowid));

  res
    .status(201)
    .location(`/api/notes/${row.id}`)
    .json({ data: mapNote(row) });
});

// UPDATE
app.put('/api/notes/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id || !getStmt.get(id)) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }

  const { title, content, errors } = validate(req.body);
  if (errors.length) {
    return res.status(400).json({ error: errors[0], errors });
  }

  updateStmt.run(title, content, id);
  res.json({ data: mapNote(getStmt.get(id)) });
});

// DELETE
app.delete('/api/notes/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id || !getStmt.get(id)) {
    return res.status(404).json({ error: 'Catatan tidak ditemukan.' });
  }

  deleteStmt.run(id);
  res.status(204).end();
});

/* ------------------------------------------------------------------ */
/* Fallback & error handling                                          */
/* ------------------------------------------------------------------ */

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Body JSON tidak valid.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

/* ------------------------------------------------------------------ */
/* Start & graceful shutdown                                          */
/* ------------------------------------------------------------------ */

const server = app.listen(PORT, () => {
  console.log(`CRUD Catatan berjalan di http://localhost:${PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
