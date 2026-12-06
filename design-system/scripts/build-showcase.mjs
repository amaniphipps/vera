#!/usr/bin/env node
/**
 * Builds showcase/index.html as a single self-contained interactive studio
 * directly from canonical tokens/vera.tokens.json, dist/vera-tokens.css, and specs/*.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const cssTokens = fs.readFileSync(path.join(ROOT, 'dist/vera-tokens.css'), 'utf8');
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens/vera.tokens.json'), 'utf8'));
const voice = JSON.parse(fs.readFileSync(path.join(ROOT, 'specs/voice.json'), 'utf8'));
const formats = JSON.parse(fs.readFileSync(path.join(ROOT, 'specs/formats.json'), 'utf8'));
const principles = JSON.parse(fs.readFileSync(path.join(ROOT, 'specs/principles.json'), 'utf8'));
const rubric = JSON.parse(fs.readFileSync(path.join(ROOT, 'specs/rubric.json'), 'utf8'));
const orgYaml = fs.readFileSync(path.join(ROOT, 'tokens/org.example.yaml'), 'utf8');
const agentsBlock = fs.readFileSync(path.join(ROOT, 'dist/AGENTS-BLOCK.md'), 'utf8');

const payload = JSON.stringify({ tokens, voice, formats, principles, rubric, orgYaml, agentsBlock }).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="en" data-preset="vera" data-theme="light" data-density="default" data-format="design-system-studio">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Vera Design System - Interactive Studio &amp; Reference</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
${cssTokens}

* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--color-background-body);
  color: var(--color-text-primary);
  font-family: var(--font-body);
  font-size: 0.9375rem;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
.v-topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--color-background-surface);
  border-bottom: 1px solid var(--color-border);
  padding: var(--spacing-3) 0;
}
.v-topbar-inner {
  max-width: 1220px;
  margin: 0 auto;
  padding: 0 var(--spacing-6);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: var(--spacing-3);
}
.v-brand {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
}
.v-brand-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.0625rem;
  letter-spacing: -0.015em;
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
}
.v-brand-sub {
  font-size: 0.75rem;
  color: var(--color-text-supporting);
}
.v-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-2);
}
.v-seg {
  display: inline-flex;
  background: var(--color-background-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-element);
  padding: 2px;
  gap: 2px;
}
.v-seg button {
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.3rem 0.6rem;
  border-radius: var(--radius-inner);
  cursor: pointer;
}
.v-seg button.active {
  background: var(--color-background-surface);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-low);
}
.v-wrap {
  max-width: 1220px;
  margin: 0 auto;
  padding: var(--spacing-6) var(--spacing-6) var(--spacing-12);
  display: grid;
  gap: var(--spacing-6);
}
.v-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-1-5);
  padding-bottom: var(--spacing-3);
  border-bottom: 1px solid var(--color-border);
}
.v-tab {
  border: 1px solid transparent;
  background: transparent;
  color: var(--color-text-secondary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  padding: var(--spacing-2) var(--spacing-3);
  border-radius: var(--radius-element);
  cursor: pointer;
  white-space: nowrap;
}
.v-tab:hover { background: var(--color-overlay-hover); color: var(--color-text-primary); }
.v-tab.active {
  background: var(--color-accent-muted);
  color: var(--color-on-accent-muted);
  border-color: var(--color-border);
}
.v-panel { display: none; gap: var(--spacing-8); }
.v-panel.active { display: grid; }
.v-sheet {
  background: var(--color-background-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-page);
  box-shadow: var(--shadow-low);
  overflow: hidden;
}
.v-sheet-head {
  padding: var(--spacing-6);
  border-bottom: 1px solid var(--color-border);
  display: grid;
  gap: var(--spacing-3);
}
.v-eyebrow {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.045em;
  color: var(--color-text-accent);
}
h1 {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2.125rem);
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.025em;
  max-width: 56ch;
}
h2 {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.015em;
}
h3 {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
}
.v-lead { color: var(--color-text-secondary); max-width: 66ch; font-size: 1rem; }
.v-kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-bottom: 1px solid var(--color-border);
}
.v-kpi {
  padding: var(--spacing-5) var(--spacing-6);
  border-right: 1px solid var(--color-border-subtle);
  display: grid;
  gap: var(--spacing-1);
}
.v-kpi:last-child { border-right: none; }
.v-kpi-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-supporting);
}
.v-kpi-val {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.v-kpi-sub { font-size: 0.8125rem; color: var(--color-text-secondary); }
.v-section { display: grid; gap: var(--spacing-4); }
.v-section-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--spacing-2);
  padding-bottom: var(--spacing-2);
  border-bottom: 1px solid var(--color-border);
}
.v-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.18rem 0.6rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.v-pill-accent { background: var(--color-accent-muted); color: var(--color-on-accent-muted); }
.v-pill-teal { background: var(--color-accent-secondary-muted); color: var(--color-on-accent-secondary-muted); }
.v-pill-info { background: var(--color-info-muted); color: var(--color-on-info-muted); }
.v-pill-success { background: var(--color-success-muted); color: var(--color-on-success-muted); }
.v-pill-warning { background: var(--color-warning-muted); color: var(--color-on-warning-muted); }
.v-pill-error { background: var(--color-error-muted); color: var(--color-on-error-muted); }
.v-pill-strong-info { background: var(--color-info); color: var(--color-on-info); }
.v-pill-strong-success { background: var(--color-success); color: var(--color-on-success); }
.v-pill-strong-warning { background: var(--color-warning); color: var(--color-on-warning); }
.v-pill-strong-error { background: var(--color-error); color: var(--color-on-error); }
.v-table-wrap {
  overflow-x: auto;
  background: var(--color-background-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-container);
}
table { width: 100%; border-collapse: collapse; font-size: 0.875rem; font-variant-numeric: tabular-nums; }
th {
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-supporting);
  padding: var(--spacing-3) var(--spacing-4);
  background: var(--color-background-muted);
  border-bottom: 1px solid var(--color-border);
}
td { padding: var(--spacing-3) var(--spacing-4); border-bottom: 1px solid var(--color-border-subtle); vertical-align: top; }
tr:last-child td { border-bottom: none; }
tbody tr:hover { background: var(--color-overlay-hover); }
.v-mono { font-family: var(--font-mono); font-size: 0.8125rem; }
.v-num { text-align: right; font-variant-numeric: tabular-nums; }
.v-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--spacing-4); }
.v-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--spacing-4); }
.v-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--spacing-3); }
.v-card {
  background: var(--color-background-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-container);
  box-shadow: var(--shadow-low);
  padding: var(--spacing-5);
  display: grid;
  gap: var(--spacing-3);
  align-content: start;
}
.v-card-muted {
  background: var(--color-background-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-container);
  padding: var(--spacing-4);
}
.v-swatch-box {
  height: 44px;
  border-radius: var(--radius-element);
  border: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-3);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
}
.v-input, textarea.v-input {
  width: 100%;
  border: 1px solid var(--color-border-control);
  background: var(--color-background-surface);
  color: var(--color-text-primary);
  border-radius: var(--radius-element);
  padding: var(--spacing-3) var(--spacing-4);
  font-family: inherit;
  font-size: 0.9375rem;
  line-height: 1.5;
}
.v-input:focus { outline: 2px solid var(--color-accent); outline-offset: 1px; }
.v-btn {
  border: 1px solid var(--color-border-control);
  background: var(--color-background-surface);
  color: var(--color-text-primary);
  border-radius: var(--radius-element);
  padding: 0.45rem 0.85rem;
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
}
.v-btn:hover { background: var(--color-overlay-hover); }
.v-btn-primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
  border-color: var(--color-accent);
}
.v-btn-primary:hover { background: var(--color-accent-hover); }
.v-code {
  background: var(--color-background-muted);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-container);
  padding: var(--spacing-4);
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  overflow-x: auto;
  white-space: pre-wrap;
  line-height: 1.5;
}
.v-concentric-outer {
  background: var(--color-background-muted);
  border: 1px solid var(--color-border-emphasized);
  border-radius: var(--radius-page);
  padding: var(--spacing-4);
}
.v-concentric-mid {
  background: var(--color-background-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-container);
  padding: var(--spacing-3);
}
.v-concentric-el {
  background: var(--color-accent-muted);
  color: var(--color-on-accent-muted);
  border-radius: var(--radius-element);
  padding: var(--spacing-2) var(--spacing-3);
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-2);
  font-size: 0.8125rem;
  font-weight: 600;
}
.v-concentric-inner {
  background: var(--color-accent);
  color: var(--color-on-accent);
  border-radius: var(--radius-inner);
  padding: 0.15rem 0.45rem;
  font-size: 0.75rem;
}
.v-bar-row { display: grid; grid-template-columns: 140px 1fr 70px; gap: var(--spacing-3); align-items: center; font-size: 0.8125rem; }
.v-bar-track { height: 10px; background: var(--color-track); border-radius: var(--radius-inner); overflow: hidden; }
.v-bar-fill { height: 100%; border-radius: var(--radius-inner); background: var(--color-data-1); width: calc((var(--val) / var(--bar-max)) * 95%); }
.v-mini-frame {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-element);
  background: var(--color-background-body);
  padding: var(--spacing-3);
  font-size: 0.75rem;
  display: grid;
  gap: 0.4rem;
}
details.v-trail {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-element);
  background: var(--color-background-surface);
  padding: var(--spacing-3) var(--spacing-4);
}
details.v-trail summary { cursor: pointer; font-weight: 600; }
details.v-trail ul { margin-top: var(--spacing-2); padding-left: 1.25rem; display: grid; gap: var(--spacing-1); font-size: 0.8125rem; color: var(--color-text-secondary); }
@media (max-width: 900px) {
  .v-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .v-kpi { border-bottom: 1px solid var(--color-border-subtle); }
  .v-grid-2, .v-grid-3, .v-grid-4 { grid-template-columns: 1fr; }
  .v-topbar-inner { padding: 0 var(--spacing-4); }
  .v-wrap { padding: var(--spacing-4); }
}
</style>
</head>
<body>
<header class="v-topbar v-no-print">
  <div class="v-topbar-inner">
    <div class="v-brand">
      <svg width="36" height="36" viewBox="0 0 64 64" aria-label="Vera mark" role="img">
        <rect x="2" y="2" width="60" height="60" rx="16" fill="#5B71E4"/>
        <path d="M17 17H26.5L32 34.5L37.5 17H47L36.5 47H27.5L17 17Z" fill="#FFFFFF"/>
        <circle cx="32" cy="48.5" r="5" fill="#AAF3EB"/>
      </svg>
      <div>
        <div class="v-brand-name">Vera Design System <span class="v-pill v-pill-accent">v1.0.0</span></div>
        <div class="v-brand-sub">Astryx-modeled · Voice, tokens, 14 content formats, CLI &amp; automated QA</div>
      </div>
    </div>
    <div class="v-controls">
      <div class="v-seg" role="group" aria-label="Theme preset">
        <button class="active" onclick="setPreset('vera', this)">Vera</button>
        <button onclick="setPreset('neutral', this)">Neutral</button>
        <button onclick="setPreset('stone', this)">Stone</button>
      </div>
      <div class="v-seg" role="group" aria-label="Color mode">
        <button class="active" onclick="setMode('light', this)">Light</button>
        <button onclick="setMode('dark', this)">Dark</button>
      </div>
      <div class="v-seg" role="group" aria-label="Density">
        <button onclick="setDensity('compact', this)">Compact</button>
        <button class="active" onclick="setDensity('default', this)">Default</button>
        <button onclick="setDensity('roomy', this)">Roomy</button>
      </div>
    </div>
  </div>
</header>

<main class="v-wrap">
  <nav class="v-tabs v-no-print" aria-label="Studio sections">
    <button class="v-tab active" onclick="showTab('overview', this)">01 · Overview &amp; Router</button>
    <button class="v-tab" onclick="showTab('tokens', this)">02 · Tokens &amp; WCAG</button>
    <button class="v-tab" onclick="showTab('voice', this)">03 · Voice &amp; Live Linter</button>
    <button class="v-tab" onclick="showTab('formats', this)">04 · All 14 Content Formats</button>
    <button class="v-tab" onclick="showTab('presentation', this)">05 · Document Presentation</button>
    <button class="v-tab" onclick="showTab('cli', this)">06 · CLI &amp; Exports</button>
  </nav>

  <!-- TAB 1: OVERVIEW -->
  <section id="tab-overview" class="v-panel active">
    <div class="v-sheet">
      <div class="v-sheet-head">
        <span class="v-eyebrow">One canonical system for humans and AI agents</span>
        <h1>Everything Vera writes, builds, and ships now runs on one machine-checked design system.</h1>
        <p class="v-lead">Modeled on Meta's Astryx architecture: one canonical token file, 6 voice registers, 14 content format contracts, zero-build starter templates, and deterministic checks for contrast, voice, layout, and drift.</p>
      </div>
      <div class="v-kpi-strip">
        <div class="v-kpi"><span class="v-kpi-label">Content formats</span><span class="v-kpi-val">14</span><span class="v-kpi-sub">Chat, HTML, DOCX, PDF, XLSX, Slides, Diagrams</span></div>
        <div class="v-kpi"><span class="v-kpi-label">WCAG token checks</span><span class="v-kpi-val">265</span><span class="v-kpi-sub">INV9-INV14 across 3 themes &amp; 2 modes</span></div>
        <div class="v-kpi"><span class="v-kpi-label">Voice registers</span><span class="v-kpi-val">6</span><span class="v-kpi-sub">Claim Compressor + live Anti-AI linter</span></div>
        <div class="v-kpi"><span class="v-kpi-label">Synced projections</span><span class="v-kpi-val">7</span><span class="v-kpi-sub">CSS, DESIGN.md, DTCG, Tailwind, Office, Agents</span></div>
      </div>
    </div>

    <div class="v-section">
      <div class="v-section-head">
        <h2>Interactive intent router (live simulation of <span class="v-mono">vera-ds build</span>)</h2>
        <span class="v-pill v-pill-info">Start from a format archetype, never from scratch</span>
      </div>
      <div class="v-card">
        <div style="display:flex; gap:var(--spacing-2); flex-wrap:wrap;">
          <input id="router-input" class="v-input" style="flex:1; min-width:240px;" value="quarterly pipeline forecast for leadership" oninput="renderRoute()" aria-label="Describe what you want Vera to create">
          <button class="v-btn" onclick="pickSample('Q4 board slide deck')">Board deck</button>
          <button class="v-btn" onclick="pickSample('AE commission excel workbook')">XLSX model</button>
          <button class="v-btn" onclick="pickSample('Monday morning operator email digest')">Email digest</button>
          <button class="v-btn" onclick="pickSample('API 403 permission error message')">Error state</button>
          <button class="v-btn" onclick="pickSample('substack newsletter essay')">Editorial</button>
        </div>
        <div id="router-output" class="v-card-muted"></div>
      </div>
    </div>

    <div class="v-section">
      <div class="v-section-head">
        <h2>What Vera learned from <span class="v-mono">meta/astryx</span></h2>
        <span class="v-pill v-pill-success">6 core architectural transfers</span>
      </div>
      <div class="v-table-wrap">
        <table>
          <thead><tr><th style="width:36%;">Astryx pattern</th><th>Vera Design System implementation</th></tr></thead>
          <tbody id="lineage-rows"></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- TAB 2: TOKENS & WCAG -->
  <section id="tab-tokens" class="v-panel">
    <div class="v-section">
      <div class="v-section-head">
        <h2>INV11 surface-specific status matrix (live contrast verification)</h2>
        <span class="v-pill v-pill-success">Every role clears WCAG 4.5:1 text &amp; 3:1 border</span>
      </div>
      <div class="v-table-wrap">
        <table>
          <thead><tr><th>Status</th><th>Strong fill (4.5:1+)</th><th>Muted pill (4.5:1+)</th><th>Default-surface text (4.5:1+)</th><th>Surface border (3:1+)</th></tr></thead>
          <tbody id="status-matrix"></tbody>
        </table>
      </div>
    </div>

    <div class="v-section">
      <div class="v-section-head">
        <h2>Surface, text, accent, and INV5 data visualization tokens</h2>
        <span class="v-pill v-pill-accent">Switch Vera / Neutral / Stone + Light / Dark above</span>
      </div>
      <div class="v-grid-4" id="core-swatches"></div>
      <div class="v-card">
        <h3>INV5 data visualization domain layer (isolated from UI chrome &amp; status)</h3>
        <div class="v-grid-4" id="data-swatches"></div>
      </div>
    </div>

    <div class="v-grid-2">
      <div class="v-card">
        <h3>Typography scale &amp; tabular numerals</h3>
        <div id="type-scale" style="display:grid; gap:var(--spacing-3);"></div>
      </div>
      <div class="v-card">
        <h3>Concentric shape relationships (DR4) &amp; density ramp (INV9)</h3>
        <p style="font-size:0.875rem; color:var(--color-text-secondary);">Nested curves step down concentrically (18px -> 12px -> 8px -> 6px) so inner corners follow outer geometry without fighting it. Toggle Compact / Default / Roomy in the header to watch rem spacing scale live.</p>
        <div class="v-concentric-outer">
          <div style="font-size:0.75rem; color:var(--color-text-supporting); margin-bottom:var(--spacing-2);">Page sheet · --radius-page (18px)</div>
          <div class="v-concentric-mid">
            <div style="font-size:0.75rem; color:var(--color-text-supporting); margin-bottom:var(--spacing-2);">Container · --radius-container (12px)</div>
            <div class="v-concentric-el">
              <span>Control · --radius-element (8px)</span>
              <span class="v-concentric-inner">Inner · 6px</span>
            </div>
          </div>
        </div>
        <div id="spacing-bars" style="display:grid; gap:var(--spacing-2); margin-top:var(--spacing-2);"></div>
      </div>
    </div>
  </section>

  <!-- TAB 3: VOICE & LIVE LINTER -->
  <section id="tab-voice" class="v-panel">
    <div class="v-section">
      <div class="v-section-head">
        <h2>Live Vera Voice &amp; Anti-AI Linter</h2>
        <span class="v-pill v-pill-info">Matches <code class="v-mono">vera-ds check</code></span>
      </div>
      <div class="v-card">
        <div style="display:flex; gap:var(--spacing-2); flex-wrap:wrap; align-items:center;">
          <button class="v-btn" onclick="loadVoiceSample('sloppy')">Sloppy AI draft</button>
          <button class="v-btn" onclick="loadVoiceSample('clean')">Clean Vera readout</button>
          <button class="v-btn" onclick="loadVoiceSample('error')">Bad error reply</button>
          <label style="margin-left:auto; font-size:0.8125rem; color:var(--color-text-secondary); display:flex; align-items:center; gap:6px;">
            Register:
            <select id="lint-register" class="v-btn" onchange="runLiveVoiceLint()">
              <option value="general">Analytical / General</option>
              <option value="serious-guardrail-error">Serious / Error (hard-zero emoji)</option>
            </select>
          </label>
        </div>
        <div class="v-grid-2" style="align-items:start;">
          <textarea id="voice-input" class="v-input" rows="7" oninput="runLiveVoiceLint()" aria-label="Paste text to lint against Vera voice rules"></textarea>
          <div id="voice-results" style="max-height:240px; overflow-y:auto;"></div>
        </div>
      </div>
    </div>

    <div class="v-section">
      <div class="v-section-head">
        <h2>The 6 voice registers (interactive Before / After)</h2>
        <span class="v-pill v-pill-accent">One steady identity, 6 calibrated registers</span>
      </div>
      <div class="v-seg" id="register-tabs" style="flex-wrap:wrap;"></div>
      <div id="register-detail"></div>
    </div>

    <div class="v-grid-2">
      <div class="v-card">
        <h3>The 5 voice anchors (VR1-VR5)</h3>
        <div id="anchors-list" style="display:grid; gap:var(--spacing-3);"></div>
      </div>
      <div class="v-card">
        <h3>Audience tuning matrix (VR10) &amp; Emoji grammar (VR6)</h3>
        <div class="v-table-wrap">
          <table>
            <thead><tr><th>Audience</th><th>Core question</th><th>Depth</th></tr></thead>
            <tbody id="audience-rows"></tbody>
          </table>
        </div>
        <div class="v-card-muted" style="font-size:0.8125rem; display:grid; gap:var(--spacing-1-5);">
          <div><strong>Triage dots (leading bullet, max 1):</strong> 🟢 on track · 🟡 at risk · 🔴 blocked</div>
          <div><strong>Section markers (max 1/header):</strong> 📊 report · 📄 doc · ⚙️ ops · ✅ done · ⚠️ watchlist · 💡 insight</div>
          <div><strong>Pointers:</strong> 👇 artifact below · 👀 review · 🔧 fixing · 🎉 shipped · 🎯 target</div>
          <div><strong>Hard zero:</strong> Errors, guardrail refusals, formal DOCX/PDF/Board decks, Excalidraw text.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 4: ALL 14 FORMATS -->
  <section id="tab-formats" class="v-panel">
    <div class="v-section">
      <div class="v-section-head">
        <h2>All 14 content formats</h2>
        <div class="v-seg" id="format-filters">
          <button class="active" onclick="filterFormats('all', this)">All (14)</button>
          <button onclick="filterFormats('conversational', this)">Chat &amp; Intros</button>
          <button onclick="filterFormats('html-deliverable', this)">HTML Reports</button>
          <button onclick="filterFormats('office-document', this)">Office (DOCX/PDF/XLSX)</button>
          <button onclick="filterFormats('presentation', this)">Decks</button>
          <button onclick="filterFormats('enablement', this)">Enablement</button>
          <button onclick="filterFormats('visual', this)">Diagrams</button>
          <button onclick="filterFormats('editorial', this)">Editorial</button>
        </div>
      </div>
      <div class="v-grid-2" id="formats-grid"></div>
    </div>
  </section>

  <!-- TAB 5: DOCUMENT PRESENTATION & AGENTIC STATES -->
  <section id="tab-presentation" class="v-panel">
    <div class="v-section">
      <div class="v-section-head">
        <h2>Document presentation anatomy (DR1-DR8)</h2>
        <span class="v-pill v-pill-teal">Space precedes containment · Normalized charts · Integrated borders</span>
      </div>
      <div class="v-grid-2">
        <div class="v-card">
          <span class="v-pill v-pill-success">Do: normalized bar chart + paired takeaway</span>
          <div style="display:grid; gap:var(--spacing-2);" style="--bar-max: 960;">
            <div class="v-bar-row" style="--bar-max: 960;"><span>Stage 2 · Discovery</span><div class="v-bar-track"><div class="v-bar-fill" style="--val: 610;"></div></div><strong class="v-num">$610K</strong></div>
            <div class="v-bar-row" style="--bar-max: 960;"><span>Stage 3 · Validation</span><div class="v-bar-track"><div class="v-bar-fill" style="--val: 960;"></div></div><strong class="v-num">$960K</strong></div>
            <div class="v-bar-row" style="--bar-max: 960;"><span>Stage 4 · Negotiation</span><div class="v-bar-track"><div class="v-bar-fill" style="--val: 620;"></div></div><strong class="v-num">$620K</strong></div>
          </div>
          <div class="v-card-muted" style="font-size:0.8125rem;"><strong>Paired takeaway:</strong> Stage 3 holds 40% of open pipeline ($960K). Top bar scales to actual peak (--bar-max: 960) so visual proportions stay honest.</div>
        </div>
        <div class="v-card">
          <span class="v-pill v-pill-info">Do: agentic provenance + collapsible validation trail</span>
          <div class="v-card-muted" style="font-size:0.75rem; display:flex; flex-wrap:wrap; gap:var(--spacing-3); align-items:center;">
            <span><strong>SOURCE:</strong> Northwind CRM</span>
            <span><strong>WINDOW:</strong> Q4 FY2026</span>
            <span class="v-pill v-pill-info">Confidence: Meaningful</span>
            <span class="v-pill v-pill-success">Validated by Vera</span>
          </div>
          <details class="v-trail" open>
            <summary>Validation trail (keeps executive page clean, audit receipts 1 click away)</summary>
            <ul>
              <li>Recomputed stage sums: $610K + $960K + $620K + $210K = $2,400K exact.</li>
              <li>Verified INV11 contrast ratios on light, dark, and print surfaces.</li>
              <li>Zero chain-of-thought leaked; only checkable receipts shown.</li>
            </ul>
          </details>
        </div>
      </div>
    </div>

    <div class="v-section">
      <div class="v-section-head">
        <h2>Evidence-first review rubric (<span class="v-mono">is-my-output-good</span>)</h2>
        <span class="v-pill v-pill-warning">Never turns missing evidence into a pass</span>
      </div>
      <div class="v-table-wrap">
        <table>
          <thead><tr><th style="width:26%;">Category</th><th>What "good" requires</th><th style="width:22%;">Allowed verdicts</th></tr></thead>
          <tbody id="rubric-rows"></tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- TAB 6: CLI & EXPORTS -->
  <section id="tab-cli" class="v-panel">
    <div class="v-grid-2">
      <div class="v-card">
        <h3>Golden path CLI commands</h3>
        <div class="v-code"># 1. Route any request to format + register + template
node bin/vera-ds.mjs build "quarterly forecast report"

# 2. Scaffold starter template (never start from scratch)
node bin/vera-ds.mjs template report-sheet ./q4-forecast.html

# 3. Progressive disclosure reads for agents
node bin/vera-ds.mjs docs principles --dense
node bin/vera-ds.mjs format --list --json
node bin/vera-ds.mjs voice executive-analytical

# 4. Deterministic lint + 265 WCAG checks + drift gate
node bin/vera-ds.mjs check ./q4-forecast.html
node bin/vera-ds.mjs check --tokens --drift --templates

# 5. Regenerate all 7 projections from canonical source
node bin/vera-ds.mjs export</div>
      </div>
      <div class="v-card">
        <h3>1-file organization override (<span class="v-mono">tokens/org.example.yaml</span>)</h3>
        <div class="v-code" id="org-yaml-code"></div>
      </div>
    </div>
    <div class="v-card">
      <h3>SHA-managed agent instruction block (<span class="v-mono">dist/AGENTS-BLOCK.md</span>)</h3>
      <div class="v-code" id="agents-block-code"></div>
    </div>
  </section>
</main>

<script>
const DATA = ${payload};

function parseHex(hex) {
  const c = (hex || '').replace('#', '');
  if (c.length !== 6) return null;
  return { r: parseInt(c.slice(0,2),16), g: parseInt(c.slice(2,4),16), b: parseInt(c.slice(4,6),16) };
}
function lum({r,g,b}) {
  const f = v => { const s = v/255; return s <= 0.03928 ? s/12.92 : Math.pow((s+0.055)/1.055, 2.4); };
  return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
}
function ratio(a, b) {
  const pa = parseHex(a), pb = parseHex(b);
  if (!pa || !pb) return '-';
  const l1 = lum(pa), l2 = lum(pb);
  return ((Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05)).toFixed(2) + ':1';
}

function setPreset(p, btn) {
  document.documentElement.dataset.preset = p;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTokens();
}
function setMode(m, btn) {
  document.documentElement.dataset.theme = m;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTokens();
}
function setDensity(d, btn) {
  document.documentElement.dataset.density = d;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}
function showTab(id, btn) {
  document.querySelectorAll('.v-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  document.querySelectorAll('.v-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

function pickSample(val) {
  document.getElementById('router-input').value = val;
  renderRoute();
}
function renderRoute() {
  const q = document.getElementById('router-input').value.toLowerCase();
  const routes = [
    { id: 'error-state', kw: ['error', 'fail', 'blocked', 'guardrail', '403', 'refusal', 'permission'] },
    { id: 'intro', kw: ['intro', 'welcome', 'onboard', 'who are you', 'new channel'] },
    { id: 'slide-deck', kw: ['deck', 'slide', 'pptx', 'board', 'qbr', 'presentation'] },
    { id: 'xlsx-model', kw: ['excel', 'xlsx', 'spreadsheet', 'workbook', 'commission', 'calculator', 'formula'] },
    { id: 'docx-memo', kw: ['docx', 'word', 'memo', 'proposal', 'policy', 'rfp'] },
    { id: 'pdf-brief', kw: ['pdf', 'handout', 'print'] },
    { id: 'email-digest', kw: ['email', 'digest', 'monday', 'morning'] },
    { id: 'enablement', kw: ['enablement', 'solution brief', 'one-pager', 'demo', 'talk track'] },
    { id: 'diagram', kw: ['diagram', 'excalidraw', 'architecture', 'flowchart', 'mockup'] },
    { id: 'editorial', kw: ['newsletter', 'essay', 'blog', 'linkedin', 'substack', 'release'] },
    { id: 'compare-brief', kw: ['compare', 'win/loss', 'win-loss', 'versus', 'cohort'] },
    { id: 'app-shell', kw: ['dashboard', 'console', 'interactive', 'explorer', 'inspector'] },
    { id: 'report-sheet', kw: ['report', 'forecast', 'pipeline', 'arr', 'recap', 'funnel'] },
    { id: 'chat', kw: ['chat', 'slack', 'telegram', 'reply', 'dispatch'] }
  ];
  let best = 'report-sheet', bestScore = 0;
  for (const r of routes) {
    let s = 0;
    for (const k of r.kw) if (q.includes(k)) s += k.includes(' ') ? 3 : 2;
    if (s > bestScore) { bestScore = s; best = r.id; }
  }
  const fmt = DATA.formats.formats.find(f => f.id === best);
  const regId = fmt.voiceRegister.split('|')[0].trim();
  document.getElementById('router-output').innerHTML =
    '<div style="display:flex; flex-wrap:wrap; gap:var(--spacing-2); align-items:center; margin-bottom:var(--spacing-2);">' +
      '<strong>' + fmt.name + '</strong>' +
      '<span class="v-pill v-pill-accent">format:' + fmt.id + '</span>' +
      '<span class="v-pill v-pill-teal">register:' + regId + '</span>' +
      '<span class="v-pill v-pill-info">.' + fmt.fileExt + '</span>' +
    '</div>' +
    '<div style="font-size:0.875rem; color:var(--color-text-secondary); margin-bottom:var(--spacing-2);"><strong>Layout:</strong> ' + fmt.layout + '</div>' +
    '<div style="font-size:0.8125rem; color:var(--color-text-secondary); margin-bottom:var(--spacing-2);"><strong>Budget:</strong> ' + fmt.budget + '</div>' +
    '<div class="v-mono" style="font-size:0.75rem; color:var(--color-text-accent);">vera-ds template ' + fmt.template.replace('templates/','').replace(/\\.[^.]+$/,'') + ' ./output.' + fmt.fileExt.split('|')[0].trim() + '  &&  vera-ds check ./output.' + fmt.fileExt.split('|')[0].trim() + '</div>';
}

function renderTokens() {
  const preset = document.documentElement.dataset.preset || 'vera';
  const mode = document.documentElement.dataset.theme || 'light';
  const c = DATA.tokens.themes[preset].colors[mode];
  const surf = c['background-surface'];

  // Status matrix
  const statuses = ['info', 'success', 'warning', 'error'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  document.getElementById('status-matrix').innerHTML = statuses.map(s =>
    '<tr>' +
      '<td><strong>' + cap(s) + '</strong></td>' +
      '<td><span class="v-pill v-pill-strong-' + s + '">' + cap(s) + ' · ' + c[s] + ' · ' + ratio(c['on-'+s], c[s]) + '</span></td>' +
      '<td><span class="v-pill v-pill-' + s + '">' + cap(s) + ' · ' + c[s+'-muted'] + ' · ' + ratio(c['on-'+s+'-muted'], c[s+'-muted']) + '</span></td>' +
      '<td><strong style="color:var(--color-text-' + s + ');">' + c['text-'+s] + '</strong> <span style="color:var(--color-text-supporting); font-size:0.75rem;">(' + ratio(c['text-'+s], surf) + ')</span></td>' +
      '<td><span style="display:inline-block; white-space:nowrap; padding:2px 8px; border-radius:6px; border:2px solid var(--color-border-' + s + '); font-size:0.75rem;">' + c['border-'+s] + ' (' + ratio(c['border-'+s], surf) + ')</span></td>' +
    '</tr>'
  ).join('');

  // Core swatches
  const coreList = [
    ['background-body', 'Canvas', c['text-primary']],
    ['background-surface', 'Surface', c['text-primary']],
    ['background-muted', 'Muted Surface', c['text-secondary']],
    ['background-inverted', 'Inverted', c['on-inverted']],
    ['accent', 'Primary Accent', c['on-accent']],
    ['accent-muted', 'Accent Muted', c['on-accent-muted']],
    ['accent-secondary', 'Secondary Teal', '#FFFFFF'],
    ['border-control', 'Control Border', mode === 'light' ? '#FFFFFF' : '#0F1218']
  ];
  document.getElementById('core-swatches').innerHTML = coreList.map(([k, label, fg]) =>
    '<div class="v-card" style="padding:var(--spacing-3); gap:var(--spacing-1-5);">' +
      '<div class="v-swatch-box" style="background:var(--color-' + k + '); color:' + fg + ';"><span>' + c[k] + '</span><span>' + ratio(fg, c[k]) + '</span></div>' +
      '<div style="font-size:0.8125rem; font-weight:600;">' + label + '</div>' +
      '<div class="v-mono" style="font-size:0.7rem; color:var(--color-text-supporting);">--color-' + k + '</div>' +
    '</div>'
  ).join('');

  // Data swatches
  const dataKeys = ['data-1','data-2','data-3','data-4','data-5','data-6','data-total','data-neutral'];
  document.getElementById('data-swatches').innerHTML = dataKeys.map(k =>
    '<div style="display:flex; align-items:center; gap:var(--spacing-2); font-size:0.75rem;">' +
      '<span style="width:20px; height:20px; border-radius:6px; background:var(--color-' + k + '); flex-shrink:0; border:1px solid var(--color-border);"></span>' +
      '<span class="v-mono">' + k + '</span>' +
      '<span style="color:var(--color-text-supporting); margin-left:auto;">' + c[k] + '</span>' +
    '</div>'
  ).join('');
}

function renderVoiceRegister(id, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const r = DATA.voice.registers.find(x => x.id === id);
  document.getElementById('register-detail').innerHTML =
    '<div class="v-card">' +
      '<div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:var(--spacing-2);">' +
        '<div><h3>' + r.name + '</h3><div style="font-size:0.8125rem; color:var(--color-text-secondary);">' + r.when + '</div></div>' +
        '<span class="v-pill v-pill-info">' + r.emojiPosture + '</span>' +
      '</div>' +
      '<div class="v-card-muted" style="font-size:0.8125rem;"><strong>Structure:</strong> ' + r.structure + '</div>' +
      '<div class="v-grid-2">' +
        '<div class="v-card" style="border-color:var(--color-border-error); padding:var(--spacing-4);">' +
          '<span class="v-pill v-pill-error" style="width:fit-content;">Don\\'t (Default AI)</span>' +
          '<div style="font-size:0.875rem; color:var(--color-text-secondary); white-space:pre-line;">' + r.before + '</div>' +
        '</div>' +
        '<div class="v-card" style="border-color:var(--color-border-success); padding:var(--spacing-4);">' +
          '<span class="v-pill v-pill-success" style="width:fit-content;">Do (Vera)</span>' +
          '<div style="font-size:0.875rem; white-space:pre-line;">' + r.after + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function loadVoiceSample(kind) {
  const samples = {
    sloppy: "Great question! Let's delve into Q4 pipeline so we can leverage this seamless ecosystem — it's not just a forecast, it's a transformative game-changer!! Furthermore, it is worth noting that several deals appear delayed. I hope this helps!",
    clean: "Everything checks out. Shipping it:\\n\\nQ4 weighted pipeline sits at $910K against a $1.1M target (83% coverage). Four Stage 4 deals hold $480K with 18+ days idle. Exec sponsor outreach, now.",
    error: "Oops! 😅 Looks like our API hit a snag pulling the billing ledger! Try again soon!!"
  };
  document.getElementById('voice-input').value = samples[kind];
  document.getElementById('lint-register').value = kind === 'error' ? 'serious-guardrail-error' : 'general';
  runLiveVoiceLint();
}

function runLiveVoiceLint() {
  const text = document.getElementById('voice-input').value || '';
  const reg = document.getElementById('lint-register').value;
  const kl = DATA.voice.killList;
  const findings = [];
  const lower = text.toLowerCase();
  const firstLine = text.trim().split(/\\r?\\n/)[0]?.toLowerCase() || '';

  for (const w of kl.bannedWords) {
    const m = text.match(new RegExp('\\\\b' + w.replace(/[.*+?^\${}()|[\\]\\\\]/g,'\\\\$&') + '\\\\b', 'gi'));
    if (m) findings.push({ rule: 'VR7:banned-word', msg: 'Banned AI/marketing word "' + w + '" (' + m.length + 'x).' });
  }
  for (const o of kl.bannedOpeners) if (firstLine.includes(o)) findings.push({ rule: 'VR1:banned-opener', msg: 'Banned opener "' + o + '". Lead with receipt or claim.' });
  for (const c of kl.bannedClosers) if (lower.includes(c)) findings.push({ rule: 'VR7:banned-closer', msg: 'Banned closer "' + c + '". End on fact or concrete ask.' });
  for (const f of kl.bannedFiller) if (lower.includes(f)) findings.push({ rule: 'VR3:filler', msg: 'Claim Compressor filler "' + f + '". Cut throat-clearing.' });
  for (const bp of kl.bannedPatterns) {
    const m = text.match(new RegExp(bp.pattern, 'gi'));
    if (m) findings.push({ rule: 'VR7:' + bp.id, msg: bp.reason });
  }
  if (reg === 'serious-guardrail-error' && /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u.test(text)) {
    findings.push({ rule: 'VR6:error-no-emoji', msg: 'Emojis are banned on error messages and guardrail refusals.' });
  }

  const outEl = document.getElementById('voice-results');
  if (!findings.length) {
    outEl.innerHTML = '<div class="v-card-muted" style="border-color:var(--color-border-success); background:var(--color-success-muted); color:var(--color-on-success-muted); font-weight:600;">PASS · 0 voice violations detected. Ready to ship.</div>';
  } else {
    outEl.innerHTML =
      '<div style="display:grid; gap:var(--spacing-2);">' +
        '<span class="v-pill v-pill-error" style="width:fit-content;">' + findings.length + ' voice issue(s) flagged</span>' +
        findings.map(f => '<div class="v-card-muted" style="padding:var(--spacing-2) var(--spacing-3); font-size:0.8125rem;"><strong class="v-mono" style="color:var(--color-text-error);">[' + f.rule + ']</strong> ' + f.msg + '</div>').join('') +
      '</div>';
  }
}

function filterFormats(cat, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const list = cat === 'all' ? DATA.formats.formats : DATA.formats.formats.filter(f => f.category === cat);
  document.getElementById('formats-grid').innerHTML = list.map(f =>
    '<article class="v-card">' +
      '<div style="display:flex; justify-content:space-between; gap:var(--spacing-2); align-items:start;">' +
        '<div><h3>' + f.name + '</h3><div class="v-mono" style="font-size:0.75rem; color:var(--color-text-accent);">format:' + f.id + ' · .' + f.fileExt + '</div></div>' +
        '<span class="v-pill v-pill-accent">' + f.category + '</span>' +
      '</div>' +
      '<p style="font-size:0.875rem; color:var(--color-text-secondary);">' + f.when + '</p>' +
      '<div class="v-mini-frame">' +
        '<div><strong>Layout:</strong> ' + f.layout + '</div>' +
        '<div><strong>Budget:</strong> ' + f.budget + '</div>' +
        '<div><strong>Voice:</strong> <span class="v-mono">' + f.voiceRegister + '</span></div>' +
      '</div>' +
      '<ul style="padding-left:1.1rem; font-size:0.8125rem; color:var(--color-text-secondary); display:grid; gap:4px;">' +
        f.presentationRules.slice(0,3).map(r => '<li>' + r + '</li>').join('') +
      '</ul>' +
      '<div style="display:flex; flex-wrap:wrap; gap:6px;">' +
        f.qaChecks.map(q => '<span class="v-pill v-pill-teal">' + q + '</span>').join('') +
      '</div>' +
    '</article>'
  ).join('');
}

// Bootstrap initial state
document.getElementById('lineage-rows').innerHTML = DATA.principles.astryxLineage.map(l =>
  '<tr><td><strong>' + l.astryxIdea + '</strong></td><td>' + l.veraImplementation + '</td></tr>'
).join('');

document.getElementById('type-scale').innerHTML = Object.entries(DATA.tokens.typography.scale).map(([k, s]) =>
  '<div style="display:flex; justify-content:space-between; align-items:baseline; gap:var(--spacing-3); padding-bottom:var(--spacing-2); border-bottom:1px solid var(--color-border-subtle);">' +
    '<span style="font-size:' + s.fontSize + '; font-weight:' + s.fontWeight + '; font-family:' + (k==='code'?'var(--font-mono)':(k==='display'||k==='h1'||k==='h2'||k==='kpi'?'var(--font-display)':'var(--font-body)')) + '; font-variant-numeric:tabular-nums; text-transform:' + (s.uppercase?'uppercase':'none') + ';">' + (k==='kpi'?'$910,420':k) + '</span>' +
    '<span class="v-mono" style="font-size:0.75rem; color:var(--color-text-supporting);">' + s.fontSize + ' / ' + s.pt + 'pt</span>' +
  '</div>'
).join('');

document.getElementById('spacing-bars').innerHTML = Object.entries(DATA.tokens.spacing.scale).slice(0, 7).map(([k, rem]) =>
  '<div style="display:flex; align-items:center; gap:var(--spacing-3); font-size:0.75rem;">' +
    '<span class="v-mono" style="width:90px;">--spacing-' + k + '</span>' +
    '<span style="height:10px; width:var(--spacing-' + k + '); background:var(--color-accent); border-radius:4px;"></span>' +
    '<span style="color:var(--color-text-supporting);">' + rem + '</span>' +
  '</div>'
).join('');

document.getElementById('anchors-list').innerHTML = DATA.voice.anchors.map(a =>
  '<div class="v-card-muted" style="display:grid; gap:4px; font-size:0.8125rem;">' +
    '<strong>' + a.id + ' · ' + a.name + '</strong>' +
    '<span style="color:var(--color-text-secondary);">' + a.rule + '</span>' +
  '</div>'
).join('');

document.getElementById('audience-rows').innerHTML = DATA.voice.audienceMatrix.map(a =>
  '<tr><td><strong>' + a.audience + '</strong></td><td>' + a.question + '</td><td>' + a.depth + '</td></tr>'
).join('');

const regTabs = document.getElementById('register-tabs');
regTabs.innerHTML = DATA.voice.registers.map((r, i) =>
  '<button class="' + (i===0?'active':'') + '" onclick="renderVoiceRegister(\\'' + r.id + '\\', this)">' + r.name + '</button>'
).join('');

document.getElementById('rubric-rows').innerHTML = DATA.rubric.categories.map(c =>
  '<tr><td><strong>' + c.name + '</strong></td><td>' + c.whatGoodMeans + '</td><td><span class="v-pill v-pill-success">good</span> <span class="v-pill v-pill-warning">needs work</span> <span class="v-pill v-pill-info">not inspected</span></td></tr>'
).join('');

document.getElementById('org-yaml-code').textContent = DATA.orgYaml;
document.getElementById('agents-block-code').textContent = DATA.agentsBlock;

renderRoute();
renderTokens();
renderVoiceRegister(DATA.voice.registers[0].id);
loadVoiceSample('sloppy');
filterFormats('all');
</script>
</body>
</html>
`;

fs.mkdirSync(path.join(ROOT, 'showcase'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'showcase/index.html'), html, 'utf8');
console.log(`Built showcase/index.html (${Buffer.byteLength(html, 'utf8')} bytes)`);
