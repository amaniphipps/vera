#!/usr/bin/env node
/**
 * vera-ds - Agent-ready CLI for the Vera Design System.
 * Modeled on meta/astryx: one deterministic command surface for humans and AI agents.
 * Supports --detail brief|compact|full, --dense, and --json across every read command.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio } from '../lib/contrast.mjs';
import { writeAllProjections, generateAgentsBlock } from '../lib/exporters.mjs';
import { validateTokens, lintVoice, lintHtml, lintExcalidraw, checkDrift } from '../lib/linters.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function loadJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const TOKENS = loadJson('tokens/vera.tokens.json');
const VOICE = loadJson('specs/voice.json');
const FORMATS = loadJson('specs/formats.json');
const PRINCIPLES = loadJson('specs/principles.json');
const RUBRIC = loadJson('specs/rubric.json');

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const key = a.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--') && ['detail', 'theme', 'group', 'format', 'register', 'out', 'target'].includes(key)) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(a);
    }
  }
  return { cmd: positional[0] || 'help', args: positional.slice(1), flags };
}

function out(data, isJson) {
  if (isJson) {
    console.log(JSON.stringify(data, null, 2));
  } else if (typeof data === 'string') {
    console.log(data);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}

function routeBuildIntent(idea) {
  const q = idea.toLowerCase();
  const routes = [
    { id: 'error-state', score: 0, kw: ['error', 'fail', 'blocked', 'guardrail', 'refusal', 'incident', 'permission', 'outage'] },
    { id: 'intro', score: 0, kw: ['intro', 'introduce', 'welcome', 'onboard', 'who are you', 'new channel', 'first time'] },
    { id: 'slide-deck', score: 0, kw: ['deck', 'slide', 'slides', 'pptx', 'powerpoint', 'board', 'qbr', 'pitch', 'presentation', 'keynote'] },
    { id: 'xlsx-model', score: 0, kw: ['excel', 'xlsx', 'spreadsheet', 'workbook', 'model', 'calculator', 'commission', 'budget', 'formula', 'financial model'] },
    { id: 'docx-memo', score: 0, kw: ['docx', 'word', 'memo', 'proposal', 'policy', 'rfp', 'redline', 'contract', 'letter'] },
    { id: 'pdf-brief', score: 0, kw: ['pdf', 'handout', 'print', 'printable', 'signed', 'fixed layout'] },
    { id: 'email-digest', score: 0, kw: ['email', 'digest', 'monday', 'morning brief', 'inbox', 'weekly digest', 'canvas'] },
    { id: 'enablement', score: 0, kw: ['enablement', 'solution brief', 'one-pager', 'one pager', 'demo setup', 'talk track', 'rollout kit', 'launch kit', 'battlecard'] },
    { id: 'diagram', score: 0, kw: ['diagram', 'excalidraw', 'architecture', 'flowchart', 'sequence', 'workflow map', 'mockup', 'visual', 'svg'] },
    { id: 'editorial', score: 0, kw: ['newsletter', 'essay', 'blog', 'linkedin', 'article', 'release note', 'post', 'retrospective', 'substack'] },
    { id: 'compare-brief', score: 0, kw: ['compare', 'comparison', 'win/loss', 'win-loss', 'versus', 'vs', 'cohort', 'tradeoff', 'diagnostic'] },
    { id: 'app-shell', score: 0, kw: ['dashboard', 'console', 'interactive', 'explorer', 'app', 'filterable', 'inspector', 'monitor'] },
    { id: 'report-sheet', score: 0, kw: ['report', 'forecast', 'pipeline', 'arr', 'recap', 'funnel', 'analysis', 'roll-forward', 'metrics', 'vertical', 'deep dive'] },
    { id: 'chat', score: 0, kw: ['chat', 'slack', 'telegram', 'dm', 'reply', 'thread', 'quick answer', 'dispatch', 'status update'] },
  ];

  for (const r of routes) {
    for (const k of r.kw) {
      if (q.includes(k)) r.score += k.includes(' ') ? 3 : 2;
    }
  }
  routes.sort((a, b) => b.score - a.score);
  const top = routes[0].score > 0 ? routes[0].id : 'report-sheet';
  const scoredAlts = routes.filter((r) => r.id !== top && r.score > 0).map((r) => r.id);
  const fallbackAlts = ['report-sheet', 'compare-brief', 'chat'].filter((id) => id !== top);
  const altIds = [...new Set([...scoredAlts, ...fallbackAlts])].slice(0, 2);
  const fmt = FORMATS.formats.find((f) => f.id === top);
  const primaryRegId = fmt.voiceRegister.split('|')[0].trim();
  const reg = VOICE.registers.find((r) => r.id === primaryRegId) || VOICE.registers[0];

  return {
    idea,
    recommendedFormat: fmt.id,
    formatName: fmt.name,
    category: fmt.category,
    fileExt: fmt.fileExt,
    template: fmt.template,
    voiceRegister: reg.id,
    voiceStructure: reg.structure,
    emojiPosture: reg.emojiPosture,
    layout: fmt.layout,
    budget: fmt.budget,
    alternatives: altIds,
    nextCommands: [
      `vera-ds format ${fmt.id} --detail full`,
      `vera-ds voice ${reg.id}`,
      fmt.template.endsWith('.html') || fmt.template.endsWith('.excalidraw')
        ? `vera-ds template ${path.basename(fmt.template, path.extname(fmt.template))} ./output${path.extname(fmt.template)}`
        : `cat ${fmt.template}`,
      `vera-ds check ./output${fmt.template.endsWith('.html') ? '.html' : '.md'}`,
    ],
  };
}

function cmdHelp(isJson) {
  const commands = [
    { cmd: 'build "<idea>"', desc: 'Route any content request to the right format, voice register, template, and checks' },
    { cmd: 'docs [topic]', desc: 'Read design system docs (--dense, --detail brief|compact|full, --index, --json)' },
    { cmd: 'format [<id>|--list]', desc: 'Inspect any of the 14 content creation formats and their layout/QA contracts' },
    { cmd: 'voice [<register>|--list|--kill-list]', desc: 'Read voice anchors, registers, emoji grammar, Claim Compressor, and kill list' },
    { cmd: 'tokens [--theme vera|neutral|stone] [--group ...]', desc: 'Inspect semantic tokens with light/dark values and contrast' },
    { cmd: 'template [<name>|--list] [out-path]', desc: 'List or scaffold a starter template (never start from scratch)' },
    { cmd: 'check [<file> | --tokens | --drift | --templates]', desc: 'Deterministic linter for voice, anti-AI rules, HTML, Excalidraw, WCAG contrast, and drift' },
    { cmd: 'review <file>', desc: 'Evidence-first 3-state rubric (good | needs work | not inspected) + automated pre-scan' },
    { cmd: 'export', desc: 'Regenerate CSS, DTCG, Tailwind v4, Office JSON, DESIGN.md, and agent blocks from canonical source' },
    { cmd: 'init [--target AGENTS.md]', desc: 'Print or inject the SHA-managed Vera Design System agent block into a project' },
  ];
  if (isJson) return out({ version: TOKENS.version, commands }, true);
  const lines = [
    `vera-ds v${TOKENS.version} - Vera Design System CLI (one system for humans and agents)`,
    '',
    'Commands:',
    ...commands.map((c) => `  vera-ds ${c.cmd.padEnd(46)} ${c.desc}`),
    '',
    'Options: --detail brief|compact|full  --dense  --json',
  ];
  out(lines.join('\n'), false);
}

function cmdBuild(args, flags) {
  const idea = args.join(' ').trim();
  if (!idea) {
    console.error('Usage: vera-ds build "<what you are making>"');
    process.exit(1);
  }
  const res = routeBuildIntent(idea);
  if (flags.json) return out(res, true);
  out([
    `Format:    ${res.formatName} (${res.recommendedFormat}, .${res.fileExt})`,
    `Template:  ${res.template}`,
    `Voice:     ${res.voiceRegister} - ${res.emojiPosture}`,
    `Layout:    ${res.layout}`,
    `Budget:    ${res.budget}`,
    `Structure: ${res.voiceStructure}`,
    `Also see:  ${res.alternatives.join(', ')}`,
    '',
    'Next:',
    ...res.nextCommands.map((c) => `  ${c}`),
  ].join('\n'), false);
}

function cmdDocs(args, flags) {
  const topics = {
    principles: { title: 'Design Principles & Astryx Lineage', file: null },
    tokens: { title: 'Token Architecture (INV1-INV14)', file: 'docs/specs/tokens-architecture.md' },
    voice: { title: 'Voice & Tone Contract (VR1-VR10)', file: 'docs/specs/voice-and-tone.md' },
    visual: { title: 'Visual & Document Design (DR1-DR8)', file: 'docs/specs/visual-and-document-design.md' },
    formats: { title: 'All 14 Content Formats', file: 'docs/specs/content-formats.md' },
    'is-my-output-good': { title: 'Evidence-First Quality Rubric', file: null },
    agents: { title: 'Working with Humans & AI Agents', file: 'docs/specs/working-with-agents.md' },
  };
  const topic = args[0];
  if (!topic) {
    const list = Object.entries(topics).map(([id, t]) => ({ id, title: t.title }));
    if (flags.json) return out(list, true);
    return out('Topics:\n' + list.map((t) => `  ${t.id.padEnd(20)} ${t.title}`).join('\n'), false);
  }
  if (!topics[topic]) {
    console.error(`Unknown doc topic "${topic}". Run \`vera-ds docs\` to list topics.`);
    process.exit(1);
  }
  if (topic === 'principles') {
    if (flags.json) return out(PRINCIPLES, true);
    if (flags.dense || flags.detail === 'brief') {
      return out([
        'VERA-DS PRINCIPLES (dense):',
        ...PRINCIPLES.rules.map((r) => `  ${r.id}: ${r.short}`),
        'ANTI-PATTERNS:',
        ...PRINCIPLES.antiPatterns.map((a) => `  x ${a.pattern} -> ${a.fix}`),
      ].join('\n'), false);
    }
    return out([
      '# Vera Design System Principles',
      '',
      ...PRINCIPLES.rules.map((r) => `- **${r.id} (${r.short}):** ${r.detail}`),
      '',
      '## Anti-Patterns',
      ...PRINCIPLES.antiPatterns.map((a) => `- Avoid: ${a.pattern}\n  Fix:   ${a.fix}`),
    ].join('\n'), false);
  }
  if (topic === 'is-my-output-good') {
    if (flags.json) return out(RUBRIC, true);
    return out([
      `# ${RUBRIC.title}`,
      RUBRIC.summary,
      `States: ${RUBRIC.states.join(' | ')}`,
      `Hard rule: ${RUBRIC.hardRule}`,
      '',
      ...RUBRIC.categories.map((c) => `- ${c.name} (${c.id}): ${c.whatGoodMeans}`),
    ].join('\n'), false);
  }

  const md = fs.readFileSync(path.join(ROOT, topics[topic].file), 'utf8');
  if (flags.index) {
    const headings = md.split('\n').filter((l) => /^#{1,3}\s+/.test(l));
    return out(flags.json ? headings : headings.join('\n'), !!flags.json);
  }
  if (flags.detail === 'brief' || flags.dense) {
    const lines = md.split('\n').filter((l) => /^#{1,3}\s+|^-\s+\*\*/.test(l));
    return out(flags.json ? lines : lines.join('\n'), !!flags.json);
  }
  out(flags.json ? { topic, content: md } : md, !!flags.json);
}

function cmdFormat(args, flags) {
  const id = args[0];
  if (!id || flags.list) {
    const rows = FORMATS.formats.map((f) => ({ id: f.id, name: f.name, category: f.category, ext: f.fileExt, register: f.voiceRegister }));
    if (flags.json) return out(rows, true);
    return out(rows.map((r) => `  ${r.id.padEnd(15)} ${r.category.padEnd(17)} .${r.ext.padEnd(11)} ${r.name}`).join('\n'), false);
  }
  const fmt = FORMATS.formats.find((f) => f.id === id);
  if (!fmt) {
    console.error(`Unknown format "${id}". Run \`vera-ds format --list\`.`);
    process.exit(1);
  }
  if (flags.json) return out(fmt, true);
  if (flags.detail === 'brief') {
    return out(`${fmt.id}: ${fmt.name} (.${fmt.fileExt}) | register=${fmt.voiceRegister} | template=${fmt.template}`, false);
  }
  const lines = [
    `${fmt.name} (${fmt.id})`,
    `Category: ${fmt.category} | File: .${fmt.fileExt} | Register: ${fmt.voiceRegister}`,
    `Template: ${fmt.template}`,
    `When:     ${fmt.when}`,
    `Layout:   ${fmt.layout}`,
    `Budget:   ${fmt.budget}`,
    '',
    'Presentation rules:',
    ...fmt.presentationRules.map((r) => `  - ${r}`),
    '',
    'QA checks: ' + fmt.qaChecks.join(' · '),
  ];
  out(lines.join('\n'), false);
}

function cmdVoice(args, flags) {
  if (flags['kill-list']) {
    if (flags.json) return out(VOICE.killList, true);
    return out([
      'Banned words:   ' + VOICE.killList.bannedWords.join(', '),
      'Banned openers: ' + VOICE.killList.bannedOpeners.join(' | '),
      'Banned closers: ' + VOICE.killList.bannedClosers.join(' | '),
      'Banned filler:  ' + VOICE.killList.bannedFiller.join(' | '),
      'Patterns:       ' + VOICE.killList.bannedPatterns.map((p) => `${p.id} (${p.reason})`).join(' | '),
    ].join('\n'), false);
  }
  const regId = args[0];
  if (!regId || flags.list) {
    if (flags.json) return out(VOICE, true);
    const lines = [
      `Vera Voice: ${VOICE.summary}`,
      '',
      'Anchors:',
      ...VOICE.anchors.map((a) => `  ${a.id} ${a.name}: ${a.rule}`),
      '',
      'Registers (`vera-ds voice <id>` for full before/after):',
      ...VOICE.registers.map((r) => `  ${r.id.padEnd(24)} ${r.name} - ${r.when}`),
    ];
    return out(lines.join('\n'), false);
  }
  const reg = VOICE.registers.find((r) => r.id === regId);
  if (!reg) {
    console.error(`Unknown voice register "${regId}". Run \`vera-ds voice --list\`.`);
    process.exit(1);
  }
  if (flags.json) return out(reg, true);
  out([
    `${reg.name} (${reg.id})`,
    `When:      ${reg.when}`,
    `Structure: ${reg.structure}`,
    `Emoji:     ${reg.emojiPosture}`,
    '',
    'DON\'T (default AI):',
    `  ${reg.before}`,
    '',
    'DO (Vera):',
    ...reg.after.split('\n').map((l) => `  ${l}`),
  ].join('\n'), false);
}

function cmdTokens(flags) {
  const themeName = flags.theme || TOKENS.defaultTheme;
  const theme = TOKENS.themes[themeName];
  if (!theme) {
    console.error(`Unknown theme "${themeName}". Choose: ${Object.keys(TOKENS.themes).join(', ')}`);
    process.exit(1);
  }
  const group = flags.group || 'all';
  const light = theme.colors.light;
  const dark = theme.colors.dark;

  const filterKey = (k) => {
    if (group === 'all') return true;
    if (group === 'surface') return k.startsWith('background-') || k.startsWith('border') || k === 'track' || k.startsWith('overlay-');
    if (group === 'text') return k.startsWith('text-') || k.startsWith('on-');
    if (group === 'status') return /^(info|success|warning|error|on-(info|success|warning|error)|text-(info|success|warning|error)|icon-(info|success|warning|error)|border-(info|success|warning|error))/.test(k);
    if (group === 'data') return k.startsWith('data-');
    return true;
  };

  const rows = Object.keys(light).filter(filterKey).map((k) => ({
    token: `--color-${k}`,
    light: light[k],
    dark: dark[k],
    contrastOnSurfaceLight: k.startsWith('text-') || k.startsWith('border-') || k.startsWith('icon-') ? contrastRatio(light[k], light['background-surface']) : null,
  }));

  if (flags.json) {
    return out({ theme: themeName, group, spacing: TOKENS.spacing, radius: TOKENS.radius, colors: rows }, true);
  }
  const lines = [
    `Theme: ${theme.label} (${themeName}) | Group: ${group}`,
    ...rows.map((r) => `  ${r.token.padEnd(32)} light=${r.light.padEnd(28)} dark=${r.dark.padEnd(28)}${r.contrastOnSurfaceLight ? ` AA=${r.contrastOnSurfaceLight}:1` : ''}`),
  ];
  out(lines.join('\n'), false);
}

function cmdTemplate(args, flags) {
  const dir = path.join(ROOT, 'templates');
  const files = fs.readdirSync(dir).sort();
  const name = args[0];
  if (!name || flags.list) {
    const items = files.map((f) => ({ name: path.basename(f, path.extname(f)), file: `templates/${f}` }));
    if (flags.json) return out(items, true);
    return out('Starter templates:\n' + items.map((i) => `  ${i.name.padEnd(26)} ${i.file}`).join('\n'), false);
  }
  const match = files.find((f) => f === name || path.basename(f, path.extname(f)) === name);
  if (!match) {
    console.error(`Unknown template "${name}". Run \`vera-ds template --list\`.`);
    process.exit(1);
  }
  const src = fs.readFileSync(path.join(dir, match), 'utf8');
  const outPath = args[1];
  if (outPath) {
    const absOut = path.resolve(outPath);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    let content = src;
    if (flags.theme && match.endsWith('.html')) {
      content = content.replace(/data-preset="[^"]*"/, `data-preset="${flags.theme}"`);
    }
    fs.writeFileSync(absOut, content, 'utf8');
    return out(flags.json ? { scaffolded: absOut, template: match } : `Scaffolded ${match} -> ${absOut}`, !!flags.json);
  }
  out(src, false);
}

function cmdCheck(args, flags) {
  const results = {};
  let failed = false;

  if (flags.tokens) {
    results.tokens = validateTokens(TOKENS);
    if (!results.tokens.ok) failed = true;
  }
  if (flags.drift) {
    results.drift = checkDrift(ROOT);
    if (!results.drift.ok) failed = true;
  }
  if (flags.templates) {
    const tDir = path.join(ROOT, 'templates');
    const tResults = [];
    for (const f of fs.readdirSync(tDir).sort()) {
      const full = path.join(tDir, f);
      const raw = fs.readFileSync(full, 'utf8');
      let r;
      if (f.endsWith('.html')) r = lintHtml(raw, VOICE);
      else if (f.endsWith('.excalidraw')) r = lintExcalidraw(raw);
      else r = lintVoice(raw, VOICE);
      tResults.push({ file: `templates/${f}`, ...r });
      if (!r.ok) failed = true;
    }
    results.templates = tResults;
  }

  const target = args[0];
  if (target) {
    const abs = path.resolve(target);
    if (!fs.existsSync(abs)) {
      console.error(`File not found: ${abs}`);
      process.exit(1);
    }
    const raw = fs.readFileSync(abs, 'utf8');
    const fmt = flags.format || (abs.endsWith('.html') ? 'html' : abs.endsWith('.excalidraw') ? 'excalidraw' : 'md');
    const r = fmt === 'html' ? lintHtml(raw, VOICE) : fmt === 'excalidraw' ? lintExcalidraw(raw) : lintVoice(raw, VOICE, { register: flags.register || 'general' });
    results.file = { path: target, format: fmt, ...r };
    if (!r.ok) failed = true;
  }

  if (Object.keys(results).length === 0) {
    // Default check runs tokens + drift
    results.tokens = validateTokens(TOKENS);
    results.drift = checkDrift(ROOT);
    if (!results.tokens.ok || !results.drift.ok) failed = true;
  }

  if (flags.json) {
    out({ ok: !failed, results }, true);
  } else {
    const lines = [];
    if (results.tokens) {
      lines.push(`[tokens] ${results.tokens.ok ? 'PASS' : 'FAIL'} - ${results.tokens.totalChecks} WCAG/INV9-14 checks, ${results.tokens.errorCount} errors`);
      for (const e of results.tokens.errors) lines.push(`  ERROR [${e.invariant}] ${e.message}`);
    }
    if (results.drift) {
      lines.push(`[drift]  ${results.drift.ok ? 'PASS' : 'FAIL'} - ${results.drift.checkedCount} generated artifacts checked`);
      for (const d of results.drift.drifted) lines.push(`  DRIFT ${d.path}: ${d.reason}`);
    }
    if (results.templates) {
      for (const t of results.templates) {
        lines.push(`[tmpl]   ${t.ok ? 'PASS' : 'FAIL'} ${t.file} (${t.errorCount} errors, ${t.warningCount} warnings)`);
        for (const f of t.findings) lines.push(`  ${f.severity.toUpperCase()} [${f.rule}] ${f.message}`);
      }
    }
    if (results.file) {
      const f = results.file;
      lines.push(`[file]   ${f.ok ? 'PASS' : 'FAIL'} ${f.path} (${f.errorCount} errors, ${f.warningCount} warnings)`);
      for (const item of f.findings) lines.push(`  ${item.severity.toUpperCase()} [${item.rule}] ${item.message}`);
    }
    out(lines.join('\n'), false);
  }

  if (failed) process.exit(1);
}

function cmdReview(args, flags) {
  const target = args[0];
  let preScan = null;
  if (target && fs.existsSync(path.resolve(target))) {
    const raw = fs.readFileSync(path.resolve(target), 'utf8');
    preScan = target.endsWith('.html') ? lintHtml(raw, VOICE) : target.endsWith('.excalidraw') ? lintExcalidraw(raw) : lintVoice(raw, VOICE);
  }
  const report = {
    rubric: RUBRIC.id,
    target: target || '(none provided)',
    hardRule: RUBRIC.hardRule,
    automatedPreScan: preScan ? { ok: preScan.ok, errors: preScan.errorCount, warnings: preScan.warningCount, findings: preScan.findings } : 'not inspected',
    categories: RUBRIC.categories.map((c) => ({
      id: c.id,
      name: c.name,
      status: preScan && c.id === 'voice-and-compression' ? (preScan.findings.some((f) => f.rule.startsWith('VR')) ? 'needs work' : 'good (source only)') : 'not inspected',
      whatGoodMeans: c.whatGoodMeans,
    })),
  };
  if (flags.json) return out(report, true);
  out([
    `# ${RUBRIC.title} - Review Receipt`,
    `Target: ${report.target}`,
    `Hard rule: ${RUBRIC.hardRule}`,
    '',
    ...report.categories.map((c) => `- [${c.status}] ${c.name}: ${c.whatGoodMeans}`),
    '',
    preScan ? `Automated pre-scan: ${preScan.ok ? 'PASS' : 'NEEDS WORK'} (${preScan.errorCount} errors, ${preScan.warningCount} warnings)` : 'Automated pre-scan: not inspected (pass a file path)',
  ].join('\n'), false);
}

function cmdExport(flags) {
  const written = writeAllProjections(ROOT);
  if (flags.json) return out({ ok: true, written }, true);
  out('Exported canonical projections:\n' + written.map((w) => `  ${w.path.padEnd(28)} ${w.bytes} bytes`).join('\n'), false);
}

function cmdInit(flags) {
  const block = generateAgentsBlock(TOKENS, VOICE, FORMATS, PRINCIPLES);
  if (flags.target) {
    const abs = path.resolve(flags.target);
    let existing = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
    const markerRe = /<!-- VERA-DS:START -->[\s\S]*?<!-- VERA-DS:END -->\n?/;
    const next = markerRe.test(existing)
      ? existing.replace(markerRe, block)
      : (existing ? existing.trimEnd() + '\n\n' + block : block);
    fs.writeFileSync(abs, next, 'utf8');
    return out(flags.json ? { ok: true, updated: abs } : `Updated managed Vera Design System block in ${abs}`, !!flags.json);
  }
  out(block, false);
}

const { cmd, args, flags } = parseArgs(process.argv.slice(2));
switch (cmd) {
  case 'help':
  case '-h':
  case '--help':
    cmdHelp(!!flags.json);
    break;
  case 'build':
    cmdBuild(args, flags);
    break;
  case 'docs':
    cmdDocs(args, flags);
    break;
  case 'format':
    cmdFormat(args, flags);
    break;
  case 'voice':
    cmdVoice(args, flags);
    break;
  case 'tokens':
    cmdTokens(flags);
    break;
  case 'template':
    cmdTemplate(args, flags);
    break;
  case 'check':
    cmdCheck(args, flags);
    break;
  case 'review':
    cmdReview(args, flags);
    break;
  case 'export':
    cmdExport(flags);
    break;
  case 'init':
    cmdInit(flags);
    break;
  default:
    console.error(`Unknown command "${cmd}". Run \`vera-ds help\` to see available commands.`);
    process.exit(1);
}
