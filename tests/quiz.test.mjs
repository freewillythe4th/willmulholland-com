import test from 'node:test';
import assert from 'node:assert/strict';
import submit from '../api/quiz-submit.js';
import stats from '../api/quiz-stats.js';
import { archetypes, classifyRole, decodeCard, encodeCard, ids, meta, mixRows, questions, scoreQuiz } from '../lib/quiz-core.js';

const answers = (...counts) => counts.flatMap((n, i) => Array(n).fill(ids[i]));
const now = '2026-12-18T14:00:00.000Z'; // 1am on 19 December in Sydney.
const fields = obj => Object.entries(obj).map(([name, value]) => ({ name, value }));

test('all 455 possible count distributions round to 100 and reopen with a valid winning type', () => {
  assert.equal(questions.length, 12);
  for (const q of questions) assert.deepEqual(q.options.map(o => o.archetype).sort(), [...ids].sort());
  for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12 - a; b++) for (let c = 0; c <= 12 - a - b; c++) {
    const counts = [a, b, c, 12 - a - b - c];
    const { top, percentages } = scoreQuiz(answers(...counts));
    assert.equal(top, ids[counts.lastIndexOf(Math.max(...counts))]);
    assert.equal(percentages.reduce((sum, n) => sum + n, 0), 100);
    assert.ok(percentages.every((n, i) => Number.isInteger(n) && Math.abs(n - counts[i] * 100 / 12) < 1));
    const card = { n: 'Zoë 李', t: top, p: percentages };
    assert.deepEqual(decodeCard(encodeCard(card)), card);
    const bars = mixRows(percentages, top);
    assert.equal(bars[0].id, top);
    assert.deepEqual(bars.map(b => b.color), ['#0E2252', '#1E40AF', '#5B6680', '#AFC0E6']);
  }
});

test('largest remainders win, with ties awarded to the last tied answer even if another type finishes', () => {
  assert.deepEqual(scoreQuiz(answers(12)), { top: 'architect', percentages: [100, 0, 0, 0] });
  assert.deepEqual(scoreQuiz(answers(5, 4, 2, 1)).percentages, [42, 33, 17, 8]);
  assert.equal(scoreQuiz(answers(5, 5, 2)).top, 'strategist');
  assert.equal(scoreQuiz(answers(6, 6).reverse()).top, 'architect');
  assert.deepEqual(scoreQuiz(answers(3, 3, 3, 3)), { top: 'explorer', percentages: [25, 25, 25, 25] });
  assert.throws(() => scoreQuiz(Array(12)));
});

test('cards are URL-safe and reject malformed, unsafe, impossible or inconsistent values', () => {
  const card = { n: 'Pat', t: 'architect', p: [50, 25, 25, 0] };
  const token = encodeCard(card);
  assert.match(token, /^[\w-]+$/);
  for (const value of ['', null, '?', 'A'.repeat(513), token + '=', token.slice(1)]) assert.equal(decodeCard(value), null);
  for (const patch of [{ t: 'invalid' }, { t: 'strategist' }, { n: '<script>' }, { n: 'a'.repeat(61) },
    { n: '' }, { n: '@cmd' }, { email: 'extra' }, { p: [50, 25, 24, 0] }, { p: [49, 25, 25, 1] },
    { p: [50, 50] }, { p: [50.5, 49.5, 0, 0] }, { p: [101, -1, 0, 0] }]) {
    assert.equal(decodeCard(Buffer.from(JSON.stringify({ ...card, ...patch })).toString('base64url')), null);
  }
});

test('job classification prioritises the title and supports all six category fallbacks', () => {
  assert.deepEqual(classifyRole('Senior PMM', 'Founder'), { jobArea: 'Product Marketing', seniority: 'IC & Specialist' });
  assert.deepEqual(classifyRole('Head of Growth'), { jobArea: 'Growth & Demand', seniority: 'Head & Director' });
  assert.deepEqual(classifyRole('AI Operations Lead'), { jobArea: 'Operations & AI', seniority: 'Manager & Lead' });
  assert.equal(classifyRole('Brand strategist').jobArea, 'Content & Brand');
  assert.deepEqual(meta.roleOptions.map(role => classifyRole('', role).jobArea),
    ['General Marketing', 'General Marketing', 'Founder & Exec', 'Founder & Exec', 'Agency & Consulting', 'Other']);
});

async function request(handler, req) {
  const res = {
    headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(status) { this.code = status; return this; },
    json(body) { this.body = body; },
  };
  await handler(req, res);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  return res;
}

function setup(t, replies = [], challenge = {}) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(now) });
  const env = { BEEHIIV_API_KEY: 'mock', TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret',
    SIGNUPS_PAUSED: '0', QUIZ_DASHBOARD_TOKEN: 'test-private' };
  for (const [key, value] of Object.entries(env)) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old; });
  }
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('/siteverify')) {
      assert.deepEqual(JSON.parse(options.body), { secret: 'secret', response: 'mock-token' });
      return Response.json({ success: true, action: 'quiz_submit', hostname: 'intelligentgrowth.app', challenge_ts: now, ...challenge });
    }
    calls.push({ url: new URL(url), method: options.method, body: options.body && JSON.parse(options.body) });
    const reply = replies.shift();
    if (!reply) throw new Error('Unexpected fetch');
    return typeof reply === 'number' ? Response.json({}, { status: reply }) : Response.json(reply);
  });
  return {
    calls,
    send: patch => request(submit, { method: 'POST', body: {
      email: ' Pat+Quiz@company.net ', firstName: 'Pat', newsletterOptIn: true, turnstileToken: 'mock-token',
      honeypot: '', answers: answers(5, 4, 2, 1), ...patch,
    } }),
    get: (authorization = 'Bearer test-private') => request(stats, { method: 'GET', headers: { authorization } }),
  };
}

test('rejects bad signup details, false scores, non-boolean consent and blocked domains before beehiiv', async t => {
  const { send, calls } = setup(t);
  for (const patch of [{ honeypot: 'bot' }, { turnstileToken: '' }, { firstName: ' ' }, { firstName: 'a'.repeat(61) },
    { answers: answers(11) }, { answers: [...answers(11), 'writer'] }, { newsletterOptIn: 'false' }, { newsletterOptIn: undefined },
    { igRole: 'unknown' }, { quizRole: {} }, { percentages: [42, 33, 17, 9] }, { percentages: [25, 25, 25, 25] },
    { claimedPercentages: { architect: 100 } }, { email: 'a..b@company.net' }]) {
    assert.equal((await send(patch)).code, 400);
  }
  for (const domain of ['mailinator.com', 'guerrillamail.com', 'tempmail.com', '10minutemail.com',
    'yopmail.com', 'sharklasers.com', 'example.com', 'TEST.COM', 'sub.test.com']) {
    assert.equal((await send({ email: `pat@${domain}` })).code, 400);
  }
  const optedOut = await send({ newsletterOptIn: false });
  assert.equal(optedOut.body.emailSkippedReason, 'opted_out');
  assert.equal(calls.length, 0);
});

for (const challenge of [{ action: 'subscribe' }, { hostname: 'invalid.net' }, { success: false }, { challenge_ts: '2020-01-01' }]) {
  test(`Turnstile rejects ${Object.keys(challenge)[0]}`, async t => {
    const { send, calls } = setup(t, [], challenge);
    assert.equal((await send()).code, 403);
    assert.equal(calls.length, 0);
  });
}

test('cooldown returns the current score and link without another write or tag', async t => {
  const { send, calls } = setup(t, [{ data: { id: 'sub_a', custom_fields: fields({ quiz_taken_at: '2026-12-17T14:00:01Z' }) } }]);
  const res = await send();
  assert.equal(res.code, 200);
  assert.equal(res.body.emailSkippedReason, 'rate_limited_24h');
  assert.equal(res.body.results.top, 'architect');
  assert.equal(decodeCard(new URL(res.body.cardUrl).searchParams.get('card')).n, 'Pat');
  assert.deepEqual(calls.map(c => c.method), ['GET']);
});

for (const existing of [false, true]) test(`saves and tags ${existing ? 'existing at exactly 24 hours' : 'new'} subscriber`, async t => {
  const lookup = existing ? { data: { id: 'sub_a', custom_fields: fields({ other: 'keep', quiz_taken_at: '2026-12-17T14:00:00Z' }) } } : 404;
  const { send, calls } = setup(t, [lookup, { data: existing ? {} : { id: 'sub_a' } }, {}]);
  const res = await send({ quizRole: ' = +@<Senior PMM>', igRole: meta.roleOptions[0], utm_source: 'LinkedIn Ads',
    utm_term: 'private@company.net', percentages: [42, 33, 17, 8], reactivate_existing: true, double_opt_override: 'off' });
  assert.equal(res.code, 200);
  assert.deepEqual(calls.map(c => c.method), ['GET', 'POST', 'POST']);
  assert.match(calls[0].url.pathname, /\/subscriptions\/by_email\/pat%2Bquiz%40company.net$/);
  assert.equal(calls[0].url.searchParams.get('expand[]'), 'custom_fields');
  const payload = calls[1].body;
  assert.equal(payload.email, 'pat+quiz@company.net');
  assert.equal(payload.utm_source, 'linkedin_ads');
  assert.equal(payload.utm_term, undefined);
  assert.equal(payload.reactivate_existing, false);
  assert.equal(payload.send_welcome_email, false);
  assert.equal(payload.double_opt_override, 'on');
  assert.deepEqual(Object.fromEntries(payload.custom_fields.map(f => [f.name, f.value])), {
    'Lead Source': 'quiz', 'First Name': 'Pat', ig_role: meta.roleOptions[0], quiz_role: 'Senior PMM',
    quiz_archetype: 'The Architect', quiz_architect_pct: 42, quiz_strategist_pct: 33, quiz_craftsman_pct: 17,
    quiz_explorer_pct: 8, quiz_taken_at: now, quiz_card_url: res.body.cardUrl,
  });
  assert.match(res.body.cardUrl, /^https:\/\/intelligentgrowth\.app\/quiz\?card=[\w-]+$/);
  assert.match(calls[2].url.pathname, /\/subscriptions\/sub_a\/tags$/);
  assert.deepEqual(calls[2].body, { tags: ['quiz'] });
});

test('upstream failures do not silently bypass cooldown, drop fields or claim delivery', async t => {
  const { send, calls } = setup(t, [429, 404, { data: { id: 'sub_b' }, warnings: [{}] }, 404, { data: { id: 'sub_b' } }, 500]);
  for (let i = 0; i < 3; i++) assert.equal((await send()).code, 502);
  assert.equal(calls.length, 6);
  assert.equal(calls[2].body.custom_fields.some(f => ['quiz_role', 'ig_role'].includes(f.name)), false);
});

test('private stats fail closed for absent or incorrect credentials', async t => {
  const { calls, get } = setup(t);
  assert.equal((await request(stats, { method: 'GET' })).code, 401);
  assert.equal((await get('Bearer invalid')).code, 401);
  assert.equal((await get('Basic test-private')).code, 401);
  delete process.env.QUIZ_DASHBOARD_TOKEN;
  assert.equal((await get()).code, 503);
  assert.equal(calls.length, 0);
});

test('235 submissions across 3 pages, including Sydney midnight and seven calendar day boundaries', async t => {
  const rows = Array.from({ length: 235 }, (_, i) => ({
    id: `sub_${i}`, email: 'private@company.net', tags: i % 2 ? ['quiz'] : [],
    custom_fields: fields({
      'First Name': `Pat ${i}`, quiz_archetype: archetypes[i % 4].name,
      quiz_architect_pct: i < 200 ? '42' : 8, quiz_strategist_pct: 33, quiz_craftsman_pct: 17, quiz_explorer_pct: i < 200 ? 8 : 42,
      quiz_role: i < 100 ? 'Senior PMM' : i < 200 ? 'Head of Growth' : '',
      ig_role: i < 230 ? meta.roleOptions[2] : '',
      quiz_taken_at: i < 100 ? '2026-12-12T12:59:59Z' : i < 200 ? '2026-12-12T13:00:00Z' :
        i < 225 ? '2026-12-18T12:59:59Z' : i === 234 ? now : '2026-12-18T13:00:00Z',
    }),
  }));
  const { calls, get } = setup(t, [0, 100, 200].map(i => ({ data: rows.slice(i, i + 100), total_pages: 3 })));
  const { body, code } = await get();
  assert.equal(code, 200);
  assert.deepEqual(calls.map(c => c.url.searchParams.get('page')), ['1', '2', '3']);
  for (const { url } of calls) {
    assert.equal(url.searchParams.get('limit'), '100');
    assert.deepEqual(url.searchParams.getAll('expand[]'), ['custom_fields', 'tags']);
  }
  assert.deepEqual([body.total, body.today, body.last7Days, body.pagesFetched, body.answeredRoleCount], [235, 10, 135, 3, 230]);
  assert.deepEqual(body.topArchetypeSplit.map(x => [x.count, x.pct]), [[59, 25.1], [59, 25.1], [59, 25.1], [58, 24.7]]);
  assert.deepEqual(body.averageMix.map(x => x.pct), [36.9, 33, 17, 13.1]);
  assert.deepEqual(body.jobAreas.map(x => [x.name, x.count]), [['Product Marketing', 100], ['Growth & Demand', 100], ['Founder & Exec', 30]]);
  assert.deepEqual(body.seniority.map(x => [x.name, x.count]), [['IC & Specialist', 100], ['Head & Director', 100], ['Founder & Solo', 30]]);
  assert.equal(body.latest.length, 50);
  assert.equal(body.latest[0].name, 'Pat 234');
  assert.equal(body.fetchedAt, now);
  assert.doesNotMatch(JSON.stringify(body), /private@|sub_/);
});

test('cursor pagination, tag-only entries, incomplete mixes and non-takers', async t => {
  const { calls, get } = setup(t, [
    { data: [{ tags: ['quiz'] }, { tags: ['other'] }], pagination: { has_more: true, next_cursor: 'abc+=' } },
    { data: [{ custom_fields: fields({ quiz_archetype: 'The Explorer' }) }], has_more: false },
  ]);
  const { body } = await get();
  assert.equal(calls[1].url.searchParams.get('cursor'), 'abc+=');
  assert.equal(body.total, 2);
  assert.equal(body.mixCount, 0);
  assert.equal(body.answeredRoleCount, 0);
  assert.equal(body.today, 0);
});

test('if the tag expansion is rejected, flag limited coverage and still page through custom fields', async t => {
  const { calls, get } = setup(t, [400, { data: Array.from({ length: 100 }, () => ({})) },
    { data: [{ custom_fields: fields({ quiz_archetype: 'The Architect' }) }] }]);
  const { body } = await get();
  assert.equal(body.total, 1);
  assert.equal(body.includeTags, false);
  assert.equal(body.pagesFetched, 2);
  assert.deepEqual(calls[2].url.searchParams.getAll('expand[]'), ['custom_fields']);
});

test('dashboard never returns partial totals after an upstream failure', async t => {
  const { get } = setup(t, [{ data: [{ tags: ['quiz'] }], total_pages: 2 }, 429]);
  const { body, code } = await get();
  assert.equal(code, 502);
  assert.equal(body.total, undefined);
});
