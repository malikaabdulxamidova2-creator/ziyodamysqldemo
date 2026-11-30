const form = document.getElementById('noteForm');
const input = document.getElementById('noteInput');
const list = document.getElementById('notesList');
const countBadge = document.getElementById('notesCount');

const defaultNotes = [
  { text: "Omad sizga! Darslarga katta shijoat bilan kirishdik.", time: "30.11.2026, 10:15:42" },
  { text: "Assalomu alaykum, yangi loyiha juda chiroyli chiqibdi!", time: "30.11.2026, 09:40:18" },
  { text: "Kichik qadamlar katta muvaffaqiyatlarga olib keladi.", time: "29.11.2026, 20:32:55" }
];

let notes = JSON.parse(localStorage.getItem('fikrlar_kundaligi_v2')) || defaultNotes;

function renderNotes() {
  list.innerHTML = '';
  countBadge.textContent = `${notes.length} ta fikr`;

  notes.forEach(note => {
    const li = document.createElement('li');
    li.className = 'note-item';

    const textDiv = document.createElement('div');
    textDiv.className = 'note-text';
    textDiv.textContent = note.text;

    const metaDiv = document.createElement('div');
    metaDiv.className = 'note-meta';
    metaDiv.textContent = `🕒 ${note.time}`;

    li.appendChild(textDiv);
    li.appendChild(metaDiv);
    list.appendChild(li);
  });
}

function getFormattedDate() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}, ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  const newNote = { text, time: getFormattedDate() };
  notes.unshift(newNote);
  localStorage.setItem('fikrlar_kundaligi_v2', JSON.stringify(notes));
  input.value = '';
  renderNotes();

  try {
    await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNote)
    });
  } catch (err) {}
});

renderNotes();
