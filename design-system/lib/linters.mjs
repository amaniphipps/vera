import fs from 'node:fs';
import path from 'node:path';
import { contrastRatio, isChromatic } from './contrast.mjs';
import { buildAllProjections } from './exporters.mjs';

const VALID_INV10_RE = new RegExp(
  '^(' +
    '(background-(body|surface|card|popover|muted|inverted))|' +
    '(text-(primary|secondary|supporting|disabled|accent|info|success|warning|error))|' +
    '(icon-(info|success|warning|error))|' +
    '(border(|-subtle|-emphasized|-control|-info|-success|-warning|-error))|' +
    '(accent(|-hover|-muted|-secondary|-secondary-muted))|' +
    '(on-(accent|accent-muted|accent-secondary-muted|inverted|info|info-muted|success|success-muted|warning|warning-muted|error|error-muted))|' +
    '((info|success|warning|error)(|-muted))|' +
    '(track|overlay-hover|overlay-pressed)|' +
    '(data-([1-6]|neutral|total|seq-[1-5]))' +
  ')$'
);

/**
 * Validate canonical tokens against Astryx-derived INV9-INV14 invariants.
 */
export function validateTokens(tokens) {
  const errors = [];
  const checks = [];

  // INV9: spacing tokens must be rem
  for (const [step, val] of Object.entries(tokens.spacing.scale)) {
    if (!String(val).endsWith('rem')) {
      errors.push({ invariant: 'INV9', message: `spacing.${step} = "${val}" must use rem` });
    }
  }
  checks.push({ invariant: 'INV9', status: 'checked', detail: `${Object.keys(tokens.spacing.scale).length} spacing steps in rem` });

  const statuses = ['info', 'success', 'warning', 'error'];

  for (const [themeName, theme] of Object.entries(tokens.themes)) {
    for (const mode of ['light', 'dark']) {
      const c = theme.colors[mode];
      const ctx = `${themeName}.${mode}`;

      // INV10: token name grammar
      for (const key of Object.keys(c)) {
        if (!VALID_INV10_RE.test(key)) {
          errors.push({ invariant: 'INV10', theme: ctx, token: key, message: `Token "--color-${key}" breaks INV10 naming grammar` });
        }
      }

      const body = c['background-body'];
      const surface = c['background-surface'];
      const muted = c['background-muted'];

      const assertRatio = (invariant, label, fg, bg, minRatio) => {
        const ratio = contrastRatio(fg, bg);
        if (ratio === null || ratio < minRatio) {
          errors.push({
            invariant,
            theme: ctx,
            pair: label,
            fg,
            bg,
            ratio,
            minRatio,
            message: `${ctx} ${label} (${fg} on ${bg}) contrast ${ratio}:1 < ${minRatio}:1`,
          });
        } else {
          checks.push({ invariant, theme: ctx, pair: label, ratio, minRatio, status: 'pass' });
        }
      };

      // Core text readability
      assertRatio('INV10', 'text-primary on body', c['text-primary'], body, 4.5);
      assertRatio('INV10', 'text-primary on surface', c['text-primary'], surface, 4.5);
      assertRatio('INV10', 'text-secondary on surface', c['text-secondary'], surface, 4.5);
      assertRatio('INV10', 'text-supporting on surface', c['text-supporting'], surface, 4.5);
      assertRatio('INV10', 'text-accent on surface', c['text-accent'], surface, 4.5);
      assertRatio('INV10', 'on-inverted on background-inverted', c['on-inverted'], c['background-inverted'], 4.5);

      // INV12: stock accent pair >= 4.5:1
      assertRatio('INV12', 'on-accent on accent', c['on-accent'], c.accent, 4.5);
      assertRatio('INV12', 'on-accent-muted on accent-muted', c['on-accent-muted'], c['accent-muted'], 4.5);
      assertRatio('INV12', 'on-accent-secondary-muted on accent-secondary-muted', c['on-accent-secondary-muted'], c['accent-secondary-muted'], 4.5);

      // INV13: control border >= 3.0:1 against surface and body
      assertRatio('INV13', 'border-control on surface', c['border-control'], surface, 3.0);
      assertRatio('INV13', 'border-control on body', c['border-control'], body, 3.0);

      // INV14: secondary text >= 4.5:1 on muted surface and status muted tints
      assertRatio('INV14', 'text-secondary on background-muted', c['text-secondary'], muted, 4.5);

      // INV11: surface-specific status roles (strong fill, muted pill, default-surface text/icon/border + chromatic)
      for (const st of statuses) {
        if (!isChromatic(c[st])) {
          errors.push({ invariant: 'INV11', theme: ctx, token: st, message: `${ctx} --color-${st} (${c[st]}) must be chromatic` });
        }
        if (!isChromatic(c[`text-${st}`])) {
          errors.push({ invariant: 'INV11', theme: ctx, token: `text-${st}`, message: `${ctx} --color-text-${st} (${c[`text-${st}`]}) must be chromatic` });
        }
        assertRatio('INV11', `on-${st} on ${st}`, c[`on-${st}`], c[st], 4.5);
        assertRatio('INV11', `on-${st}-muted on ${st}-muted`, c[`on-${st}-muted`], c[`${st}-muted`], 4.5);
        assertRatio('INV11', `text-${st} on surface`, c[`text-${st}`], surface, 4.5);
        assertRatio('INV11', `text-${st} on body`, c[`text-${st}`], body, 4.5);
        assertRatio('INV11', `icon-${st} on surface`, c[`icon-${st}`], surface, 3.0);
        assertRatio('INV11', `border-${st} on surface`, c[`border-${st}`], surface, 3.0);
        assertRatio('INV11', `border-${st} on body`, c[`border-${st}`], body, 3.0);
        assertRatio('INV14', `text-secondary on ${st}-muted`, c['text-secondary'], c[`${st}-muted`], 4.5);
      }
    }
  }

  return {
    ok: errors.length === 0,
    totalChecks: checks.length,
    errorCount: errors.length,
    errors,
    checks,
  };
}

/**
 * Strip fenced code blocks and inline code for prose voice linting.
 */
function stripCodeFromMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ');
}

/**
 * Deterministic voice & anti-AI linter against specs/voice.json.
 */
export function lintVoice(rawText, voiceSpec, { register = 'general', skipCode = true } = {}) {
  const findings = [];
  const text = skipCode ? stripCodeFromMarkdown(rawText) : rawText;
  const lower = text.toLowerCase();

  // 1. Banned words (word-boundary match)
  for (const word of voiceSpec.killList.bannedWords) {
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    const matches = text.match(re);
    if (matches) {
      findings.push({
        severity: 'error',
        rule: 'VR7:banned-word',
        match: word,
        count: matches.length,
        message: `Banned AI/marketing word "${word}" (${matches.length}x). Replace with plain operator English.`,
      });
    }
  }

  // 2. Banned openers
  const firstLine = text.trim().split(/\r?\n/)[0]?.toLowerCase() || '';
  for (const opener of voiceSpec.killList.bannedOpeners) {
    if (firstLine.includes(opener)) {
      findings.push({
        severity: 'error',
        rule: 'VR1:banned-opener',
        match: opener,
        message: `Banned chatbot opener "${opener}". Lead with the receipt or claim instead.`,
      });
    }
  }

  // 3. Banned closers
  for (const closer of voiceSpec.killList.bannedClosers) {
    if (lower.includes(closer)) {
      findings.push({
        severity: 'error',
        rule: 'VR7:banned-closer',
        match: closer,
        message: `Banned chatbot closer "${closer}". End on the last fact, file, or one concrete yes/no question.`,
      });
    }
  }

  // 4. Banned filler phrases
  for (const filler of voiceSpec.killList.bannedFiller) {
    if (lower.includes(filler)) {
      findings.push({
        severity: 'error',
        rule: 'VR3:claim-compressor-filler',
        match: filler,
        message: `Claim Compressor filler "${filler}". Cut the throat-clearing and state the claim directly.`,
      });
    }
  }

  // 5. Banned regex patterns (em-dash, it's not X it's Y, exclamation spam)
  for (const bp of voiceSpec.killList.bannedPatterns) {
    const re = new RegExp(bp.pattern, 'gi');
    const matches = text.match(re);
    if (matches) {
      findings.push({
        severity: 'error',
        rule: `VR7:${bp.id}`,
        match: matches[0],
        count: matches.length,
        message: `${bp.reason} (found ${matches.length}x).`,
      });
    }
  }

  // 6. Decorative emoji-per-bullet spam (3+ consecutive bullets starting with non-triage emojis)
  const bulletLines = text.split(/\r?\n/).filter((l) => /^\s*[-*]\s+/.test(l));
  const decorativeEmojiBullets = bulletLines.filter((l) => /^\s*[-*]\s+[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(l) && !/^\s*[-*]\s+(🟢|🟡|🔴|⚠️)/u.test(l));
  if (decorativeEmojiBullets.length >= 3) {
    findings.push({
      severity: 'warning',
      rule: 'VR6:decorative-emoji-bullets',
      count: decorativeEmojiBullets.length,
      message: `Found ${decorativeEmojiBullets.length} bullets starting with decorative emojis. Reserve leading emojis for triage dots (🟢/🟡/🔴) or ⚠️ watchlist items.`,
    });
  }

  // 7. Error register hard-zero emoji rule
  if (register === 'serious-guardrail-error') {
    const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    if (emojiRe.test(text)) {
      findings.push({
        severity: 'error',
        rule: 'VR6:error-no-emoji',
        message: 'Emojis are banned on error messages and guardrail refusals.',
      });
    }
  }

  return {
    ok: findings.filter((f) => f.severity === 'error').length === 0,
    errorCount: findings.filter((f) => f.severity === 'error').length,
    warningCount: findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

/**
 * Deterministic HTML deliverable rubric checker (tokens, layout, print, voice, provenance).
 */
export function lintHtml(html, voiceSpec) {
  const findings = [];

  // Extract visible text (remove style, script, svg, tags)
  const visibleText = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '—');

  const voiceResult = lintVoice(visibleText, voiceSpec, { skipCode: false });
  for (const f of voiceResult.findings) {
    findings.push({ ...f, category: 'voice' });
  }

  // Check semantic token consumption
  if (!html.includes('--color-')) {
    findings.push({
      severity: 'error',
      category: 'tokens',
      rule: 'P3:missing-semantic-tokens',
      message: 'HTML uses no Vera `--color-*` semantic tokens.',
    });
  }

  // Check external CSS links (violates self-contained one-file rule; allow fonts.googleapis.com only)
  const extLinks = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)];
  for (const m of extLinks) {
    const href = m[1];
    if (!href.startsWith('https://fonts.googleapis.com/')) {
      findings.push({
        severity: 'error',
        category: 'delivery',
        rule: 'P7:external-stylesheet',
        match: href,
        message: `External stylesheet "${href}" breaks the self-contained one-file rule. Inline all CSS.`,
      });
    }
  }

  // Check 4px/3px left-border accent collision on rounded elements (Astryx shape-relationships DR4)
  if (/border-left\s*:\s*[3-6]px\s+solid/i.test(html)) {
    findings.push({
      severity: 'warning',
      category: 'shape',
      rule: 'DR4:left-stripe-collision',
      message: 'Found 3-6px solid border-left accent stripe. Prefer integrated full borders + muted badge/header cues on rounded containers.',
    });
  }

  // Check tabular-nums presence whenever tables or KPI classes exist
  const hasNumbersUI = /<table\b|kpi|metric|stat/i.test(html);
  if (hasNumbersUI && !/tabular-nums/i.test(html)) {
    findings.push({
      severity: 'error',
      category: 'typography',
      rule: 'DR3:missing-tabular-nums',
      message: 'Numeric tables/KPIs detected without `font-variant-numeric: tabular-nums`.',
    });
  }

  // Check print styles
  if (!/@media\s+print/i.test(html)) {
    findings.push({
      severity: 'warning',
      category: 'print',
      rule: 'DR5:missing-print-css',
      message: 'Missing `@media print` rules for clean light-mode PDF printing.',
    });
  }

  // Check responsive table overflow if <table> exists
  if (/<table\b/i.test(html) && !/overflow-x\s*:\s*auto/i.test(html)) {
    findings.push({
      severity: 'warning',
      category: 'responsive',
      rule: 'DR7:table-overflow',
      message: 'Tables present without `overflow-x: auto` wrapper for narrow screens.',
    });
  }

  // Check provenance / validation marker on analytical reports
  const isReport = /report-sheet|data-format=["']report-sheet["']/i.test(html);
  if (isReport) {
    if (!/Validated by Vera/i.test(html)) {
      findings.push({
        severity: 'error',
        category: 'provenance',
        rule: 'DR7:missing-validation-stamp',
        message: 'ReportSheet is missing the `Validated by Vera` stamp.',
      });
    }
    if (!/<details\b/i.test(html)) {
      findings.push({
        severity: 'warning',
        category: 'provenance',
        rule: 'DR7:missing-validation-trail',
        message: 'ReportSheet has no collapsible `<details>` validation trail.',
      });
    }
  }

  // Check hardcoded hex colors in inline style="..." attributes (outside SVG & email-safe templates)
  const isEmail = /data-format=["']email-digest["']/i.test(html);
  if (!isEmail) {
    const inlineHex = [...html.replace(/<svg[\s\S]*?<\/svg>/gi, '').matchAll(/style=["'][^"']*#[0-9a-fA-F]{3,8}[^"']*["']/g)];
    if (inlineHex.length > 0) {
      findings.push({
        severity: 'warning',
        category: 'tokens',
        rule: 'P3:inline-hardcoded-hex',
        count: inlineHex.length,
        message: `Found ${inlineHex.length} inline style(s) with hardcoded hex colors. Use CSS custom properties (--color-*) instead.`,
      });
    }
  }

  return {
    ok: findings.filter((f) => f.severity === 'error').length === 0,
    errorCount: findings.filter((f) => f.severity === 'error').length,
    warningCount: findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

/**
 * Deterministic Excalidraw JSON linter.
 */
export function lintExcalidraw(rawJson) {
  const findings = [];
  let doc;
  try {
    doc = JSON.parse(rawJson);
  } catch (err) {
    return { ok: false, errorCount: 1, warningCount: 0, findings: [{ severity: 'error', rule: 'json-parse', message: err.message }] };
  }

  if (doc.type !== 'excalidraw' || !Array.isArray(doc.elements)) {
    findings.push({ severity: 'error', rule: 'excalidraw-envelope', message: 'Missing type: "excalidraw" or elements array.' });
    return { ok: false, errorCount: findings.length, warningCount: 0, findings };
  }

  const byId = new Map(doc.elements.map((e) => [e.id, e]));
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const el of doc.elements) {
    if (el.label !== undefined) {
      findings.push({ severity: 'error', rule: 'diagram:silent-label-prop', id: el.id, message: `Element "${el.id}" uses unsupported "label" property. Use bound text element with containerId instead.` });
    }
    if (el.type === 'text') {
      if (emojiRe.test(el.text || '')) {
        findings.push({ severity: 'error', rule: 'diagram:no-emoji', id: el.id, message: `Text element "${el.id}" contains emoji, which Excalidraw fonts cannot render.` });
      }
      if (typeof el.fontSize === 'number' && el.fontSize < 14) {
        findings.push({ severity: 'warning', rule: 'diagram:min-font-size', id: el.id, message: `Text element "${el.id}" has fontSize ${el.fontSize} (<14px minimum).` });
      }
      if (el.containerId && !byId.has(el.containerId)) {
        findings.push({ severity: 'error', rule: 'diagram:broken-container-ref', id: el.id, message: `Text element "${el.id}" references missing containerId "${el.containerId}".` });
      }
    }
    if (el.type === 'arrow') {
      const firstPt = el.points?.[0];
      if (!firstPt || firstPt[0] !== 0 || firstPt[1] !== 0) {
        findings.push({ severity: 'error', rule: 'diagram:arrow-origin', id: el.id, message: `Arrow "${el.id}" points must start at [0, 0].` });
      }
    }
  }

  return {
    ok: findings.filter((f) => f.severity === 'error').length === 0,
    errorCount: findings.filter((f) => f.severity === 'error').length,
    warningCount: findings.filter((f) => f.severity === 'warning').length,
    findings,
  };
}

/**
 * Drift checker (Astryx INV7): proves generated projections match canonical tokens/specs byte-for-byte.
 */
export function checkDrift(rootDir) {
  const expected = buildAllProjections(rootDir);
  const drifted = [];
  const clean = [];

  for (const [relPath, expectedContent] of Object.entries(expected)) {
    const absPath = path.join(rootDir, relPath);
    if (!fs.existsSync(absPath)) {
      drifted.push({ path: relPath, reason: 'missing on disk' });
      continue;
    }
    const actual = fs.readFileSync(absPath, 'utf8');
    if (actual !== expectedContent) {
      drifted.push({ path: relPath, reason: 'out of sync with canonical tokens/specs (run `vera-ds export`)' });
    } else {
      clean.push(relPath);
    }
  }

  return {
    ok: drifted.length === 0,
    checkedCount: Object.keys(expected).length,
    clean,
    drifted,
  };
}
