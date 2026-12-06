import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex').slice(0, 16);
}

export function generateCss(tokens) {
  const lines = [];
  lines.push('/* AUTO-GENERATED from tokens/vera.tokens.json - do not edit by hand. Run `vera-ds export`. */');
  lines.push('');

  const themeKeys = Object.keys(tokens.themes);
  const defaultTheme = tokens.themes[tokens.defaultTheme];

  const emitVars = (selector, colorMap, extras = []) => {
    lines.push(`${selector} {`);
    for (const ex of extras) lines.push(`  ${ex}`);
    for (const [k, v] of Object.entries(colorMap)) {
      lines.push(`  --color-${k}: ${v};`);
    }
    lines.push('}');
    lines.push('');
  };

  // Root defaults (vera light + spacing + radius + typography + elevation)
  const rootExtras = [
    'color-scheme: light;',
    `--font-display: ${defaultTheme.fontDisplay};`,
    `--font-body: ${defaultTheme.fontBody};`,
    `--font-editorial: ${tokens.typography.families.editorial};`,
    `--font-mono: ${tokens.typography.families.mono};`,
    '--density-scale: 1;',
  ];
  for (const [step, remVal] of Object.entries(tokens.spacing.scale)) {
    rootExtras.push(`--spacing-${step}: calc(${remVal} * var(--density-scale));`);
  }
  rootExtras.push(`--gap-local: ${tokens.spacing.groupingTiers.localGap};`);
  rootExtras.push(`--gap-group: ${tokens.spacing.groupingTiers.groupGap};`);
  rootExtras.push(`--gap-section: ${tokens.spacing.groupingTiers.sectionGap};`);
  for (const [rk, rv] of Object.entries(tokens.radius)) {
    rootExtras.push(`--radius-${rk}: ${rv};`);
  }
  for (const [ek, ev] of Object.entries(tokens.elevation.light)) {
    rootExtras.push(`--shadow-${ek}: ${ev};`);
  }
  // Legacy org.yaml compatibility aliases
  rootExtras.push('--accent: var(--color-accent);');
  rootExtras.push('--accent-2: var(--color-accent-secondary);');
  rootExtras.push('--ink: var(--color-text-primary);');
  rootExtras.push('--paper: var(--color-background-body);');
  rootExtras.push('--surface: var(--color-background-surface);');
  rootExtras.push('--line: var(--color-border);');
  rootExtras.push('--good: var(--color-text-success);');
  rootExtras.push('--warn: var(--color-text-warning);');
  rootExtras.push('--risk: var(--color-text-error);');

  emitVars(':root, html[data-preset="vera"][data-theme="light"]', defaultTheme.colors.light, rootExtras);

  // Dark default
  const darkElev = Object.entries(tokens.elevation.dark).map(([k, v]) => `--shadow-${k}: ${v};`);
  emitVars('html[data-theme="dark"], html[data-preset="vera"][data-theme="dark"]', defaultTheme.colors.dark, [
    'color-scheme: dark;',
    ...darkElev,
  ]);

  // Other theme presets
  for (const key of themeKeys) {
    if (key === tokens.defaultTheme) continue;
    const th = tokens.themes[key];
    emitVars(`html[data-preset="${key}"], html[data-preset="${key}"][data-theme="light"]`, th.colors.light, [
      'color-scheme: light;',
      `--font-display: ${th.fontDisplay};`,
      `--font-body: ${th.fontBody};`,
      ...Object.entries(tokens.elevation.light).map(([k, v]) => `--shadow-${k}: ${v};`),
    ]);
    emitVars(`html[data-preset="${key}"][data-theme="dark"]`, th.colors.dark, [
      'color-scheme: dark;',
      `--font-display: ${th.fontDisplay};`,
      `--font-body: ${th.fontBody};`,
      ...darkElev,
    ]);
  }

  // Density modes (INV9)
  for (const [dKey, mult] of Object.entries(tokens.spacing.densityMultipliers)) {
    lines.push(`html[data-density="${dKey}"] { --density-scale: ${mult}; }`);
  }
  lines.push('');

  // Print contract
  lines.push('@media print {');
  lines.push('  html, body { background: #FFFFFF !important; color: #151821 !important; color-scheme: light; }');
  lines.push('  .v-no-print { display: none !important; }');
  lines.push('  .v-section, .v-card, .v-table-wrap { break-inside: avoid; }');
  lines.push('}');
  lines.push('');

  // Forced-colors mode (Astryx INV11)
  lines.push('@media (forced-colors: active) {');
  lines.push('  .v-pill, .v-badge, .v-banner { border: 1px solid CanvasText !important; }');
  lines.push('}');
  lines.push('');

  return lines.join('\n');
}

export function generateDtcg(tokens) {
  const light = tokens.themes[tokens.defaultTheme].colors.light;
  const dark = tokens.themes[tokens.defaultTheme].colors.dark;
  const colorGroup = {};
  for (const [k, v] of Object.entries(light)) {
    colorGroup[k] = {
      $type: 'color',
      $value: v,
      $extensions: { 'vera.dark': dark[k] },
    };
  }
  const spacingGroup = {};
  for (const [k, v] of Object.entries(tokens.spacing.scale)) {
    spacingGroup[k] = { $type: 'dimension', $value: v };
  }
  const radiusGroup = {};
  for (const [k, v] of Object.entries(tokens.radius)) {
    radiusGroup[k] = { $type: 'dimension', $value: v };
  }
  const typeGroup = {};
  for (const [k, spec] of Object.entries(tokens.typography.scale)) {
    typeGroup[k] = {
      $type: 'typography',
      $value: {
        fontFamily: k === 'code' ? tokens.typography.families.mono : (k === 'display' || k === 'h1' || k === 'h2' || k === 'kpi' ? tokens.typography.families.display : tokens.typography.families.body),
        fontSize: spec.fontSize,
        fontWeight: spec.fontWeight,
        lineHeight: spec.lineHeight,
        letterSpacing: spec.letterSpacing,
      },
    };
  }

  return JSON.stringify({
    $schema: 'https://tr.designtokens.org/format/',
    $description: tokens.description,
    color: colorGroup,
    spacing: spacingGroup,
    radius: radiusGroup,
    typography: typeGroup,
  }, null, 2) + '\n';
}

export function generateTailwindV4(tokens) {
  const light = tokens.themes[tokens.defaultTheme].colors.light;
  const lines = [
    '/* AUTO-GENERATED from tokens/vera.tokens.json - Tailwind v4 @theme projection */',
    '@theme {',
    '  --font-display: var(--font-display);',
    '  --font-sans: var(--font-body);',
    '  --font-serif: var(--font-editorial);',
    '  --font-mono: var(--font-mono);',
  ];
  for (const k of Object.keys(light)) {
    lines.push(`  --color-${k}: var(--color-${k});`);
  }
  for (const k of Object.keys(tokens.radius)) {
    lines.push(`  --radius-${k}: var(--radius-${k});`);
  }
  for (const k of Object.keys(tokens.spacing.scale)) {
    lines.push(`  --spacing-${k}: var(--spacing-${k});`);
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

export function generateOfficeTokens(tokens) {
  const veraLight = tokens.themes.vera.colors.light;
  return JSON.stringify({
    _generated: 'AUTO-GENERATED from tokens/vera.tokens.json. Run `vera-ds export` to update.',
    version: tokens.version,
    brand: tokens.brand,
    palette: {
      canvas: veraLight['background-body'],
      surface: veraLight['background-surface'],
      mutedSurface: veraLight['background-muted'],
      ink: veraLight['text-primary'],
      inkSecondary: veraLight['text-secondary'],
      inkSupporting: veraLight['text-supporting'],
      accent: veraLight.accent,
      accentMuted: veraLight['accent-muted'],
      onAccent: veraLight['on-accent'],
      accentSecondary: veraLight['accent-secondary'],
      accentSecondaryMuted: veraLight['accent-secondary-muted'],
      border: veraLight.border,
      borderEmphasized: veraLight['border-emphasized'],
      status: {
        info: { strong: veraLight.info, onStrong: veraLight['on-info'], muted: veraLight['info-muted'], onMuted: veraLight['on-info-muted'], text: veraLight['text-info'], border: veraLight['border-info'] },
        success: { strong: veraLight.success, onStrong: veraLight['on-success'], muted: veraLight['success-muted'], onMuted: veraLight['on-success-muted'], text: veraLight['text-success'], border: veraLight['border-success'] },
        warning: { strong: veraLight.warning, onStrong: veraLight['on-warning'], muted: veraLight['warning-muted'], onMuted: veraLight['on-warning-muted'], text: veraLight['text-warning'], border: veraLight['border-warning'] },
        error: { strong: veraLight.error, onStrong: veraLight['on-error'], muted: veraLight['error-muted'], onMuted: veraLight['on-error-muted'], text: veraLight['text-error'], border: veraLight['border-error'] },
      },
      dataSeries: [
        veraLight['data-1'], veraLight['data-2'], veraLight['data-3'],
        veraLight['data-4'], veraLight['data-5'], veraLight['data-6'],
      ],
      dataTotal: veraLight['data-total'],
      dataNeutral: veraLight['data-neutral'],
    },
    typography: {
      officeFamilies: tokens.typography.officeFamilies,
      points: Object.fromEntries(
        Object.entries(tokens.typography.scale).map(([k, v]) => [k, { pt: v.pt, weight: v.fontWeight, role: v.role }])
      ),
    },
    docxLayout: tokens.layout.docx,
    xlsx: tokens.domainMappings.xlsx,
    excalidraw: tokens.domainMappings.excalidraw,
  }, null, 2) + '\n';
}

export function generateDesignMd(tokens) {
  const c = tokens.themes.vera.colors.light;
  // Strictly compliant with @google/design.md 0.3.0 schema (0 errors, 0 warnings):
  // - canonical 8 sections in order
  // - quoted hex strings & negative letterSpacing
  // - every color referenced by at least one component (zero orphaned-tokens)
  // - every component textColor/backgroundColor pair >= 4.5:1 WCAG AA
  return `---
version: alpha
name: Vera Design System
description: Warm editorial clarity meets operator rigor across chat, HTML reports, office documents, slide decks, and diagrams.
colors:
  primary: "${c['text-primary']}"
  secondary: "${c['text-secondary']}"
  supporting: "${c['text-supporting']}"
  accent: "${c.accent}"
  accent-muted: "${c['accent-muted']}"
  on-accent-muted: "${c['on-accent-muted']}"
  accent-secondary: "${c['accent-secondary']}"
  accent-secondary-muted: "${c['accent-secondary-muted']}"
  on-accent-secondary-muted: "${c['on-accent-secondary-muted']}"
  neutral: "${c['background-body']}"
  surface: "${c['background-surface']}"
  surface-muted: "${c['background-muted']}"
  info: "${c.info}"
  info-muted: "${c['info-muted']}"
  on-info-muted: "${c['on-info-muted']}"
  success: "${c.success}"
  success-muted: "${c['success-muted']}"
  on-success-muted: "${c['on-success-muted']}"
  warning: "${c.warning}"
  warning-muted: "${c['warning-muted']}"
  on-warning-muted: "${c['on-warning-muted']}"
  error: "${c.error}"
  error-muted: "${c['error-muted']}"
  on-error-muted: "${c['on-error-muted']}"
  on-strong: "${c['on-accent']}"
typography:
  display:
    fontFamily: Bricolage Grotesque
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  h1:
    fontFamily: Bricolage Grotesque
    fontSize: 1.75rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  h2:
    fontFamily: Bricolage Grotesque
    fontSize: 1.25rem
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.015em"
  body-md:
    fontFamily: Figtree
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Figtree
    fontSize: 0.75rem
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.04em"
  code:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 18px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
components:
  page-canvas:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    padding: 24px
  report-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.xl}"
    padding: 24px
  meta-row:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.md}"
    padding: 12px
  caption-block:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.supporting}"
    padding: 8px
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.md}"
    padding: 12px
  button-secondary:
    backgroundColor: "{colors.accent-secondary}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.md}"
    padding: 12px
  badge-accent:
    backgroundColor: "{colors.accent-muted}"
    textColor: "{colors.on-accent-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-teal:
    backgroundColor: "{colors.accent-secondary-muted}"
    textColor: "{colors.on-accent-secondary-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-info:
    backgroundColor: "{colors.info-muted}"
    textColor: "{colors.on-info-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-info-strong:
    backgroundColor: "{colors.info}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-success:
    backgroundColor: "{colors.success-muted}"
    textColor: "{colors.on-success-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-success-strong:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-warning:
    backgroundColor: "{colors.warning-muted}"
    textColor: "{colors.on-warning-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-warning-strong:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-error:
    backgroundColor: "{colors.error-muted}"
    textColor: "{colors.on-error-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-error-strong:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-strong}"
    rounded: "{rounded.full}"
    padding: 6px
---

## Overview

Vera Design System unifies how Vera thinks, writes, and presents work across every output channel: chat replies, self-contained HTML reports, operational consoles, Word memos, PDFs, Excel models, 16:9 slide decks, email digests, enablement kits, Excalidraw diagrams, and editorial essays. Modeled on Meta's Astryx architecture, one canonical token and rule vocabulary governs both humans and AI agents.

## Colors

Every semantic color follows Astryx INV10-INV14: property-first names, WCAG 4.5:1+ text contrast, and surface-specific status triplets (strong fill, muted pill, and default-surface text/border).

- **Neutral canvas (#FBFAF7) & Surface (#FFFFFF):** Warm editorial light paper by default. Dark mode and org overrides swap via CSS custom properties in \`dist/vera-tokens.css\` without editing templates.
- **Primary ink (#151821) & Secondary (#434B5B):** High-contrast ink built for dense analytical tables and long-form memos.
- **Accent (#465BD1) & Secondary Teal (#0E7C73):** Derived from Vera's periwinkle-and-aqua mark, contrast-tuned to clear 4.5:1 against white.
- **Status triplets (Info / Success / Warning / Error):** Always paired with non-color cues (labels, icons, or triage dots). Never reuse one hex for both solid badges and inline text.

## Typography

- **Display & headings:** Bricolage Grotesque (sentence case always, never Title Case).
- **Body & UI:** Figtree (with system-ui fallback for zero-dependency offline renders; Calibri in DOCX/XLSX/PPTX).
- **Data & code:** JetBrains Mono and mandatory \`font-variant-numeric: tabular-nums\` on every KPI, delta, and table column.
- **Line measure:** Constrain narrative prose to 60-68ch for comfortable reading.

## Layout

Frame-first composition: select one of Vera's 14 canonical format archetypes before writing content. Space precedes containment using a \`rem\` spacing ramp (\`--spacing-1\` through \`--spacing-12\`) scaled by \`--density-scale\` (\`compact: 0.85\`, \`default: 1.0\`, \`roomy: 1.15\`). Local gap < group gap < section gap. Dense data uses edge-to-edge KPI strips and horizontal tables, never card-in-card nesting.

## Elevation & Depth

Quiet elevation in light mode (\`--shadow-low\` / \`--shadow-med\`), with one edge language leading (defined hairline border OR subtle lift, never heavy drop shadows). In dark mode, surfaces separate via a 1px translucent top inset rim. Print mode forces pure white paper with crisp ink rules.

## Shapes

Concentric corner geometry across nesting tiers: \`18px\` page sheets, \`12px\` containers, \`8px\` interactive controls, \`6px\` inner elements, and \`9999px\` status pills. Accents integrate into the full surface border rather than placing thick 4px left-border stripes against rounded corners.

## Components

Every quantitative deliverable combines four signature structural components:

1. **Provenance bar:** Source system, time window, snapshot timestamp, and confidence level (Meaningful | Directional | Insufficient).
2. **KPI strip:** Edge-to-edge divider row with tabular numerals and inline proportion deltas.
3. **Chart/table + paired takeaway:** Normalized \`--bar-max\` bars or right-aligned tables directly paired with a declarative claim citing visible numbers.
4. **Validated by Vera trail:** Collapsible \`<details>\` receipt recording checks run without cluttering the executive readout.

## Do's and Don'ts

**Do**

- Run \`vera-ds build "<idea>"\` to pick the format, voice register, and starter template before drafting.
- Lead with a declarative so-what headline sized against the whole book or target.
- Pass every analytical sentence through the 3-way Claim Compressor (fact with number/entity, evidence-backed directional claim, or imperative directive).
- Run \`vera-ds check <file>\` and visually inspect rendered HTML, DOCX, PDF, and XLSX outputs before delivery.

**Don't**

- Never start a report or deck from a blank canvas or use a centered marketing hero over data.
- Never use banned AI buzzwords (\`delve\`, \`leverage\`, \`robust\`, \`seamless\`, \`ecosystem\`), em-dashes, chatbot openers/closers, or "it's not X, it's Y" rhetoric.
- Never put cheerful emojis or wit on tool errors, guardrail refusals, formal documents, or Excalidraw text.
- Never dump >6 multi-column numbers into chat; graduate to a self-contained HTML ReportSheet and summarize 3-4 bullets in chat.
`;
}

export function generateAgentsBlock(tokens, voice, formats, principles) {
  const formatIds = formats.formats.map((f) => f.id).join(', ');
  const body = `Vera Design System is installed in this workspace via \`vera-ds\` (modeled on meta/astryx).
One canonical system governs voice, tokens, documents, and multi-format content creation.

WORKFLOW - start every deliverable from a format archetype, never from scratch:
1. \`vera-ds build "<what you are making>"\` - returns format (${formatIds}), voice register, template path, and non-negotiable checks.
2. \`vera-ds template <name> <out-path>\` - scaffold from the canonical template; keep its frame, spacing, and token layer; replace content only.
3. \`vera-ds voice <register>\` & \`vera-ds tokens --group status\` - read exact rules before writing copy or styling.
4. \`vera-ds check <file>\` - deterministic voice + anti-AI + token + HTML/Excalidraw lint before delivery.
5. \`vera-ds review <file>\` - evidence-first 3-state rubric (good | needs work | not inspected; never turn missing evidence into a pass).

NON-NEGOTIABLE RULES:
- Voice: direct, claim-first, proportion in headline, sentence-case headings, Claim Compressor 3-way sentence test, zero em-dashes, zero banned AI words/openers/closers, zero emojis on errors/guardrails/formal docs.
- Visual/Document: light-first default, semantic tokens only (\`--color-<property>-<role>\`, INV11 3-surface status roles), \`rem\` spacing scaled by \`--density-scale\`, concentric radii (no 4px left-stripes on rounded cards), \`tabular-nums\` on every number, normalized \`--bar-max\`, every chart/table paired with a takeaway.
- Truthfulness: stamp Source, Window, Snapshot, Confidence (Meaningful | Directional | Insufficient), and a collapsible \`Validated by Vera\` trail. Recalculate XLSX formulas via LibreOffice (0 errors). Visually QA rendered HTML/PDF/DOCX.
- Chat vs Artifact: <= 1,500 chars in chat; graduate to self-contained single-file HTML whenever >6 numbers span multiple columns.
`;
  const digest = sha256(body);
  return `<!-- VERA-DS:START -->\n<!-- vera-ds-managed sha256:${digest} version:${tokens.version} -->\n${body}<!-- VERA-DS:END -->\n`;
}

export function generateSkillDraft(tokens, voice, formats, principles) {
  const block = generateAgentsBlock(tokens, voice, formats, principles);
  return `---
name: vera-design-system
description: "Use when Vera creates any report, doc, deck, sheet, diagram, or styled copy. Enforces Vera tokens, voice, and 14 format contracts."
---

# Vera Design System (Draft - Install Only After Explicit Approval)

${block}
## Quick commands

\`\`\`bash
vera-ds build "weekly pipeline forecast for leadership"
vera-ds docs principles --dense
vera-ds format --list
vera-ds voice --kill-list
vera-ds check path/to/output.html
vera-ds check --tokens --drift
\`\`\`
`;
}

export function buildAllProjections(rootDir) {
  const tokens = JSON.parse(fs.readFileSync(path.join(rootDir, 'tokens/vera.tokens.json'), 'utf8'));
  const voice = JSON.parse(fs.readFileSync(path.join(rootDir, 'specs/voice.json'), 'utf8'));
  const formats = JSON.parse(fs.readFileSync(path.join(rootDir, 'specs/formats.json'), 'utf8'));
  const principles = JSON.parse(fs.readFileSync(path.join(rootDir, 'specs/principles.json'), 'utf8'));

  return {
    'dist/vera-tokens.css': generateCss(tokens),
    'dist/tokens.dtcg.json': generateDtcg(tokens),
    'dist/tailwind-theme.css': generateTailwindV4(tokens),
    'dist/office-tokens.json': generateOfficeTokens(tokens),
    'DESIGN.md': generateDesignMd(tokens),
    'dist/AGENTS-BLOCK.md': generateAgentsBlock(tokens, voice, formats, principles),
    'dist/SKILL-DRAFT.md': generateSkillDraft(tokens, voice, formats, principles),
  };
}

export function writeAllProjections(rootDir) {
  const projections = buildAllProjections(rootDir);
  const written = [];
  for (const [relPath, content] of Object.entries(projections)) {
    const absPath = path.join(rootDir, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, content, 'utf8');
    written.push({ path: relPath, bytes: Buffer.byteLength(content, 'utf8') });
  }
  return written;
}
