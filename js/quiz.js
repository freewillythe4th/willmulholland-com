import { archetypes, cleanField, decodeCard, encodeCard, meta, mixRows, questions, quizUrl, scoreQuiz } from '../lib/quiz-core.js';
import { readCampaignParams } from './analytics-core.mjs';
import { renderBars } from './quiz-bars.js';
import { downloadCard } from './quiz-card.js';

const byId = id => document.getElementById(id);
const form = byId('details');
const fields = form.elements;
const answers = [];
let index = 0;
let igRole = '';
let security;

function show(id) {
  for (const section of document.querySelectorAll('main > section')) section.hidden = section.id !== id;
  byId(id).querySelector('h1').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

byId('subtitle').textContent = meta.subtitle;
byId('proof').textContent = meta.proofLine;
for (const fact of meta.pills) {
  const pill = document.createElement('span');
  pill.textContent = fact;
  byId('facts').append(pill);
}

function question(i) {
  if (i < 0) return show('intro');
  if (i === questions.length) {
    show('gate');
    // Initialise the managed widget on a visible form, never on a shared card.
    security ||= import('./signup-security.js').catch(() => {
      byId('error').textContent = 'Security check unavailable. Reload or untick for results only.';
    });
    return;
  }
  index = i;
  const current = questions[i];
  byId('counter').textContent = `Question ${i + 1} of ${questions.length}`;
  byId('progress').style.width = `${100 * (i + 1) / questions.length}%`;
  byId('prompt').textContent = current.prompt;
  byId('options').replaceChildren();
  current.options.forEach(({ label, archetype }, position) => {
    const button = document.createElement('button');
    const number = document.createElement('span');
    number.textContent = position + 1;
    button.append(number, label);
    button.setAttribute('aria-pressed', answers[i] === archetype);
    button.onclick = () => {
      answers[i] = archetype;
      question(i + 1);
    };
    byId('options').append(button);
  });
  show('question');
}

byId('start').onclick = () => question(0);
byId('back').onclick = () => question(index - 1);
byId('edit').onclick = () => question(questions.length - 1);
document.addEventListener('keydown', event => {
  if (byId('question').hidden || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (['Backspace', 'ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    question(index - 1);
  } else if (/^[1-4]$/.test(event.key)) {
    byId('options').children[Number(event.key) - 1].click();
  }
});

for (const role of meta.roleOptions) {
  const pill = document.createElement('button');
  pill.type = 'button';
  pill.textContent = role;
  pill.setAttribute('aria-pressed', 'false');
  pill.onclick = () => {
    igRole = igRole === role ? '' : role;
    for (const item of byId('roles').children) item.setAttribute('aria-pressed', item.textContent === igRole);
  };
  byId('roles').append(pill);
}

function syncConsent() {
  const local = !fields.newsletterOptIn.checked;
  fields.email.required = !local;
  fields.email.disabled = local;
  byId('emailLabel').hidden = byId('extras').hidden = form.querySelector('[data-signup-widget]').hidden = local;
  byId('delivery').textContent = local ? 'Your card stays on this device. No email or newsletter signup.' :
    'New here? Confirm your email first. Untick for results only.';
  byId('submit').textContent = local ? 'See my results without email →' : 'Show my report card →';
  byId('error').textContent = '';
}
fields.newsletterOptIn.onchange = syncConsent;
syncConsent();

form.onsubmit = async event => {
  event.preventDefault();
  const name = cleanField(fields.firstName.value);
  if (!name) {
    byId('error').textContent = 'Add your first name for the card.';
    fields.firstName.focus();
    return;
  }
  if (!fields.newsletterOptIn.checked) {
    const { top, percentages } = scoreQuiz(answers);
    return results({ n: name, t: top, p: percentages }, 'No email sent. Your card was created on this device.');
  }
  if (byId('submit').disabled) return;
  const payload = {
    firstName: name, answers, igRole, quizRole: fields.quizRole.value, email: fields.email.value,
    newsletterOptIn: true, honeypot: fields.honeypot.value, ...readCampaignParams(location.href),
  };
  const controls = [...form.querySelectorAll('button, input'), byId('edit')];
  controls.forEach(control => { control.disabled = true; });
  byId('submit').textContent = 'Checking your details…';
  byId('error').textContent = '';
  try {
    await security;
    const response = await window.igSignup.submit(form, '/api/quiz-submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      byId('error').textContent = data.error || 'Try again or untick for results only.';
      return;
    }
    const card = decodeCard(new URL(data.cardUrl).searchParams.get('card'));
    if (!card) throw new Error();
    results(card, data.emailSkippedReason === 'rate_limited_24h' ?
      'Here’s your latest result. We only email one card every 24 hours.' :
      'New to Intelligent Growth? Check your inbox to confirm your email.');
  } catch {
    byId('error').textContent = 'Couldn’t complete signup. Try again or untick to see your card without email.';
  } finally {
    controls.forEach(control => { control.disabled = false; });
    byId('submit').textContent = 'Show my report card →';
  }
};

async function copy(text, confirmation) {
  try {
    await navigator.clipboard.writeText(text);
    byId('feedback').textContent = confirmation;
  } catch {
    byId('feedback').textContent = `Select and copy: ${text}`;
  }
}

function results(card, notice = '') {
  const type = archetypes.find(a => a.id === card.t);
  const rows = mixRows(card.p, card.t);
  byId('owner').textContent = `${card.n}’s AI Marketer Archetype`;
  byId('winner').textContent = type.name;
  byId('notice').textContent = notice;
  for (const key of ['tagline', 'summary', 'superpower', 'blindSpot', 'nextMove']) byId(key).textContent = type[key];
  renderBars(byId('bars'), rows);
  byId('copyLink').onclick = () => copy(`${quizUrl}?card=${encodeCard(card)}`, 'Card link copied.');
  byId('copyCaption').onclick = () => copy(type.linkedinShareText, 'LinkedIn caption copied.');
  byId('download').onclick = async () => {
    try {
      await downloadCard(card.n, type, rows);
    } catch {
      byId('feedback').textContent = 'Couldn’t create your PNG. Check your connection and try again.';
    }
  };
  show('results');
}

const reopened = decodeCard(new URLSearchParams(location.search).get('card'));
if (reopened) results(reopened);
