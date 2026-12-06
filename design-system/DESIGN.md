---
version: alpha
name: Vera Design System
description: Warm editorial clarity meets operator rigor across chat, HTML reports, office documents, slide decks, and diagrams.
colors:
  primary: "#151821"
  secondary: "#434B5B"
  supporting: "#5B6476"
  accent: "#465BD1"
  accent-muted: "#EBEEFD"
  on-accent-muted: "#2B3C9E"
  accent-secondary: "#0E7C73"
  accent-secondary-muted: "#E1F4F2"
  on-accent-secondary-muted: "#08544E"
  neutral: "#FBFAF7"
  surface: "#FFFFFF"
  surface-muted: "#F2EFE9"
  info: "#005EC4"
  info-muted: "#E3F0FF"
  on-info-muted: "#004494"
  success: "#147547"
  success-muted: "#DCF4E7"
  on-success-muted: "#0B5330"
  warning: "#9A5B00"
  warning-muted: "#FEF0C7"
  on-warning-muted: "#6B3F00"
  error: "#C42B35"
  error-muted: "#FFE5E7"
  on-error-muted: "#8C151F"
  on-strong: "#FFFFFF"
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

- **Neutral canvas (#FBFAF7) & Surface (#FFFFFF):** Warm editorial light paper by default. Dark mode and org overrides swap via CSS custom properties in `dist/vera-tokens.css` without editing templates.
- **Primary ink (#151821) & Secondary (#434B5B):** High-contrast ink built for dense analytical tables and long-form memos.
- **Accent (#465BD1) & Secondary Teal (#0E7C73):** Derived from Vera's periwinkle-and-aqua mark, contrast-tuned to clear 4.5:1 against white.
- **Status triplets (Info / Success / Warning / Error):** Always paired with non-color cues (labels, icons, or triage dots). Never reuse one hex for both solid badges and inline text.

## Typography

- **Display & headings:** Bricolage Grotesque (sentence case always, never Title Case).
- **Body & UI:** Figtree (with system-ui fallback for zero-dependency offline renders; Calibri in DOCX/XLSX/PPTX).
- **Data & code:** JetBrains Mono and mandatory `font-variant-numeric: tabular-nums` on every KPI, delta, and table column.
- **Line measure:** Constrain narrative prose to 60-68ch for comfortable reading.

## Layout

Frame-first composition: select one of Vera's 14 canonical format archetypes before writing content. Space precedes containment using a `rem` spacing ramp (`--spacing-1` through `--spacing-12`) scaled by `--density-scale` (`compact: 0.85`, `default: 1.0`, `roomy: 1.15`). Local gap < group gap < section gap. Dense data uses edge-to-edge KPI strips and horizontal tables, never card-in-card nesting.

## Elevation & Depth

Quiet elevation in light mode (`--shadow-low` / `--shadow-med`), with one edge language leading (defined hairline border OR subtle lift, never heavy drop shadows). In dark mode, surfaces separate via a 1px translucent top inset rim. Print mode forces pure white paper with crisp ink rules.

## Shapes

Concentric corner geometry across nesting tiers: `18px` page sheets, `12px` containers, `8px` interactive controls, `6px` inner elements, and `9999px` status pills. Accents integrate into the full surface border rather than placing thick 4px left-border stripes against rounded corners.

## Components

Every quantitative deliverable combines four signature structural components:

1. **Provenance bar:** Source system, time window, snapshot timestamp, and confidence level (Meaningful | Directional | Insufficient).
2. **KPI strip:** Edge-to-edge divider row with tabular numerals and inline proportion deltas.
3. **Chart/table + paired takeaway:** Normalized `--bar-max` bars or right-aligned tables directly paired with a declarative claim citing visible numbers.
4. **Validated by Vera trail:** Collapsible `<details>` receipt recording checks run without cluttering the executive readout.

## Do's and Don'ts

**Do**

- Run `vera-ds build "<idea>"` to pick the format, voice register, and starter template before drafting.
- Lead with a declarative so-what headline sized against the whole book or target.
- Pass every analytical sentence through the 3-way Claim Compressor (fact with number/entity, evidence-backed directional claim, or imperative directive).
- Run `vera-ds check <file>` and visually inspect rendered HTML, DOCX, PDF, and XLSX outputs before delivery.

**Don't**

- Never start a report or deck from a blank canvas or use a centered marketing hero over data.
- Never use banned AI buzzwords (`delve`, `leverage`, `robust`, `seamless`, `ecosystem`), em-dashes, chatbot openers/closers, or "it's not X, it's Y" rhetoric.
- Never put cheerful emojis or wit on tool errors, guardrail refusals, formal documents, or Excalidraw text.
- Never dump >6 multi-column numbers into chat; graduate to a self-contained HTML ReportSheet and summarize 3-4 bullets in chat.
