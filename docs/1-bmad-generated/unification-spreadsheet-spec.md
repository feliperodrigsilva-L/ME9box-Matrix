---
title: "Unification Spreadsheet Spec — 9-Box Department Overview"
status: draft
created: 2026-06-05
updated: 2026-06-05
owner: Felipe
related:
  charter: "refactor-charter.md"
  epics: "nine-box-product-epics.amended.md"
  decision_log: ".decision-log.md"
---

# Unification Spreadsheet Spec

A one-page guide for the person (typically the department lead) who merges every SEM's individual CSV export into the unified file that Department mode imports.

The unification step happens in Excel or Google Sheets, **not in the tool**. This spec is the contract: do this, and the resulting file will load cleanly into Department mode.

## What you have at the start

Every SEM has run their own Calibration and clicked **Export CSV**. You have one CSV file per SEM, all with the same column shape:

```
Name, Role, Last Cycle, Potential, Performance, Cost, Classification, Change vs Last
```

Filename will typically be `nine-box-matrix.csv`. Rename each one to identify its SEM before you start (e.g. `9box-amelia-chen.csv`) so files don't overwrite each other.

## What you produce

A single unified CSV with **one extra column added** at the front: `SEM`. Same other eight columns as the per-SEM exports. Column order:

```
SEM, Name, Role, Last Cycle, Potential, Performance, Cost, Classification, Change vs Last
```

Filename suggestion: `9box-department-{cycle}-unified.csv` (e.g. `9box-department-2026-H1-unified.csv`). The tool does not care about the filename, only the contents.

## How to merge — Excel / Google Sheets

1. **Open a fresh workbook.** Add a header row matching the column order above exactly. Capitalization matters — the importer is case-sensitive on column names.
2. **For each SEM's CSV:**
   - Open the file. Copy every data row (skip the header).
   - Paste into the unified workbook below the existing rows.
   - In the new `SEM` column for those rows, enter that SEM's name. Use the same identifier for every row that came from one SEM — pick a convention (full name, first-last, email-prefix) and stick to it across cycles.
3. **Save as CSV.** In Excel: `File → Save As → CSV UTF-8 (Comma delimited)`. In Sheets: `File → Download → Comma-separated values (.csv)`.

That's it. Open Department mode in the tool, import the file, and every SEM's calibration appears on one grid.

## Column rules

The importer rejects malformed files wholesale (per Epic 11 acceptance criteria) — there is no "skip bad rows and warn you" mode. Get the columns right.

| Column | Required | Allowed values | Notes |
|---|---|---|---|
| `SEM` | yes | any non-empty text | The manager identifier you chose. Be consistent across cycles. |
| `Name` | yes | any non-empty text | The person being rated. |
| `Role` | no | any text, or blank | |
| `Last Cycle` | no | one of the five band labels, `n/a`, or blank | Band labels: `Extraordinary`, `Great`, `On Target Performance`, `Partially Meets Expectations`, `Below Expectations`. |
| `Potential` | no | integer 1–3, or blank | Blank for Unplaced and n/a rows. |
| `Performance` | no | integer 1–3, or blank | Blank for Unplaced and n/a rows. |
| `Cost` | no | integer 2–6, or blank | Blank for Unplaced and n/a rows. The exporter writes this — don't compute it yourself. |
| `Classification` | yes | one of the five band labels, `Unplaced`, or `n/a (not eligible)` | The exporter writes this — leave it as-is. |
| `Change vs Last` | no | `Improved`, `Declined`, `No change`, or blank | Blank when no prior rating. The exporter writes this — leave it as-is. |

## Common mistakes that break the import

- **Renaming columns.** "Manager" instead of `SEM`, "Tier" instead of `Classification`, etc. Don't rename. Rename the column header in the unified file only if the underlying convention changes everywhere (epics doc, importer code) at the same time — that's a code change, not a spreadsheet change.
- **Reordering columns.** The importer accepts any column order *as long as headers match*, but stick to the order above so the file reads naturally for humans too.
- **Translating values.** Don't translate `Extraordinary` to `Excepcional` or `On Target Performance` to `Cumple Objetivos`. The importer matches on the English labels the exporter writes. Localization is an explicit code change, not a spreadsheet change.
- **Editing classifications.** If a department-level review changes someone's classification, **don't edit the unified CSV**. Go back to the SEM, have them re-calibrate in their own session, re-export, and rebuild the unified file. The point of the constraint-driven Calibration session is lost the moment classifications get edited in a spreadsheet.
- **Leaving `Cost` filled when `Potential` and `Performance` are blank.** The exporter handles this correctly for Unplaced and n/a rows; if you've hand-edited rows, make sure the three score columns (Potential, Performance, Cost) are either all filled or all blank.
- **Smart quotes / curly quotes.** Excel sometimes "helps" by replacing straight quotes with curly ones in CSV exports. The importer expects standard CSV with straight quotes. If imports fail mysteriously, open the unified file in a plain text editor and check.

## What to do when something goes wrong

The importer's error messages name the failing column and (where possible) the row. The fix is almost always:

- Reopen the unified CSV in Excel/Sheets.
- Find the row by name.
- Compare to that SEM's original export to see what got changed during paste-merge.
- Fix and re-save.

If a SEM's individual CSV is itself malformed (rare — the exporter writes valid CSV), have them re-export and start over with their portion.

## Versioning

The column set above is the **v1 unified-CSV contract**. If a future cycle adds columns (a `Cycle` field, a `Department` field for cross-department merges, additional band metadata), the contract changes everywhere in lockstep — exporter, importer, and this template. A version number in a hidden first sheet of the workbook (or a `# v1` comment row that the importer skips) is a defensible v2 nicety, not v1 infrastructure.

## Checklist before importing

- [ ] One header row, with `SEM` first, then the eight per-SEM-export columns.
- [ ] Every data row has a value in `SEM`.
- [ ] Every data row has a value in `Name` and `Classification`.
- [ ] Band labels and special values are spelled exactly as the per-SEM exports wrote them.
- [ ] No translated, edited, or invented classifications.
- [ ] Saved as CSV (UTF-8, comma-delimited).

If all six are true, the file will load.
