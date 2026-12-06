# Office Document Blueprints (DOCX, PDF, XLSX)

All hex colors, point sizes, page dimensions, and spreadsheet fills come from one generated file: `dist/office-tokens.json`. Never invent separate color values in Word, Excel, PowerPoint, or PDF scripts.

## 1. Word memo and proposal (`format:docx-memo`)

- **Page setup:** US Letter (`width: 12240`, `height: 15840` DXA), 1-inch margins (`1440` DXA), content width `9360` DXA.
- **Typography:** Calibri (display/body) + Consolas (code/data). Heading 1 = 22pt Bold (`#151821`), Heading 2 = 15pt Bold (`#465BD1`), Body = 10.5pt (`#151821`), Caption = 8.5pt (`#5B6476`). Set `outlineLevel` on custom heading styles for Table of Contents support.
- **Header block:** To / From / Date / Source / Confidence on page 1, followed immediately by a shaded Executive Summary callout (`fill: #F2EFE9`, `ShadingType.CLEAR`, integrated `1px` border `#E3E0D8`).
- **Tables:** Always set explicit DXA `columnWidths` on the table AND `width` on every cell summing to `9360` DXA. Header fill `#151821` with `#FFFFFF` bold text; subtle row dividers `#E3E0D8`; right-align numeric columns.
- **Mandatory QA:** Run `soffice --headless --convert-to pdf file.docx` + `pdftoppm -png -r 150 file.pdf page`, then visually inspect every rendered page PNG.

## 2. Fixed-layout PDF brief (`format:pdf-brief`)

- **Preferred pipeline:** Build a self-contained HTML `report-sheet` or `editorial` file using `dist/vera-tokens.css` and render via headless Chromium print-to-PDF so typography, tabular numerals, and SVG charts stay 1:1 with web reports.
- **Print contract:** `@page { size: letter; margin: 0.7in; }`, light white paper (`#FFFFFF`), dark ink (`#151821`), `break-inside: avoid` on sections, KPI strips, and tables.
- **Mandatory QA:** Verify page count (`pypdf`), re-extract text (`pdfplumber` / `pdftotext`) to ensure text searchability, and visually inspect page PNGs (`pdftoppm`).

## 3. Financial and data workbook (`format:xlsx-model`)

- **Tab order:** `01_Summary` (executive KPIs + charts), `02_Model` (calculations), `03_Assumptions` (labeled inputs + color legend + example row), `04_Raw_Data` (source snapshot with timestamp).
- **Color semantics (from `dist/office-tokens.json -> xlsx`):**
  - Hardcoded inputs: `#0055B3` blue text
  - Same-sheet formulas: `#151821` primary ink
  - Cross-sheet links: `#116A3F` green text
  - External file links: `#B3232D` red text
  - User-editable cells: `#FEF0C7` soft amber fill
  - Table headers: `#151821` fill with `#FFFFFF` bold text; subtotals `#F2EFE9` fill
- **Formula hygiene:** Use Excel-2007-safe functions (`SUMIFS`, `INDEX`/`MATCH`, `IFERROR`, `SUMPRODUCT`). Never hardcode calculated outputs. Guard all denominators against zero.
- **Number formatting:** Currency with unit named in column header (`$#,##0;($#,##0);"-"`), percentages stored as fractions (`0.0%`).
- **Mandatory QA:** Recalculate through LibreOffice (`soffice --headless --convert-to xlsx`) and verify zero formula errors (`#REF!`, `#DIV/0!`, `#VALUE!`, `#NAME?`, `#N/A`) before delivery.
