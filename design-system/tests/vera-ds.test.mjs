import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { contrastRatio } from '../lib/contrast.mjs';
import { validateTokens, lintVoice, lintHtml, lintExcalidraw, checkDrift } from '../lib/linters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin/vera-ds.mjs');

const TOKENS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/vera.tokens.json'), 'utf8'));
const VOICE = JSON.parse(fs.readFileSync(path.join(ROOT, 'specs/voice.json'), 'utf8'));

function runCli(args) {
  return execFileSync('node', [CLI, ...args], { cwd: ROOT, encoding: 'utf8' });
}

test('WCAG contrast math sanity checks', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  // Raw Vera mark periwinkle #5B71E4 on white is < 4.5, tuned accent #465BD1 passes >= 4.5
  assert.ok(contrastRatio('#5B71E4', '#FFFFFF') < 4.5);
  assert.ok(contrastRatio('#465BD1', '#FFFFFF') >= 4.5);
});

test('INV9-INV14 canonical tokens pass all 265 checks across 3 themes and 2 modes', () => {
  const result = validateTokens(TOKENS);
  assert.equal(result.ok, true, JSON.stringify(result.errors, null, 2));
  assert.ok(result.totalChecks >= 250);
});

test('INV7 drift check passes for all 7 generated projections', () => {
  const drift = checkDrift(ROOT);
  assert.equal(drift.ok, true, JSON.stringify(drift.drifted, null, 2));
  assert.equal(drift.checkedCount, 7);
});

test('Voice linter catches banned AI phrasing, em-dashes, and error emojis', () => {
  const sloppy = "Great question! Let's delve into how we can leverage this seamless ecosystem — it's not just a tool, it's a game-changer!! I hope this helps!";
  const res = lintVoice(sloppy, VOICE);
  assert.equal(res.ok, false);
  const rules = new Set(res.findings.map((f) => f.rule));
  assert.ok(rules.has('VR1:banned-opener'));
  assert.ok(rules.has('VR7:banned-word'));
  assert.ok(rules.has('VR7:banned-closer'));
  assert.ok(rules.has('VR7:em-dash'));
  assert.ok(rules.has('VR7:not-x-its-y'));
  assert.ok(rules.has('VR7:exclamation-spam'));

  const badError = "Sorry, I couldn't pull the report 😅 API timed out.";
  const errRes = lintVoice(badError, VOICE, { register: 'serious-guardrail-error' });
  assert.equal(errRes.ok, false);
  assert.ok(errRes.findings.some((f) => f.rule === 'VR6:error-no-emoji'));
});

test('Voice linter passes clean Vera analytical copy with 0 findings', () => {
  const clean = "Everything checks out. Shipping it:\n\nQ4 pipeline sits at $910K weighted against a $1.1M target (83% coverage). Four Stage 4 deals hold $480K with 18+ days idle. Exec sponsor outreach, now.";
  const res = lintVoice(clean, VOICE);
  assert.equal(res.ok, true, JSON.stringify(res.findings, null, 2));
  assert.equal(res.findings.length, 0);
});

test('HTML linter catches missing tokens, external CSS, missing tabular-nums, and left-stripe collisions', () => {
  const badHtml = '<html><head><link rel="stylesheet" href="https://example.com/app.css"></head><body><div style="border-left: 4px solid #ff0000"><table><tr><td>123</td></tr></table><p>Great question! Let us leverage this.</p></div></body></html>';
  const res = lintHtml(badHtml, VOICE);
  assert.equal(res.ok, false);
  const rules = new Set(res.findings.map((f) => f.rule));
  assert.ok(rules.has('P3:missing-semantic-tokens'));
  assert.ok(rules.has('P7:external-stylesheet'));
  assert.ok(rules.has('DR3:missing-tabular-nums'));
  assert.ok(rules.has('DR4:left-stripe-collision'));
});

test('Excalidraw linter validates canonical template and rejects emojis / bare labels', () => {
  const good = fs.readFileSync(path.join(ROOT, 'templates/excalidraw-architecture.excalidraw'), 'utf8');
  assert.equal(lintExcalidraw(good).ok, true);

  const bad = JSON.stringify({
    type: 'excalidraw',
    version: 2,
    elements: [
      { id: 'r1', type: 'rectangle', label: { text: 'oops' } },
      { id: 't1', type: 'text', text: 'Hello 🚀', fontSize: 12 },
      { id: 'a1', type: 'arrow', points: [[10, 10], [90, 10]] },
    ],
  });
  const res = lintExcalidraw(bad);
  assert.equal(res.ok, false);
  assert.equal(res.errorCount, 3);
  assert.equal(res.warningCount, 1);
});

test('All starter templates pass vera-ds check with 0 errors', () => {
  const output = runCli(['check', '--templates', '--json']);
  const parsed = JSON.parse(output);
  assert.equal(parsed.ok, true, JSON.stringify(parsed.results.templates, null, 2));
});

test('CLI build router routes diverse asks to exact formats and registers', () => {
  const cases = [
    ['weekly pipeline forecast report', 'report-sheet', 'executive-analytical'],
    ['Q4 board slide deck', 'slide-deck', 'executive-analytical'],
    ['AE commission excel workbook', 'xlsx-model', 'executive-analytical'],
    ['Monday morning operator email digest', 'email-digest', 'executive-analytical'],
    ['lead-to-cash excalidraw architecture diagram', 'diagram', 'executive-analytical'],
    ['API 403 permission error message', 'error-state', 'serious-guardrail-error'],
    ['first time intro message for a new slack channel', 'intro', 'social-onboarding'],
    ['substack newsletter essay on benchmarks', 'editorial', 'editorial-narrative'],
  ];
  for (const [idea, expectedFmt, expectedReg] of cases) {
    const res = JSON.parse(runCli(['build', idea, '--json']));
    assert.equal(res.recommendedFormat, expectedFmt, `Failed routing "${idea}"`);
    assert.equal(res.voiceRegister, expectedReg, `Wrong register for "${idea}"`);
  }
});

test('CLI progressive disclosure flags (--dense, --detail brief, --json) work', () => {
  const dense = runCli(['docs', 'principles', '--dense']);
  assert.ok(dense.includes('P1:'));
  const briefFmt = runCli(['format', 'report-sheet', '--detail', 'brief']);
  assert.ok(briefFmt.includes('report-sheet:'));
  const listJson = JSON.parse(runCli(['format', '--list', '--json']));
  assert.equal(listJson.length, 14);
});
