import { createHash, timingSafeEqual } from 'node:crypto';
import { subscriptions, fieldsOf } from './_quiz-beehiiv.js';
import { archetypes, classifyRole, ids } from '../lib/quiz-core.js';

const digest = text => createHash('sha256').update(text).digest();
const sydney = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Australia/Sydney' });
const day = date => Date.parse(sydney.format(date)) / 86400000;
const round = n => Math.round(n * 10) / 10;

function taker(sub) {
  const fields = fieldsOf(sub);
  if (!fields.quiz_archetype && !sub.tags?.some(tag => (tag.name || tag) === 'quiz')) return null;
  const text = value => typeof value === 'string' ? value.trim() : '';
  const percentages = ids.map(id => {
    const value = fields[`quiz_${id}_pct`];
    return typeof value === 'number' || /^\d{1,3}$/.test(text(value)) ? Number(value) : NaN;
  });
  const complete = percentages.every(n => Number.isInteger(n) && n >= 0 && n <= 100) &&
    percentages.reduce((sum, n) => sum + n, 0) === 100;
  const taken = Date.parse(fields.quiz_taken_at);
  return {
    name: text(fields['First Name']).slice(0, 60),
    role: (text(fields.quiz_role) || text(fields.ig_role)).slice(0, 200),
    archetype: archetypes.find(a => a.name === fields.quiz_archetype)?.name || 'Unknown',
    percentages: complete ? percentages : null,
    taken_at: Number.isFinite(taken) ? new Date(taken).toISOString() : null,
  };
}

async function loadTakers() {
  const rows = [];
  const seen = new Set();
  let includeTags = true;
  let cursor;
  let page = 1;
  for (let pagesFetched = 1; pagesFetched <= 200; pagesFetched++) {
    const position = cursor ? `&cursor=${encodeURIComponent(cursor)}` : page ? `&page=${page}` : '';
    const query = `?limit=100&expand[]=custom_fields${position}`;
    let response = await subscriptions(query + (includeTags ? '&expand[]=tags' : ''));
    // Some versions list tags on Subscription but reject the expand parameter.
    // Surface that limitation rather than silently treating the counts as complete.
    if (pagesFetched === 1 && [400, 422].includes(response.status)) {
      includeTags = false;
      response = await subscriptions(query);
    }
    if (!response.ok) throw new Error();
    const result = await response.json();
    const { data, pagination = result } = result;
    if (!Array.isArray(data) || data.length > 100) throw new Error();
    // Offset pagination is limited to 100 pages. Restart in cursor mode for larger lists.
    if (page === 1 && !cursor && pagination.total_pages > 100 && !pagination.next_cursor) {
      page = 0;
      continue;
    }
    for (const sub of data) {
      if (sub.id && seen.has(sub.id)) continue;
      if (sub.id) seen.add(sub.id);
      const row = taker(sub);
      if (row) rows.push(row);
    }
    if (pagination.has_more === false) return { rows, pagesFetched, includeTags };
    if (pagination.next_cursor) {
      cursor = pagination.next_cursor;
    } else if (pagination.has_more || (cursor && data.length === 100)) {
      throw new Error();
    } else if (pagination.total_pages != null ? page >= pagination.total_pages : data.length < 100) {
      return { rows, pagesFetched, includeTags };
    } else {
      if (!page) throw new Error();
      page++;
    }
  }
  throw new Error('Page limit reached');
}

function breakdown(rows, key, labels = []) {
  const counts = new Map(labels.map(label => [label, 0]));
  for (const row of rows) counts.set(row[key], (counts.get(row[key]) || 0) + 1);
  return Array.from(counts, ([name, count]) => ({ name, count, pct: round(count * 100 / (rows.length || 1)) }))
    .sort((a, b) => b.count - a.count);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.QUIZ_DASHBOARD_TOKEN?.trim();
  if (!token) return res.status(503).json({ error: 'Dashboard unavailable.' });
  const auth = req.headers?.authorization;
  if (typeof auth !== 'string' || !timingSafeEqual(digest(auth), digest(`Bearer ${token}`))) {
    return res.status(401).json({ error: 'Invalid dashboard token.' });
  }
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.BEEHIIV_API_KEY) return res.status(503).json({ error: 'Dashboard unavailable.' });
  try {
    const { rows, pagesFetched, includeTags } = await loadTakers();
    const now = new Date();
    const today = day(now);
    const dates = rows.filter(row => row.taken_at && Date.parse(row.taken_at) <= now.getTime())
      .map(row => day(new Date(row.taken_at)));
    const roles = rows.filter(row => row.role).map(row => classifyRole(row.role));
    const mixes = rows.filter(row => row.percentages);
    return res.status(200).json({
      total: rows.length,
      today: dates.filter(date => date === today).length,
      last7Days: dates.filter(date => date >= today - 6).length,
      topArchetypeSplit: breakdown(rows, 'archetype', archetypes.map(a => a.name)),
      averageMix: archetypes.map(({ name }, i) => ({
        name, pct: round(mixes.reduce((sum, row) => sum + row.percentages[i], 0) / (mixes.length || 1)),
      })),
      mixCount: mixes.length,
      jobAreas: breakdown(roles, 'jobArea'),
      seniority: breakdown(roles, 'seniority'),
      answeredRoleCount: roles.length,
      latest: rows.sort((a, b) => (b.taken_at || '').localeCompare(a.taken_at || '')).slice(0, 50),
      pagesFetched, fetchedAt: now.toISOString(), includeTags,
    });
  } catch {
    return res.status(502).json({ error: 'Could not load all subscription pages. Please refresh.' });
  }
}
