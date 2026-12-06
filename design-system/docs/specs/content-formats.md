---
schema_version: 1
kind: design
id: vera:content-formats
authority: current
applies_to:
  - specs/formats.json
  - templates/
verified_by:
  - vera-ds format --list
  - vera-ds check --templates
---

# All 14 content formats

Every piece of content Vera produces maps to one canonical format. Run `vera-ds build "<idea>"` to route any ask automatically, or `vera-ds format <id>` for full anatomy and QA rules.

## Format selection matrix

| ID | Format | Ext | Voice Register | Starter Template | When to choose it |
|---|---|---|---|---|---|
| `chat` | Chat / Slack / Telegram Reply | `.md` | `executive-analytical` / `chat-dispatch` | `templates/chat-patterns.md` | Direct answers, thread summaries, 3+ task dispatches (<= 6 numbers) |
| `intro` | Intro & Onboarding Message | `.md` | `social-onboarding` | `templates/chat-patterns.md` | First arrival in a room, DM intro, "Who are you?" (2-3 sentences max) |
| `report-sheet` | Analytical ReportSheet | `.html` | `executive-analytical` | `templates/report-sheet.html` | Weekly recaps, forecasts, ARR bridges, vertical deep-dives (>6 numbers) |
| `app-shell` | Interactive Console / Dashboard | `.html` | `executive-analytical` | `templates/app-shell.html` | Filterable tables, cohort explorers, Monitor + Operate inspector views |
| `compare-brief` | Diagnostic / Comparison Brief | `.html` | `executive-analytical` | `templates/compare-brief.html` | Win/loss reviews, Cohort A vs B, vendor or option tradeoffs |
| `slide-deck` | Executive Slide Deck (16:9) | `.html` / `.pptx` | `executive-analytical` | `templates/slide-deck.html` | Board updates, QBRs, leadership reviews (<= 45 words/slide, action titles) |
| `docx-memo` | Word Document / Memo / Proposal | `.docx` | `executive-analytical` / `enablement-audience` | `templates/office-specs.md` | Editable prose memos, policies, proposals, redlines, comments |
| `pdf-brief` | Fixed-Layout PDF Brief / Handout | `.pdf` | `executive-analytical` / `enablement-audience` | `templates/office-specs.md` | External handouts, frozen snapshots, print-identical distribution |
| `xlsx-model` | Financial & Data Workbook | `.xlsx` | `executive-analytical` | `templates/office-specs.md` | Any tabular deliverable that computes (live formulas + LibreOffice recalc) |
| `email-digest` | Email & Operator Digest (640px) | `.html` | `executive-analytical` | `templates/email-digest.html` | Monday operator digests, weekly leadership emails (3 fixed beats, <450 words) |
| `enablement` | Enablement Kit / Brief / One-Pager | `.html` / `.md` / `.docx` | `enablement-audience` | `templates/enablement-brief.html` | Feature launch kits, solution briefs, demo setup one-pagers (1 audience locked) |
| `diagram` | Architecture, Flow & Product Visuals | `.excalidraw` / `.svg` | `executive-analytical` | `templates/excalidraw-architecture.excalidraw` | System architecture, lead-to-cash flows, sequence diagrams, UI mockups |
| `editorial` | Editorial, Newsletter & Release Notes | `.html` / `.md` | `editorial-narrative` | `templates/editorial-newsletter.html` | Essays, newsletters, LinkedIn/Substack operator posts, release announcements |
| `error-state` | Error, Blocked & Guardrail State | `.md` / `.html` | `serious-guardrail-error` | `templates/chat-patterns.md` | Tool errors, permission blocks, policy refusals, insufficient data |

## How documents are presented across mediums

### 1. Chat & Conversational Surfaces (`chat`, `intro`, `error-state`)
- Bottom line in lines 1-4; `---` divider; max 5 key callouts; 1 source + confidence line (~1,500 chars max).
- Single final message per turn; zero tool narration; silence on human-to-human thread follow-ups.
- Graduate to `report-sheet` the moment a response has >6 multi-column numbers.

### 2. Self-Contained HTML Deliverables (`report-sheet`, `app-shell`, `compare-brief`, `email-digest`, `enablement`, `editorial`)
- Zero-build, single `.html` file with all CSS/JS inline; opens identically from a download or attachment.
- Light-first (`vera` ivory paper default), instant dark/theme/density switching via `[data-theme]`, `[data-preset]`, and `[data-density]`, plus `@media print` rules.
- Every analytical sheet carries Provenance (`Source · Window · Snapshot · Confidence`) + `Validated by Vera` stamp + collapsible `<details>` validation trail.

### 3. Presentations (`slide-deck`)
- Fixed 16:9 canvas (`1280x720` HTML or widescreen PPTX).
- Five canonical archetypes: Title, Hero Metric + 3 Takeaways, Two-Column Evidence, Clean Data Table, Decision & Action Owner Grid.
- Every slide headline is a declarative conclusion (never a topic label), body slides stay <= 45 words, and print/export renders exactly 1 slide per landscape page.

### 4. Office Documents (`docx-memo`, `pdf-brief`, `xlsx-model`)
- All colors, point sizes, margins, and cell fills read directly from `dist/office-tokens.json` so Word, Excel, PowerPoint, and PDF match HTML reports visually.
- **DOCX:** US Letter 1in margins (`12240x15840` DXA), explicit DXA table/cell widths, `ShadingType.CLEAR`, built-in heading outline levels, visual PDF->PNG QA.
- **XLSX:** Summary tab first, live Excel-2007-safe formulas (`SUMIFS`, `INDEX/MATCH`, `IFERROR`), semantic font/fill colors (Blue inputs, Ink formulas, Green cross-sheet, Red external, Amber user-fill), mandatory LibreOffice recalculation with 0 formula errors.
- **PDF:** Prefer HTML ReportSheet -> headless print-to-PDF for 1:1 visual parity; verify page count, text extraction, and rendered page PNGs.

### 5. Diagrams & Visuals (`diagram`)
- Vera-tokenized Excalidraw light/dark palettes from `dist/office-tokens.json`.
- Container-bound text (`boundElements` + `containerId`), arrows starting at `[0, 0]`, progressive z-order, >= 16px labels, zero emojis inside Excalidraw fonts, PNG visual QA before shipping.
