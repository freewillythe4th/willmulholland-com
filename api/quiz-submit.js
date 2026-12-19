import { verifiedSignup, validEmail } from './_signup-security.js';
import { safeAttribution } from './_attribution.js';
import { fieldsOf, subscriptions } from './_quiz-beehiiv.js';
import { archetypes, cleanField, encodeCard, ids, meta, quizUrl, scoreQuiz } from '../lib/quiz-core.js';

const blocked = new Set(['mailinator.com', 'guerrillamail.com', 'tempmail.com', '10minutemail.com',
  'yopmail.com', 'sharklasers.com', 'example.com', 'test.com']);
const inFlight = new Set();

function matches(claim, expected) {
  if (!claim || typeof claim !== 'object' || Object.keys(claim).length !== ids.length) return false;
  const values = Array.isArray(claim) ? claim : ids.map(id => claim[id]);
  return values.length === ids.length && values.every((v, i) => v === expected[i]);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = await verifiedSignup(req, res, 'quiz_submit');
  if (!body) return;
  const email = body.email.trim().toLowerCase();
  if (!validEmail(email) || blocked.has(email.split('@')[1].split('.').slice(-2).join('.'))) {
    return res.status(400).json({ error: 'Please use a valid, permanent email address.' });
  }
  if (!body.firstName || body.firstName.length > 60 || !cleanField(body.firstName) ||
      body.quizRole?.length > 200 || (body.igRole && !meta.roleOptions.includes(body.igRole))) {
    return res.status(400).json({ error: 'Check your first name and role.' });
  }
  const name = cleanField(body.firstName);
  const role = cleanField(body.quizRole || '');
  let results;
  try {
    results = scoreQuiz(body.answers);
  } catch {
    return res.status(400).json({ error: 'Choose one answer for each question.' });
  }
  if ([body.percentages, body.claimedPercentages, body.results?.percentages]
    .some(claim => claim !== undefined && !matches(claim, results.percentages))) {
    return res.status(400).json({ error: 'Scores do not match your answers.' });
  }
  const cardUrl = `${quizUrl}?card=${encodeCard({ n: name, t: results.top, p: results.percentages })}`;
  const output = { ok: true, results, cardUrl };
  if (!body.newsletterOptIn) return res.status(200).json({ ...output, emailSkippedReason: 'opted_out' });
  if (!process.env.BEEHIIV_API_KEY) return res.status(503).json({ error: 'Email signup unavailable.' });

  // Avoid overlapping checks on this instance. The persisted cooldown lives in beehiiv.
  if (inFlight.has(email)) return res.status(409).json({ error: 'A submission is already in progress.' });
  inFlight.add(email);
  try {
    const lookup = await subscriptions(`/by_email/${encodeURIComponent(email)}?expand[]=custom_fields`);
    let existing;
    if (lookup.ok) {
      existing = (await lookup.json()).data;
      if (!existing?.id || !Array.isArray(existing.custom_fields)) throw new Error();
      const taken = fieldsOf(existing).quiz_taken_at;
      if (taken && Date.now() - Date.parse(taken) < 86400000) {
        return res.status(200).json({ ...output, emailSkippedReason: 'rate_limited_24h' });
      }
    } else if (lookup.status !== 404) {
      throw new Error();
    }
    const fields = {
      'Lead Source': 'quiz',
      'First Name': name,
      ...(body.igRole && { ig_role: body.igRole }),
      ...(role && { quiz_role: role }),
      quiz_archetype: archetypes.find(a => a.id === results.top).name,
      quiz_card_url: cardUrl,
      quiz_taken_at: new Date().toISOString(),
    };
    ids.forEach((id, i) => { fields[`quiz_${id}_pct`] = results.percentages[i]; });
    const saved = await subscriptions('', {
      email, reactivate_existing: false, send_welcome_email: false, double_opt_override: 'on',
      ...safeAttribution(body, {
        utm_source: 'intelligentgrowth_app', utm_medium: 'website_form', utm_campaign: 'quiz',
      }),
      custom_fields: Object.entries(fields).map(([name, value]) => ({ name, value })),
    });
    if (!saved.ok) throw new Error();
    const { data, warnings } = await saved.json();
    const subId = data?.id || existing?.id;
    if (!subId || warnings?.length || (existing && existing.id !== subId)) throw new Error();
    const tagged = await subscriptions(`/${encodeURIComponent(subId)}/tags`, { tags: ['quiz'] });
    if (!tagged.ok) throw new Error();
    return res.status(200).json(output);
  } catch {
    return res.status(502).json({ error: 'We couldn’t confirm email delivery. You can still view your card here.' });
  } finally {
    inFlight.delete(email);
  }
}
