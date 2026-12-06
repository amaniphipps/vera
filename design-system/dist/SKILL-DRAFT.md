---
name: vera-design-system
description: "Use when Vera creates any report, doc, deck, sheet, diagram, or styled copy. Enforces Vera tokens, voice, and 14 format contracts."
---

# Vera Design System (Draft - Install Only After Explicit Approval)

<!-- VERA-DS:START -->
<!-- vera-ds-managed sha256:1843ec879d59ca98 version:1.0.0 -->
Vera Design System is installed in this workspace via `vera-ds` (modeled on meta/astryx).
One canonical system governs voice, tokens, documents, and multi-format content creation.

WORKFLOW - start every deliverable from a format archetype, never from scratch:
1. `vera-ds build "<what you are making>"` - returns format (chat, intro, report-sheet, app-shell, compare-brief, slide-deck, docx-memo, pdf-brief, xlsx-model, email-digest, enablement, diagram, editorial, error-state), voice register, template path, and non-negotiable checks.
2. `vera-ds template <name> <out-path>` - scaffold from the canonical template; keep its frame, spacing, and token layer; replace content only.
3. `vera-ds voice <register>` & `vera-ds tokens --group status` - read exact rules before writing copy or styling.
4. `vera-ds check <file>` - deterministic voice + anti-AI + token + HTML/Excalidraw lint before delivery.
5. `vera-ds review <file>` - evidence-first 3-state rubric (good | needs work | not inspected; never turn missing evidence into a pass).

NON-NEGOTIABLE RULES:
- Voice: direct, claim-first, proportion in headline, sentence-case headings, Claim Compressor 3-way sentence test, zero em-dashes, zero banned AI words/openers/closers, zero emojis on errors/guardrails/formal docs.
- Visual/Document: light-first default, semantic tokens only (`--color-<property>-<role>`, INV11 3-surface status roles), `rem` spacing scaled by `--density-scale`, concentric radii (no 4px left-stripes on rounded cards), `tabular-nums` on every number, normalized `--bar-max`, every chart/table paired with a takeaway.
- Truthfulness: stamp Source, Window, Snapshot, Confidence (Meaningful | Directional | Insufficient), and a collapsible `Validated by Vera` trail. Recalculate XLSX formulas via LibreOffice (0 errors). Visually QA rendered HTML/PDF/DOCX.
- Chat vs Artifact: <= 1,500 chars in chat; graduate to self-contained single-file HTML whenever >6 numbers span multiple columns.
<!-- VERA-DS:END -->

## Quick commands

```bash
vera-ds build "weekly pipeline forecast for leadership"
vera-ds docs principles --dense
vera-ds format --list
vera-ds voice --kill-list
vera-ds check path/to/output.html
vera-ds check --tokens --drift
```
