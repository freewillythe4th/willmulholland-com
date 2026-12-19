import { renderBars } from './quiz-bars.js';
import { archetypes } from '../lib/quiz-core.js';

const byId = id => document.getElementById(id);
const key = 'ig.quiz.dashboard';
const date = new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Australia/Sydney' });

function render(data) {
  for (const key of ['today', 'last7Days', 'total']) byId(key).textContent = data[key].toLocaleString('en-AU');
  for (const key of ['jobAreas', 'seniority', 'topArchetypeSplit', 'averageMix']) {
    const rows = data[key].sort((a, b) => b.pct - a.pct);
    renderBars(byId(key), rows.map((row, i) => ({ ...row, color: archetypes[Math.min(i, 3)].color })));
  }
  byId('mixNote').textContent = `${data.mixCount} complete cards`;
  byId('roleNote').textContent = `${data.answeredRoleCount} of ${data.total} answered. Percentages use those who answered.`;
  byId('latest').replaceChildren();
  for (const row of data.latest) {
    const tr = document.createElement('tr');
    for (const value of [row.name, row.archetype, row.percentages?.join(' / '), row.role,
      row.taken_at && date.format(new Date(row.taken_at))]) {
      const td = document.createElement('td');
      td.textContent = value || 'No data';
      tr.append(td);
    }
    byId('latest').append(tr);
  }
  byId('status').textContent = `Updated ${date.format(new Date(data.fetchedAt))} Sydney · ${data.pagesFetched} pages · One result per subscriber`;
  if (data.includeTags === false) byId('status').textContent += '. Tags unavailable. People with only a quiz tag may be missing.';
}

function lock() {
  sessionStorage.removeItem(key);
  byId('token').value = '';
  byId('report').hidden = byId('tools').hidden = true;
  byId('latest').replaceChildren();
  byId('unlock').hidden = false;
  byId('status').textContent = '';
  byId('token').focus();
}

async function load(token) {
  byId('status').textContent = 'Loading all subscription pages…';
  byId('refresh').disabled = byId('lock').disabled = byId('unlock').querySelector('button').disabled = true;
  try {
    const response = await fetch('/api/quiz-stats', {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', redirect: 'error',
    });
    if (!response.ok) {
      lock();
      byId('status').textContent = response.status === 401 ? 'Check the dashboard token.' : 'Dashboard unavailable. Try again later.';
      return;
    }
    render(await response.json());
    sessionStorage.setItem(key, token);
    byId('token').value = '';
    byId('unlock').hidden = true;
    byId('report').hidden = byId('tools').hidden = false;
  } catch {
    lock();
    byId('status').textContent = 'Couldn’t load the dashboard. Please try again.';
  } finally {
    byId('refresh').disabled = byId('lock').disabled = byId('unlock').querySelector('button').disabled = false;
  }
}

byId('unlock').onsubmit = event => {
  event.preventDefault();
  load(byId('token').value.trim());
};
byId('lock').onclick = lock;
byId('refresh').onclick = () => load(sessionStorage.getItem(key));
if (sessionStorage.getItem(key)) load(sessionStorage.getItem(key));
