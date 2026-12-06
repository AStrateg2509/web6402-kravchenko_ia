const tableBody = document.querySelector('.schedule tbody');
const statusMessage = document.getElementById('schedule-status');
const columns = ['date', 'weekday', 'time', 'game', 'announcement'];
const refreshDelay = 30_000;

function renderMeetings(meetings) {
  if (!Array.isArray(meetings)) throw new Error('Ожидался список встреч.');
  const rows = document.createDocumentFragment();
  for (const meeting of meetings) {
    const row = document.createElement('tr');
    for (const key of columns) {
      if (typeof meeting?.[key] !== 'string') throw new Error('Некорректные данные встречи.');
      const cell = row.insertCell();
      cell.textContent = meeting[key];
    }
    rows.append(row);
  }
  tableBody.replaceChildren(rows);
}

async function refreshSchedule() {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/meetings', { cache: 'no-store' });
    if (!response.ok) throw new Error('Ошибка HTTP ' + response.status);
    const { meetings } = await response.json();
    renderMeetings(meetings);
    statusMessage.textContent = meetings.length ? '' : 'Пока нет встреч.';
  } catch {
    statusMessage.textContent = 'Не удалось обновить расписание. Повторим через 30 секунд.';
  } finally {
    setTimeout(refreshSchedule, refreshDelay);
  }
}

refreshSchedule();
