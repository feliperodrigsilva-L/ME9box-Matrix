# 00 — Workbook shape

The workbook has **seven sheets**, ordered left-to-right as you'd read them. Each sheet has one job; cross-sheet references go through named ranges (file 01) so renames don't break formulas.

## Sheet order and naming

Create sheets in this exact order and name them exactly as below. Capitalization matters; formulas reference these names.

| # | Sheet name | Purpose | Who edits |
|---|---|---|---|
| 1 | **`Config`** | Reference data — band labels, costs, archetype names, color hex codes, the budget constant | Builder once; SEMs never |
| 2 | **`Roster`** | The SEM's working surface — name, role, last cycle, two score dropdowns per person, derived band/cost/trend | SEM |
| 3 | **`Grid`** | Derived 9-box visualization — each cell lists the people placed there | Nobody (read-only view) |
| 4 | **`Summary`** | Budget bar, distribution counts, over-budget message | Nobody (read-only view) |
| 5 | **`Export`** | CSV-shape view ready for copy-paste-into-CSV. Eight columns matching the app's per-SEM export | Nobody (read-only view) |
| 6 | **`Unification`** | Dept-lead's merge surface — paste each SEM's `Export` rows here with a `SEM` column added | Dept lead during merge |
| 7 | **`Tests`** | Sanity-check formulas that should all return TRUE if the workbook is wired correctly | Builder; can hide once green |

## How they relate

```
SEM types → [Roster] → derives → [Grid], [Summary], [Export]
                    ↓
                   [Config] (reference data, read by all derived sheets)

Dept lead pastes per-SEM exports → [Unification] → produces unified CSV
```

`Roster` is the only sheet a SEM types into. Everything else is computed.

`Config` is set up once by the builder and never touched again. If you decide to change band labels or the points-per-employee constant later, change it here; everything else updates.

`Tests` is a one-column sheet of `TRUE`/`FALSE` formulas. After the build is wired, every cell in this sheet should read TRUE. It's your "did I wire this right" verifier.

## Workbook-level conventions

- **Row 1 of every sheet is the header row.** Bold, frozen (View → Freeze Top Row).
- **No data sheet exceeds 100 data rows in this spec.** If a SEM has more than 100 people on their team, the named ranges (file 01) need extending. Notes inline where this matters.
- **Trailing blanks are normal.** Every formula handles empty rows gracefully (returns blank, not `#N/A` or `0`).
- **All numeric inputs use data validation** to restrict to allowed values. The Roster's score dropdowns enforce 1, 2, 3, or "n/a".
- **Sheet tab colors** (optional but useful): Config = grey, Roster = green, Grid/Summary/Export = blue, Unification = orange, Tests = red.

## Save format

Save as `.xlsx`. The spec works in `.xls` (Excel 97–2003) but you lose dynamic-array formulas and `LET`. Don't.

If you want it openable in Sheets too, save once as `.xlsx`, upload to Drive, let Sheets convert. The conversion handles ~95% of formulas correctly; the file 09 test suite catches the other 5% if anything broke.

## What's deliberately NOT here

- **No VBA / macros.** Pure formulas. The workbook is a static artifact, not a program.
- **No external data sources.** No Power Query, no Get Data, no live links to other files. The Unification sheet receives data via paste, not via a connection.
- **No password protection or sheet locking.** Easy to add later if SEMs are accidentally editing the wrong cells; out of scope for v1.
