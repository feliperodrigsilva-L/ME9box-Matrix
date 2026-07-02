# Spreadsheet Build Spec — 9-Box Talent Matrix

A step-by-step guide for building an Excel workbook that mirrors the 9-Box app's functionality without writing any code. Follow the files in numeric order; each is a self-contained step that produces one sheet, one set of named ranges, or one rule set.

## Target

**Microsoft Excel** is the primary target (Microsoft 365 / Excel 2021 or newer — the spec uses `LET`, `XLOOKUP`, `IFERROR`, `SUMPRODUCT`, `COUNTIFS`, `TEXTJOIN`, dynamic-array `FILTER`, all of which require Excel 2021+).

**Google Sheets** works equivalently for nearly everything — Sheets-specific notes are inline where formulas diverge. The biggest difference is Sheets' `ARRAYFORMULA` versus Excel's native dynamic arrays; this matters in only one or two places and is called out where it does.

## What you'll get

A workbook that supports:

- A roster of up to 100 people (extensible — see notes per sheet).
- Each person scored on Potential (1–3) and Performance (1–3), or marked n/a.
- Automatic 5-band classification from the score sum (Extraordinary, Great, On Target, Partially Meets, Below).
- A points budget computed as `4 × eligible-headcount`, with live spent/remaining and an over-budget red state.
- Cycle-over-cycle trend flag (Improved / Declined / No change), with the same suppression rules as the app (no flag if no prior rating, no flag if either side is n/a).
- A 9-box grid view that lists every placed person in their cell, color-coded by band.
- A distribution summary (count per band + n/a) that updates live.
- A CSV-shape export sheet you can copy-paste into a `.csv` file. Same eight columns as the app, round-trip compatible with the app's importer.
- A unification sheet for the department lead to merge per-SEM exports into a unified CSV with the `SEM` column added.

What you **won't** get from a spreadsheet:

- Drag-and-drop. You "place" by typing scores in dropdowns.
- The brick-stud visual or custom typography.
- A modal edit dialog (the roster row *is* the edit surface).
- The app's grid as the primary placement gesture (the roster is the surface of truth; the grid is a derived view).

## Build order

| # | File | Time | What it produces |
|---|---|---|---|
| 00 | [`00-workbook-shape.md`](00-workbook-shape.md) | 5 min | The seven sheets, named and ordered |
| 01 | [`01-named-ranges.md`](01-named-ranges.md) | 10 min | All named ranges (drives every formula in the spec) |
| 02 | [`02-config-sheet.md`](02-config-sheet.md) | 10 min | Reference data: bands, costs, archetype names |
| 03 | [`03-roster-sheet.md`](03-roster-sheet.md) | 15 min | The SEM's working surface — name, role, scores, derived band/cost |
| 04 | [`04-grid-sheet.md`](04-grid-sheet.md) | 15 min | Derived 9-box visualization with color-coded cells |
| 05 | [`05-summary-sheet.md`](05-summary-sheet.md) | 10 min | Budget, distribution, over-budget red state |
| 06 | [`06-export-sheet.md`](06-export-sheet.md) | 5 min | CSV-shape view ready for copy-paste |
| 07 | [`07-unification-sheet.md`](07-unification-sheet.md) | 10 min | Dept-lead's merge surface |
| 08 | [`08-conditional-formatting.md`](08-conditional-formatting.md) | 15 min | Per-band coloring across roster, grid, summary |
| 09 | [`09-validation-and-tests.md`](09-validation-and-tests.md) | 10 min | Sanity checks to run after wiring everything up |

**Total budget: ~1.5 hours** for a careful build, less if you copy-paste fast.

## Two real architectural calls baked into this spec

Both were decided before writing the spec; the rationale is captured here so a builder reading the spec understands *why* the workbook is shaped this way.

**The roster sheet is the surface of truth. The grid is a derived view.**

The app uses drag-and-drop on the grid. Spreadsheets can't. Two design options were considered:

- **(α) Two-cell input per row** — each roster row has dropdowns for Potential and Performance; the grid sheet *displays* placements computed from the roster.
- **(β) A grid with name-cells** — name strings live in cell-shaped lists; you move someone by cutting and pasting their name.

(α) is what this spec builds. (β) is brittle in spreadsheets — name-string parsing, no validation, easy to break. (α) is a different mental model than the app ("fill in scores" rather than "drag cards"), but it's robust and it's the right shape for the medium.

**The dept lead's unification surface is a separate sheet in the same workbook, not a separate file.**

The app uses CSV as the cross-SEM contract: each SEM exports, the dept lead merges in Excel/Sheets, the dept lead imports the unified file. This spec collapses the merge step into a sheet (`Unification`) inside the same workbook, so everything lives in one file. The export sheet still produces app-compatible CSV; the unification sheet adds the `SEM` column for cross-SEM use.

## Reading order

If you want to build: walk the files in numeric order, do each step, save after each.

If you want to understand the design before you build: read this README, then `00-workbook-shape.md`, then `01-named-ranges.md`, then skim the rest.

## Validating the build

After step 09, the workbook should pass these checks:

- Adding three people, scoring them all 2:2, gives budget=12, spent=12, remaining=0.
- Marking one of them n/a drops budget to 8, spent to 8, remaining to 0.
- Promoting one person from 2:2 to 3:3 sends remaining to -2, the budget bar (or its equivalent cell) turns red, and the over-budget message appears.
- A person with no last-cycle rating shows no trend flag; a person whose last cycle is n/a shows no trend flag.
- The export sheet rows match what the app's CSV exporter would produce for the same roster (same column order, same classification labels, same trend labels, same Unplaced/n/a handling).
