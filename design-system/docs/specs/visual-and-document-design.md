---
schema_version: 1
kind: design
id: vera:visual-and-document-design
authority: current
applies_to:
  - templates/
  - lib/linters.mjs
  - showcase/index.html
verified_by:
  - vera-ds check --templates
  - vera-ds review <file>
---

# Visual and document design specification (DR1-DR8)

Adapted from Meta Astryx's `docs/design/` specifications (`template-composition`, `spatial-hierarchy`, `typography-hierarchy`, `color-emphasis`, `shape-relationships`, `elevation-hierarchy`, `system-states`, `agentic-states`) for multi-format Vera outputs.

## Design principles

- **DR1 - Frame-first surface selection.** Choose one of Vera's 14 canonical format archetypes (`vera-ds build "<idea>"`) before selecting components or writing copy. Layout regions make the task clear before a single word is read. Never put a centered marketing hero + 3 equal cards on a data surface.
- **DR2 - Space precedes containment.** Proximity expresses grouping before borders or cards do. Enforce `local gap (--spacing-1-5) < group gap (--spacing-4) < section gap (--spacing-8)`. Dense data renders as edge-to-edge KPI strips and horizontal divider tables, never nested card-in-card grids.
- **DR3 - Functional typography and tabular numbers.**
  - Every text element carries a semantic role (`display`, `h1`, `h2`, `h3`, `kpi`, `body-lg`, `body`, `body-sm`, `label`, `caption`, `code`).
  - Sentence case on all headings; constrain editorial prose to `60-68ch`.
  - Mandatory `font-variant-numeric: tabular-nums` and right-alignment on every numeric KPI, delta, and table column.
  - Normalized horizontal bar geometry: set `--bar-max` to the actual largest value in the group so the top bar fills ~95% of its track.
  - Every chart and table pairs directly with a declarative takeaway citing visible on-page numbers.
- **DR4 - Concentric shape relationships.** Nest corner radii concentrically (`page: 18px` -> `container: 12px` -> `element: 8px` -> `inner: 6px`; pills `9999px`). Status and callout accents integrate into the full surface border (`1px solid var(--color-border-<status>)`) + tinted pill/header cue. Never attach 3-6px solid left-border accent stripes that collide with rounded corners.
- **DR5 - Quiet elevation and print honesty.** Light mode is the default across reports, memos, decks, and newsletters (`#FBFAF7` ivory canvas + `#FFFFFF` sheets). One edge language leads (clean hairline border OR subtle `--shadow-low`, never heavy shadows). Dark mode uses a 1px translucent white top inset rim (`inset 0 1px 0 rgba(255,255,255,0.06)`). Every HTML deliverable ships `@media print` forcing pure white paper, crisp dark ink, and `break-inside: avoid` on sections and tables.
- **DR6 - System states never rely on color alone.** Every `info`, `success`, `warning`, or `error` state pairs its INV11 surface role with an explicit non-color signal (label, icon, or triage dot) and survives forced-colors mode via visible borders.
- **DR7 - Agentic states and provenance receipts.** Quantitative deliverables separate executive narrative from audit receipts without exposing hidden chain-of-thought:
  1. **Provenance bar** at the top: `Source`, `Window`, `Snapshot`, and `Confidence` (`Meaningful` | `Directional` | `Insufficient`).
  2. **Validation stamp** in the header/footer: `Validated by Vera` pill once arithmetic and source checks pass.
  3. **Collapsible validation trail** (`<details>`): lists exact checks executed (arithmetic recompute, source reconciliation, ID resolution, contrast/layout check) so any reviewer can inspect receipts on demand without cluttering the page.
- **DR8 - The container is not the content.** Every artifact ships as one self-contained, forward-ready file (inlined CSS/JS for HTML, recalculated XLSX, visually inspected DOCX/PDF/PPTX). Zero broken external dependencies, zero watermarks, zero draft banners, zero placeholder copy.

## Content boundary

This contract owns layout, hierarchy, visual states, and document presentation across HTML, print, office, and diagram formats. It does not define individual hex values (`vera:tokens-architecture`) or copy phrasing (`vera:voice-and-tone`).
