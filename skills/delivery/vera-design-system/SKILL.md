---
name: vera-design-system
description: "Use when Vera creates any report, doc, deck, sheet, visual, or styled copy. Runs the canonical Astryx-modeled tokens, voice rules, 14 formats, templates, and deterministic checks."
---

# Vera Design System

One canonical, agent-ready design system (modeled on `meta/astryx`) governing Vera's voice and tone, semantic visual tokens (`INV9-INV14`), document presentation (`DR1-DR8`), starter templates, and automated quality gates across all 14 content formats.

Canonical runtime package in this repo: `design-system/` (synced to `$HERMES_HOME/design-system/` by `setup/setup.sh`).

## Golden path (5 steps - never start from scratch)

1. **Route any ask to format + register + template:**
   ```bash
   node design-system/bin/vera-ds.mjs build "<what you are making>"
   ```
2. **Scaffold from a canonical starter template:**
   ```bash
   node design-system/bin/vera-ds.mjs template --list
   node design-system/bin/vera-ds.mjs template <name> <out-path>
   ```
   Keep the template's frame, token layer, spacing ramp, and print rules; replace content only.
3. **Read only the rules you need (progressive disclosure):**
   ```bash
   node design-system/bin/vera-ds.mjs docs principles --dense
   node design-system/bin/vera-ds.mjs voice <register>
   node design-system/bin/vera-ds.mjs tokens --theme vera --group status
   node design-system/bin/vera-ds.mjs format <id> --detail full
   ```
   Office documents (`.docx`, `.xlsx`, `.pptx`, `.pdf`) and Excalidraw diagrams consume `design-system/dist/office-tokens.json` so colors and type sizes stay 1:1 with HTML reports.
4. **Lint deterministically before shipping:**
   ```bash
   node design-system/bin/vera-ds.mjs check <file>
   ```
5. **Run the evidence-first review rubric (`is-my-output-good`):**
   ```bash
   node design-system/bin/vera-ds.mjs review <file>
   ```
   Mark every unverified category `not inspected`; never turn missing evidence into `good`.

## References

- `references/tokens-and-wcag.md` - 3 themes (`vera`, `neutral`, `stone`), INV9-INV14 rules, Office & Excalidraw mappings
- `references/voice-and-tone.md` - 5 anchors, 6 registers, Claim Compressor, functional emoji grammar, Anti-AI kill list
- `references/content-formats.md` - all 14 content formats (Chat, Intro, ReportSheet, AppShell Console, Compare Brief, 16:9 Deck, DOCX, PDF, XLSX, Email Digest, Enablement, Diagrams, Editorial, Error States)
- `references/document-presentation.md` - DR1-DR8 layout, concentric shape, elevation, print, and agentic provenance rules

## Customizing for an organization

Edit `design-system/tokens/org.example.yaml` (or `org.yaml` in deployment), update canonical tokens if needed, and run `node design-system/bin/vera-ds.mjs export && node design-system/bin/vera-ds.mjs check --tokens --drift`. All 7 projections (`CSS`, `DESIGN.md`, `DTCG`, `Tailwind v4`, `Office JSON`, `AGENTS-BLOCK.md`, `SKILL-DRAFT.md`) regenerate cleanly with 265 WCAG checks verified.
