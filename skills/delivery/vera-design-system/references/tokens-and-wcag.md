# Tokens & WCAG Contrast Contract (INV9-INV14)

Canonical source: `design-system/tokens/vera.tokens.json` -> generated CSS `dist/vera-tokens.css` & Office map `dist/office-tokens.json`.

## Themes (`[data-preset]`, light + dark)
- `vera` (default): warm ivory canvas `#FBFAF7`, surface `#FFFFFF`, primary ink `#151821`, secondary `#434B5B`, interactive accent `#465BD1` (5.71:1), teal accent `#0E7C73` (5.06:1). Note: raw Vera mark periwinkle `#5B71E4` (4.26:1) is reserved for logo/data fills, never light-surface body text.
- `neutral`: cool slate `#F4F5F7`, blue accent `#005CC8`, Figtree throughout.
- `stone`: warm paper `#F5F2EC`, terracotta `#A83824`, serif display headings.

## INV11 Surface-Specific Status Triplets (Light / Dark verified >= 4.5:1 text, >= 3:1 border)
- **Info:** strong `#005EC4`/`#FFF` · muted `#E3F0FF`/`#004494` · text `#0055B3` · border `#2E7DD6`
- **Success:** strong `#147547`/`#FFF` · muted `#DCF4E7`/`#0B5330` · text `#116A3F` · border `#248C59`
- **Warning:** strong `#9A5B00`/`#FFF` · muted `#FEF0C7`/`#6B3F00` · text `#8A5000` · border `#B46B00`
- **Error:** strong `#C42B35`/`#FFF` · muted `#FFE5E7`/`#8C151F` · text `#B3232D` · border `#D13B45`

## Spacing, Density & Shape
- `rem` ramp (`--spacing-1` 0.25rem -> `--spacing-12` 3rem) x `--density-scale` (`compact` 0.85, `default` 1.0, `roomy` 1.15).
- Concentric radii: `page 18px` -> `container 12px` -> `element 8px` -> `inner 6px` -> `full 9999px`.
- Office/XLSX semantics (`dist/office-tokens.json`): Blue `#0055B3` inputs, Ink `#151821` formulas, Green `#116A3F` cross-sheet, Red `#B3232D` external, Amber `#FEF0C7` user-entry fill.
