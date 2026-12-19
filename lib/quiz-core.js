import { archetypes, questions } from './quiz-content.js';
export { archetypes, questions, meta } from './quiz-content.js';

export const ids = archetypes.map(a => a.id);
const size = questions.length;
export const quizUrl = 'https://intelligentgrowth.app/quiz';

// Use integer remainders to keep equal fractions equal. Recency resolves
// both the winning type and any spare percentage points in a tie.
export function scoreQuiz(answers) {
  if (!Array.isArray(answers) || answers.length !== size || !Array.from(answers).every(id => ids.includes(id))) {
    throw new TypeError('Choose one answer for each question.');
  }
  const counts = ids.map(id => answers.filter(value => value === id).length);
  const recent = (i, j) => answers.lastIndexOf(ids[j]) - answers.lastIndexOf(ids[i]);
  const order = ids.map((_, i) => i);
  const top = ids[order.sort((i, j) => counts[j] - counts[i] || recent(i, j))[0]];
  const percentages = counts.map(n => Math.floor(n * 100 / size));
  const remainder = i => counts[i] * 100 % size;
  const spare = 100 - percentages.reduce((sum, n) => sum + n, 0);
  order.sort((i, j) => remainder(j) - remainder(i) || recent(i, j));
  for (const i of order.slice(0, spare)) percentages[i]++;
  return { top, percentages };
}

export function cleanField(value) {
  return value.replace(/[\p{Cc}\p{Cf}<>]/gu, ' ').replace(/\s+/g, ' ').replace(/^[=+\-@ ]+/, '').trim();
}

function validCard({ n, t, p }) {
  if (typeof n !== 'string' || !n || n.length > 60 || cleanField(n) !== n || !ids.includes(t) ||
      !Array.isArray(p) || p.length !== ids.length || !p.every(Number.isInteger) ||
      p.some(v => v < 0 || v > 100) || p.reduce((a, b) => a + b, 0) !== 100 ||
      p[ids.indexOf(t)] !== Math.max(...p)) return false;
  // A plausible-looking split still has to be achievable in 12 answers.
  const counts = p.map(v => Math.round(v * size / 100));
  const errors = p.map((v, i) => v * size - counts[i] * 100);
  return counts.reduce((a, b) => a + b, 0) === size && Math.max(...errors) - Math.min(...errors) <= size;
}

// Share links are public, unsigned display data. The API only scores answers.
export function encodeCard({ n, t, p }) {
  if (!validCard({ n, t, p })) throw new TypeError('Invalid report card');
  const bytes = new TextEncoder().encode(JSON.stringify({ n, t, p }));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function decodeCard(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{1,512}$/.test(token)) return null;
  try {
    const binary = atob(token.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const card = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    return encodeCard(card) === token ? card : null;
  } catch {
    return null;
  }
}

export function mixRows(percentages, top) {
  const colours = archetypes.map(a => a.color);
  return archetypes.map(({ id, name }, i) => ({ id, name, pct: percentages[i] }))
    .sort((a, b) => Number(b.id === top) - Number(a.id === top) || b.pct - a.pct)
    .map((row, i) => ({ ...row, color: colours[i] }));
}

const areas = [
  ['Founder & Exec', /\b(founder|cofounder|owner|solo|chief|ceo|cmo|coo|cto|cfo|cro|c-suite|president)\b/i],
  ['Agency & Consulting', /\b(agenc(y|ies)|consult\w*|freelanc\w*|advisor)\b/i],
  ['Product Marketing', /\b(pmm\w*|product market\w*|product led|gtm|go.to.market)\b/i],
  ['Growth & Demand', /\b(growth|demand|performance|acquisition|paid|lifecycle|crm|retention|conversion|seo|sem)\b/i],
  ['Content & Brand', /\b(brand\w*|content|social|editor\w*|writ\w*|copy\w*|comms|communications|creative|pr)\b/i],
  ['Operations & AI', /\b(ops|operations|revops|mops|ai|automation|martech|analytics|data)\b/i],
  ['General Marketing', /\b(market(er|ing)|digital)\b/i],
];
const levels = [
  ['Founder & Solo', /\b(founder|cofounder|owner|solo|freelanc\w*)\b/i],
  ['C-Suite & VP', /\b(chief|c[a-z]o|c-suite|[es]?vp|president)\b/i],
  ['Head & Director', /\b(head|director)\b/i],
  ['Manager & Lead', /\b(manager|mgr|lead|team leader)\b/i],
  ['IC & Specialist', /\b(pmm|specialist|coordinator|analyst|marketer|strategist|associate|executive|consultant|writer|copywriter|editor|ic|designer)\b/i],
];

export function classifyRole(quizRole, igRole) {
  const title = quizRole?.trim() || igRole?.trim() || '';
  const match = rules => rules.find(([, pattern]) => pattern.test(title))?.[0] || 'Other';
  return { jobArea: match(areas), seniority: match(levels) };
}
