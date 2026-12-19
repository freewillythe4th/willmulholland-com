import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../mcp.html', import.meta.url), 'utf8');

function sectionBetween(start, end) {
  const startIndex = page.indexOf(start);
  const endIndex = page.indexOf(end, startIndex);
  assert.notEqual(startIndex, -1, `Missing section start: ${start}`);
  assert.notEqual(endIndex, -1, `Missing section end: ${end}`);
  return page.slice(startIndex, endIndex);
}

test('the OS pricing card offers a fourteen-day trial with clear conversion terms', () => {
  const memberCard = sectionBetween(
    '<article class="price-card price-card--member">',
    '</article>',
  );

  assert.match(memberCard, /Free for 14 days, card required/i);
  assert.match(memberCard, /every paid skill/i);
  assert.match(memberCard, /then A\$35 a month unless you cancel/i);
  assert.match(memberCard, /A\$340 a year/i);
  assert.match(memberCard, /data-ig-event="mcp_trial_clicked"/);
  assert.match(memberCard, /data-ig-billing-interval="monthly"/);
  assert.match(memberCard, />Start the 14-day free trial<\/a>/);
});

test('the free plan remains separate from the paid OS trial', () => {
  const freeCard = sectionBetween(
    '<article class="price-card">',
    '<article class="price-card price-card--member">',
  );

  assert.doesNotMatch(freeCard, /free trial|mcp_trial_clicked/i);
  assert.match(freeCard, /Free positioning diagnosis/);
  assert.match(freeCard, /Free competitive gap/);
});

test('the FAQ explains card, conversion, access and cancellation', () => {
  const trial = sectionBetween('<summary>How does the 14-day free trial work?</summary>', '</details>');
  assert.match(trial, /all 60\+ skills for fourteen days/i);
  assert.match(trial, /A card is required/i);
  assert.match(trial, /converts to A\$35 a month/i);
  assert.match(trial, /annual option is A\$340 a year and does not use the trial/i);
  assert.match(trial, /cancel before the trial ends/i);
});
