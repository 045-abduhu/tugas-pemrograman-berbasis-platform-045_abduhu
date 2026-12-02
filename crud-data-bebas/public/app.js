/* CRUD Catatan - frontend vanilla */
'use strict';

const API = '/api/notes';

const els = {
  form: document.getElementById('note-form'),
  id: document.getElementById('note-id'),
  title: document.getElementById('note-title'),
  content: document.getElementById('note-content'),
  submitBtn: document.getElementById('submit-btn'),
  cancelBtn: document.getElementById('cancel-btn'),
  formTitle: document.getElementById('form-title'),
  formError: document.getElementById('form-error'),
  titleCount: document.getElementById('title-count'),
  contentCount: document.getElementById('content-count'),
  grid: document.getElementById('notes-grid'),
  total: document.getElementById('total-count'),
  search: document.getElementById('search'),
  toast: document.getElementById('toast'),
};

let notes = [];
let editingId = null;
let toastTimer = null;

/* ---------------- utilities ---------------- */

function toast(message, type = 'ok') {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.className = `toast toast-${type}`;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => (els.toast.hidden = true), 3000);
}

function formatDate(iso) {
  const d = new Date(iso + (iso.includes('Z') ? '' : 'Z'));
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

function setEditing(id) {
  editingId = id;
  if (id) {
    const n = notes.find((x) => x.id === id);
    els.formTitle.textContent = 'Edit Catatan';
    els.title.value = n.title;
    els.content.value = n.content;
    els.submitBtn.textContent = 'Perbarui';
    els.cancelBtn.hidden = false;
    els.title.focus();
  } else {
    els.formTitle.textContent = 'Tambah Catatan Baru';
    els.form.reset();
    els.submitBtn.textContent = 'Simpan';
    els.cancelBtn.hidden = true;
  }
  updateCounts();
  hideError();
}

function showError(message) {
  els.formError.textContent = message;
  els.formError.hidden = false;
}

function hideError() {
  els.formError.hidden = true;
}

function updateCounts() {
  els.titleCount.textContent = els.title.value.length;
  els.contentCount.textContent = els.content.value.length;
}

/* ---------------- API calls ---------------- */

async function api(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;
  const body = await res.json();

  if (!res.ok) throw new Error(body.error || 'Terjadi kesalahan.');
  return body.data;
}

async function loadNotes() {
  notes = await api(API);
  render();
}

/* ---------------- render ---------------- */

function render() {
  const q = els.search.value.trim().toLowerCase();
  const visible = q
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      )
    : notes;

  els.total.textContent = notes.length;
  els.grid.replaceChildren();

  if (!visible.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = q
      ? 'Tidak ada catatan yang cocok dengan pencarian.'
      : 'Belum ada catatan. Tambahkan catatan pertama Anda di form atas.';
    els.grid.appendChild(empty);
    return;
  }

  for (const note of visible) els.grid.appendChild(noteCard(note));
}

function noteCard(note) {
  const card = document.createElement('article');
  card.className = 'note';

  const title = document.createElement('h3');
  title.textContent = note.title;

  const content = document.createElement('p');
  content.textContent = note.content || '(tanpa isi)';

  const meta = document.createElement('time');
  meta.dateTime = note.updatedAt;
  meta.textContent = `Diperbarui: ${formatDate(note.updatedAt)}`;

  const actions = document.createElement('div');
  actions.className = 'note-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn-small btn-edit';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => setEditing(note.id));

  const delBtn = document.createElement('button');
  delBtn.className = 'btn btn-small btn-del';
  delBtn.textContent = 'Hapus';
  delBtn.addEventListener('click', () => removeNote(note));

  actions.append(editBtn, delBtn);
  card.append(title, content, meta, actions);
  return card;
}

/* ---------------- actions ---------------- */

async function submitNote(event) {
  event.preventDefault();
  hideError();

  const title = els.title.value.trim();
  if (!title) return showError('Judul wajib diisi.');

  const payload = { title, content: els.content.value.trim() };
  const editing = editingId !== null;

  try {
    els.submitBtn.disabled = true;
    if (editing) {
      await api(`${API}/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await api(API, { method: 'POST', body: JSON.stringify(payload) });
    }
    setEditing(null);
    await loadNotes();
    toast(editing ? 'Catatan diperbarui.' : 'Catatan ditambahkan.');
  } catch (err) {
    showError(err.message);
  } finally {
    els.submitBtn.disabled = false;
  }
}

async function removeNote(note) {
  const yes = confirm(`Hapus catatan "${note.title}"?`);
  if (!yes) return;

  try {
    await api(`${API}/${note.id}`, { method: 'DELETE' });
    if (editingId === note.id) setEditing(null);
    await loadNotes();
    toast('Catatan dihapus.');
  } catch (err) {
    toast(err.message, 'error');
  }
}

/* ---------------- events ---------------- */

els.form.addEventListener('submit', submitNote);
els.cancelBtn.addEventListener('click', () => setEditing(null));
els.title.addEventListener('input', updateCounts);
els.content.addEventListener('input', updateCounts);
els.search.addEventListener('input', render);

/* ---------------- init ---------------- */

loadNotes().catch(() => {
  toast('Gagal memuat catatan. Pastikan server berjalan.', 'error');
});
