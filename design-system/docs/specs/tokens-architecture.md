---
schema_version: 1
kind: architecture
id: vera:tokens-architecture
authority: current
applies_to:
  - tokens/vera.tokens.json
  - tokens/org.example.yaml
  - lib/exporters.mjs
  - dist/vera-tokens.css
  - dist/tokens.dtcg.json
  - dist/tailwind-theme.css
  - dist/office-tokens.json
  - DESIGN.md
verified_by:
  - vera-ds check --tokens
  - vera-ds check --drift
  - npx -y @google/design.md lint DESIGN.md
---

# Token architecture (INV1-INV14)

Vera adapts Meta Astryx's single-vocabulary token architecture so HTML reports, consoles, slide decks, email digests, Word memos, Excel models, PDFs, and Excalidraw diagrams all resolve from one canonical file: `tokens/vera.tokens.json`.

## Core invariants

- **INV1 - Single canonical source.** Every portable token name and value originates in `tokens/vera.tokens.json`. Generated CSS, DTCG JSON, Tailwind v4 `@theme`, Office JSON, and `DESIGN.md` are projections, never independent sources.
- **INV4 - Mode-relative single vocabulary.** Components reference one semantic token (for example `--color-background-surface`) across light, dark, and print modes. Templates never branch styling logic on light vs dark.
- **INV5 - Explicit domain layers.** Data visualization (`--color-data-1..6`, `--color-data-total`, `--color-data-neutral`, `--color-data-seq-1..5`), financial spreadsheet semantics (`domainMappings.xlsx`), and Excalidraw diagram palettes (`domainMappings.excalidraw`) are isolated domain layers so chart hues never collide with UI chrome or status alerts.
- **INV7 - Zero silent drift.** Running `vera-ds check --drift` regenerates all 7 projections in memory and fails if any disk artifact differs by a single byte.
- **INV9 - Spacing is `rem` with density scaling.** Every spacing step (`--spacing-1` = `0.25rem` through `--spacing-12` = `3rem`) scales with the root font size and multiplies by `--density-scale` (`compact: 0.85`, `default: 1.0`, `roomy: 1.15`).
- **INV10 - Property-first color naming grammar.** Every portable color token follows one of five shapes:
  1. `--color-<property>-<role>` (`background`, `text`, `icon`, `border`)
  2. `--color-<intent>` (`accent`, `info`, `success`, `warning`, `error`)
  3. Variant suffix (`-hover`, `-muted`, `-secondary`, `-subtle`, `-emphasized`, `-control`)
  4. `--color-on-<fill>` (foreground paired with a strong or muted fill)
  5. `--color-data-*` (data visualization domain layer)
- **INV11 - Surface-specific semantic status roles.** Every status (`info`, `success`, `warning`, `error`) ships three distinct surface roles, all chromatic and WCAG-verified in light and dark mode:
  1. **Strong fill:** `--color-<status>` + `--color-on-<status>` (>= 4.5:1)
  2. **Muted pill/banner:** `--color-<status>-muted` + `--color-on-<status>-muted` (>= 4.5:1)
  3. **Default-surface text/icon/border:** `--color-text-<status>` (>= 4.5:1 on surface and body), `--color-icon-<status>` and `--color-border-<status>` (>= 3.0:1 on surface and body)
- **INV12 - Stock accent contrast floor.** `--color-on-accent` on `--color-accent` meets >= 4.5:1 in every theme and mode. Vera's interactive accent (`#465BD1`, 5.71:1 on white) tunes the brand periwinkle (`#5B71E4`, 4.26:1, reserved for logo/data fills) to clear WCAG AA cleanly.
- **INV13 - Form control edge floor.** `--color-border-control` meets >= 3.0:1 against both surface and body in light and dark mode, while structural borders (`--color-border`) stay quiet.
- **INV14 - Secondary text on tints.** `--color-text-secondary` meets >= 4.5:1 against `--color-background-muted` and all four `--color-<status>-muted` tints in both modes.

## Theme customization without wrapping

Three built-in themes ship out of the box via `[data-preset]`:

| Theme | Aesthetic | Default Use |
|---|---|---|
| `vera` | Warm ivory paper (`#FBFAF7`), periwinkle (`#465BD1`) + aqua-teal (`#0E7C73`), Bricolage + Figtree | Default across all Vera deliverables |
| `neutral` | Cool slate (`#F4F5F7`), blue accent (`#005CC8`), Figtree throughout | Dense operational consoles and white-label outputs |
| `stone` | Warm stone paper (`#F5F2EC`), terracotta (`#A83824`), editorial serif display | Board memos, essays, executive narratives |

Adopting organizations override `tokens/org.example.yaml` and run `vera-ds export` to update every HTML, Office, and Excalidraw surface without touching a template.

## Content boundary

This contract owns portable token names, WCAG floors, theme presets, and generated projections. It does not own voice rules (`vera:voice-and-tone`) or document layout rules (`vera:visual-and-document-design`).

## Verification

| Check | Command | Failure signal |
|---|---|---|
| Token grammar + WCAG contrast | `vera-ds check --tokens` | Any of 265 INV9-INV14 checks fails |
| Projection drift | `vera-ds check --drift` | Any file in `dist/` or `DESIGN.md` diverges from canonical JSON |
| Google DESIGN.md spec | `npx -y @google/design.md lint DESIGN.md` | Any schema error, broken ref, orphan token, or contrast warning |
