const form = document.getElementById('thoughtForm');
const input = document.getElementById('thoughtInput');
const submitBtn = document.getElementById('submitBtn');
const list = document.getElementById('thoughtsList');
const countBadge = document.getElementById('thoughtCount');
const statusMsg = document.getElementById('statusMessage');

function formatDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function loadThoughts() {
  try {
    const response = await fetch('/api/thoughts');
    if (!response.ok) throw new Error('Server xatoligi');
    const data = await response.json();

    list.innerHTML = '';
    countBadge.textContent = `${data.length} ta fikr`;

    if (data.length === 0) {
      statusMsg.style.display = 'block';
      statusMsg.textContent = "Hozircha fikrlar yo'q. Birinchi bo'lib yozing!";
      return;
    }

    statusMsg.style.display = 'none';
    data.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'thought-item';
      li.innerHTML = `
        <div class="thought-text">${escapeHtml(item.content)}</div>
        <div class="thought-date">🕒 ${formatDate(item.created_at)}</div>
      `;
      list.appendChild(li);
    });
  } catch (error) {
    statusMsg.style.display = 'block';
    statusMsg.textContent = "Ma'lumotlarni yuklashda xatolik yuz berdi.";
    console.error(error);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const content = input.value.trim();
  if (!content) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Saqlanmoqda...';

  try {
    const response = await fetch('/api/thoughts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });

    if (!response.ok) throw new Error('Saqlashda xatolik');

    input.value = '';
    await loadThoughts();
  } catch (error) {
    alert("Fikrni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.");
    console.error(error);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Saqlash';
  }
});

loadThoughts();
