import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const page = fs.readFileSync(new URL('../mcp.html', import.meta.url), 'utf8');
const setupPage = fs.readFileSync(new URL('../mcp-start.html', import.meta.url), 'utf8');

test('the hero leads with product marketing skills Claude can run', () => {
  assert.match(page, /Turn Claude or ChatGPT into a senior product marketer\./);
  assert.match(page, /Connect 60\+ product marketing skills/i);
  assert.match(page, /positioning review, messaging house, launch plan or competitive read/i);
});

test('the page explains the skill, context and deliverable sequence', () => {
  assert.match(page, /asks for any missing company, customer and market context/i);
  assert.match(page, /selects and runs the right skill/i);
  assert.match(page, /recommendation, reasoning, assumptions and a deliverable/i);
});

test('customer-facing Connector pages do not describe the product as a method', () => {
  assert.doesNotMatch(page, /\bmethods?\b/i);
  assert.doesNotMatch(setupPage, /\bmethods?\b/i);
});

test('generic contrast headings are removed', () => {
  assert.doesNotMatch(page, /Advice is cheap\. The useful bit is the work that comes back\./);
  assert.doesNotMatch(page, /Same brief\. Different kind of result\./);
  assert.doesNotMatch(page, /Claude is good\. A blank chat still makes you do too much of the work\./);
});

test('the pricing heading separates the free preview from the paid trial', () => {
  assert.match(page, /Try two tasks free\. Test the complete Connector for fourteen days\./);
  assert.match(page, /A card is required/i);
  assert.match(page, /A\$35 a month unless you cancel/i);
});

test('the setup guide explains what is free and where to trial the complete Connector', () => {
  assert.match(setupPage, /The free Connector includes two jobs/i);
  assert.match(setupPage, /Everything else sits in the membership, free for 14 days/i);
  assert.match(setupPage, /Start the 14-day free trial/i);
  assert.match(setupPage, /reconnect the Connector using the same email address you paid with/i);
  assert.match(setupPage, /data-ig-billing-interval="monthly"/);
  assert.match(setupPage, /data-ig-event="mcp_trial_clicked"/);
});
