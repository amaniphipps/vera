# Vera Design System

One canonical, agent-ready design system for **all** of Vera's content creation: voice and tone, semantic visual tokens, document presentation, starter templates, and automated quality gates - modeled on [`meta/astryx`](https://github.com/meta/astryx).

Zero build step. Zero runtime dependencies (Node 22+ built-ins only). Built for people and AI agents working from the exact same reference.

## Quick start (one golden path)

```bash
# 1. Route any content request to the right format, voice register, and template
node bin/vera-ds.mjs build "quarterly pipeline forecast for leadership"

# 2. Scaffold from a canonical template (never from scratch)
node bin/vera-ds.mjs template report-sheet ./q4-forecast.html

# 3. Validate voice, anti-AI rules, tokens, WCAG contrast, and layout
node bin/vera-ds.mjs check ./q4-forecast.html

# 4. Run full system verification (265 WCAG checks + drift + all templates)
npm run check:all && npm test
```

Open the interactive studio in any browser to test themes, dark/light mode, density, all 14 formats, and the live Voice Linter:

```bash
open showcase/index.html
```

## What Vera learned from `meta/astryx`

| Astryx Pattern | Vera Implementation |
|---|---|
| **One system for humans & AI** | `vera-ds` CLI (`--dense`, `--detail brief\|compact\|full`, `--json`), intent router (`vera-ds build`), SHA-managed `AGENTS.md` block |
| **Canonical token architecture (`INV1-INV14`)** | Single `tokens/vera.tokens.json` with property-first color grammar, 3-surface status contrast (`INV11`), `rem` density scaling (`INV9`), and domain layers (`INV5`) exporting to CSS, DTCG, Tailwind v4, Office JSON, and `DESIGN.md` |
| **Customize without wrapping** | 3 WCAG-verified themes (`vera`, `neutral`, `stone`) + 1-file `tokens/org.example.yaml` override |
| **Frame-first composition & design specs** | 14 content format contracts covering Chat, Intros, HTML ReportSheets, Consoles, Compare Briefs, 16:9 Decks, DOCX, PDF, XLSX, 640px Email Digests, Enablement Kits, Excalidraw Diagrams, Editorial, and Error States |
| **Voice as a design token** | Machine-checked `specs/voice.json` enforcing Vera's 5 anchors, 6 registers, Claim Compressor, functional emoji grammar, and Anti-AI kill list |
| **Evidence-first quality gates (`is-my-code-good`)** | `vera-ds check` deterministic linters + `vera-ds review` 3-state rubric (`good` / `needs work` / `not inspected`) |

## Directory map

| Path | Role |
|---|---|
| `tokens/vera.tokens.json` | Single canonical token vocabulary (all themes, scales, Office & Excalidraw maps) |
| `tokens/org.example.yaml` | 1-file organization customization contract |
| `specs/{voice,formats,principles,rubric}.json` | Machine-readable voice, 14-format, principles, and review contracts |
| `docs/specs/*.md` | Human-readable architecture & design specifications |
| `bin/vera-ds.mjs` | Executable CLI (`help`, `build`, `docs`, `format`, `voice`, `tokens`, `template`, `check`, `review`, `export`, `init`) |
| `lib/{contrast,exporters,linters}.mjs` | WCAG 2.1 math engine, projection generator, and deterministic linters |
| `templates/` | Canonical starter templates for HTML, slides, email, chat, office docs, and Excalidraw |
| `dist/` + `DESIGN.md` | Auto-generated, drift-checked projections (`vera-ds export`) |
| `showcase/index.html` | Self-contained interactive Design System Studio + live Voice Linter |
| `tests/vera-ds.test.mjs` | Automated test suite (`npm test`) |
