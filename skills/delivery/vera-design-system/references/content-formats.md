# All 14 Content Formats

Run `vera-ds build "<idea>"` to route automatically or `vera-ds format <id>` for full anatomy and QA checks.

| ID | Format | Ext | Template | Presentation Rule |
|---|---|---|---|---|
| `chat` | Chat / Slack / Telegram Reply | `.md` | `templates/chat-patterns.md` | 1-4 line bottom line, `---`, <= 5 callouts, ~1,500 chars max; >6 numbers graduate to HTML |
| `intro` | Intro & Onboarding Message | `.md` | `templates/chat-patterns.md` | Max 3 sentences: Who / Why / One ask; respect deflections immediately |
| `report-sheet` | Analytical ReportSheet | `.html` | `templates/report-sheet.html` | 1180px self-contained light sheet, Provenance bar, KPI strip, normalized bars, Validated trail |
| `app-shell` | Interactive Console / Dashboard | `.html` | `templates/app-shell.html` | 240px nav + sticky filter bar + edge-to-edge table + 340px right inspector |
| `compare-brief` | Diagnostic / Comparison Brief | `.html` | `templates/compare-brief.html` | Symmetric two-column parity, verbatim evidence, labeled `[DIRECTIONAL]` math |
| `slide-deck` | Executive Slide Deck (16:9) | `.html`/`.pptx` | `templates/slide-deck.html` | 5 canonical slide layouts, declarative action titles, <= 45 words/slide, 1-slide/page print |
| `docx-memo` | Word Document / Memo / Proposal | `.docx` | `templates/office-specs.md` | US Letter 1in margins, explicit DXA table widths, `ShadingType.CLEAR`, PNG visual QA |
| `pdf-brief` | Fixed-Layout PDF Brief / Handout | `.pdf` | `templates/office-specs.md` | Prefer HTML -> print-to-PDF with `@media print` light theme; verify page count + PNGs |
| `xlsx-model` | Financial & Data Workbook | `.xlsx` | `templates/office-specs.md` | Summary tab first, Excel-2007 formulas, Vera color semantics, LibreOffice recalc 0 errors |
| `email-digest` | Email & Operator Digest (640px) | `.html` | `templates/email-digest.html` | Single-column 640px, 3 beats (What Moved / Needs Decision / On Deck), <450 words |
| `enablement` | Enablement Kit / Brief / One-Pager | `.html`/`.docx` | `templates/enablement-brief.html` | 1 audience locked, Value-Prop vs Feature test, verbatim talk tracks, Open Questions block |
| `diagram` | Architecture & Flow Visuals | `.excalidraw` | `templates/excalidraw-architecture.excalidraw` | Vera light/dark palette, bound labels (`containerId`), arrows start `[0,0]`, zero emoji |
| `editorial` | Editorial, Newsletter & Releases | `.html`/`.md` | `templates/editorial-newsletter.html` | 60-68ch reading column, short sentences, concrete receipts + honest misses |
| `error-state` | Error, Blocked & Guardrail State | `.md`/`.html` | `templates/chat-patterns.md` | Static 3-part line or INV11 error banner with non-color label + next step; zero emoji |
