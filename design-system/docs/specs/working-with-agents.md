---
schema_version: 1
kind: architecture
id: vera:working-with-agents
authority: current
applies_to:
  - bin/vera-ds.mjs
  - dist/AGENTS-BLOCK.md
  - dist/SKILL-DRAFT.md
  - specs/rubric.json
verified_by:
  - vera-ds help
  - vera-ds build "weekly forecast"
  - vera-ds check --tokens --drift --templates
---

# One system for humans and AI agents

Adopted directly from Meta Astryx's core thesis: the API, docs, CLI, and validation rubrics are designed together so a person and an AI assistant build identically from one canonical reference.

## The 5-step golden path

1. **Route the intent:** `vera-ds build "<what you are making>"`
   Returns the exact format among Vera's 14 archetypes, required voice register, starter template, length budget, and next commands.
2. **Scaffold from template (never from scratch):** `vera-ds template <name> <out-path>`
   Copies the canonical frame, semantic token layer, print rules, and provenance scaffold. Replace content only; keep the spatial and token geometry intact.
3. **Read only what you need (progressive disclosure):**
   - `vera-ds docs principles --dense` (short token-efficient rules)
   - `vera-ds voice <register>` (exact structure and before/after example)
   - `vera-ds tokens --group status` (resolved light/dark values + WCAG ratios)
   - Add `--json` on any command for structured programmatic consumption.
4. **Lint deterministically:** `vera-ds check <file>`
   Checks voice kill-list, em-dashes, Claim Compressor filler, semantic token usage, tabular numerals, left-stripe collisions, print styles, provenance stamps, and Excalidraw geometry.
5. **Run the evidence-first rubric (`is-my-output-good`):** `vera-ds review <file>`
   Scores every category as `good`, `needs work`, or `not inspected`. Hard rule: missing evidence (unrendered screenshot, unverified spreadsheet recalc, unchecked live query) MUST stay `not inspected` - never silently passed.

## Wiring into any repository

Run `vera-ds init --target path/to/AGENTS.md` to inject or refresh the SHA-256 managed `<!-- VERA-DS:START -->` block without touching surrounding instructions. When tokens or specs change, `vera-ds export` regenerates `dist/AGENTS-BLOCK.md` and `dist/SKILL-DRAFT.md`, and `vera-ds check --drift` catches any stale projection.
