async function fetchNotes() {
  const res = await fetch('/api/notes');
  return res.json();
}

function fmtTime(iso) {
  try {
    const d = new Date(iso);
    const opts = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
    return new Intl.DateTimeFormat(undefined, opts).format(d);
  } catch (e) { return iso }
}

function makeNoteElement(note){
  const card = document.createElement('div');
  card.className = 'note-card';

  const left = document.createElement('div');
  left.style.flex = '1';

  const meta = document.createElement('div');
  meta.className = 'note-meta';
  meta.textContent = fmtTime(note.created_at);

  const content = document.createElement('div');
  content.className = 'note-content';
  content.textContent = note.content;

  left.appendChild(meta);
  left.appendChild(content);

  const actions = document.createElement('div');
  actions.className = 'note-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn';
  editBtn.textContent = 'Edit';
  editBtn.onclick = () => openEditModal(note);

  const delBtn = document.createElement('button');
  delBtn.className = 'icon-btn';
  delBtn.textContent = 'Delete';
  delBtn.onclick = async () => {
    if (!confirm('Delete this note?')) return;
    const resp = await fetch(`/api/notes/${note.id}`, { method:'DELETE' });
    if (resp.ok) loadNotes(); else alert('Failed to delete');
  };

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  card.appendChild(left);
  card.appendChild(actions);
  return card;
}

// Edit modal behavior
let currentEditId = null;
function openEditModal(note){
  currentEditId = note.id;
  const modal = document.getElementById('edit-modal');
  document.getElementById('edit-text').value = note.content;
  modal.classList.remove('hidden');
}

function closeEditModal(){
  currentEditId = null;
  document.getElementById('edit-text').value = '';
  document.getElementById('edit-modal').classList.add('hidden');
}

async function loadNotes(){
  const list = document.getElementById('notes-list');
  list.innerHTML = '';
  try{
    const notes = await fetchNotes();
    if (!Array.isArray(notes)) { list.textContent = 'Unable to load notes.'; return }
    notes.forEach(n => list.appendChild(makeNoteElement(n)));
  }catch(e){ list.textContent = 'Error loading notes.' }
}

async function saveNote(){
  const ta = document.getElementById('new-note');
  const content = ta.value.trim();
  if (!content) return alert('Note is empty');
  const resp = await fetch('/api/notes', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({content}) });
  if (resp.ok) {
    ta.value = '';
    loadNotes();
    return;
  }

  let message = 'Failed to save note';
  try {
    const data = await resp.json();
    if (data && data.error) message = data.error;
  } catch (e) {
    const text = await resp.text();
    if (text) message = text;
  }
  alert(message);
}

const saveBtn = document.getElementById('save-btn');
const saveEditBtn = document.getElementById('save-edit');
const cancelEditBtn = document.getElementById('cancel-edit');

if (saveBtn) {
  saveBtn.addEventListener('click', saveNote);
}

if (saveEditBtn) {
  saveEditBtn.addEventListener('click', async ()=>{
    const txt = document.getElementById('edit-text').value.trim();
    if (!txt) return alert('Note is empty');
    const resp = await fetch(`/api/notes/${currentEditId}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({content: txt}) });
    if (resp.ok) { closeEditModal(); loadNotes(); } else { alert('Failed to update'); }
  });
}

if (cancelEditBtn) {
  cancelEditBtn.addEventListener('click', ()=>{ closeEditModal(); });
}

window.loadNotes = loadNotes;
loadNotes();
