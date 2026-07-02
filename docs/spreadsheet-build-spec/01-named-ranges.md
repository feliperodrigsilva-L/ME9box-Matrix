# 01 — Named ranges

Every cross-sheet formula in this workbook goes through a **named range**. This means if you ever need to extend the roster from 100 to 250 rows, you change the name's definition once — formulas don't need rewriting.

## How to add a named range in Excel

`Formulas` → `Define Name` → enter Name + Refers to. Or `Ctrl+F3` → New.

In Sheets: `Data` → `Named ranges` → `Add a range`.

## The list

Add these names *after* you've created the sheets in file 00 but *before* you build any formulas. The references assume rows 2–101 are data rows on each sheet (row 1 is headers).

### Config-sheet names

| Name | Refers to | What it is |
|---|---|---|
| `BandTotalsRange` | `Config!$A$2:$A$6` | The five total-score values: 6, 5, 4, 3, 2 |
| `BandKeysRange` | `Config!$B$2:$B$6` | The five band keys: `extraordinary`, `great`, `meet`, `partial`, `below` |
| `BandLabelsRange` | `Config!$C$2:$C$6` | Full labels: `Extraordinary`, `Great`, `On Target Performance`, `Partially Meets Expectations`, `Below Expectations` |
| `BandShortLabelsRange` | `Config!$D$2:$D$6` | Short labels for tiles: `Extraordinary`, `Great`, `On Target`, `Partially Meets`, `Below Exp.` |
| `BandRanksRange` | `Config!$E$2:$E$6` | Ranks for trend comparison: 5, 4, 3, 2, 1 (matching the band order Extraordinary → Below) |
| `BandColorsRange` | `Config!$F$2:$F$6` | Hex codes for cell fills (used by conditional formatting) |
| `PointsPerEmployee` | `Config!$H$2` | The constant `4`. Single cell. |
| `LastCycleOptions` | `Config!$J$2:$J$8` | Dropdown values: empty, the 5 band labels, `n/a` |
| `EligibilityOptions` | `Config!$L$2:$L$5` | Dropdown values for score columns: blank, `1`, `2`, `3`, `n/a` |
| `ArchetypeNamesRange` | `Config!$N$2:$N$10` | The 9 cell archetype names indexed by `(Potential, Performance)` coords (see file 02) |

### Roster-sheet names

| Name | Refers to | What it is |
|---|---|---|
| `RosterName` | `Roster!$A$2:$A$101` | Person name column |
| `RosterRole` | `Roster!$B$2:$B$101` | Role column |
| `RosterLastBand` | `Roster!$C$2:$C$101` | Last cycle's band label (or empty / `n/a`) |
| `RosterPotential` | `Roster!$D$2:$D$101` | Potential input column (1, 2, 3, or `n/a`) |
| `RosterPerformance` | `Roster!$E$2:$E$101` | Performance input column (1, 2, 3, or `n/a`) |
| `RosterIsNa` | `Roster!$F$2:$F$101` | Derived: TRUE if either score is `n/a` |
| `RosterIsPlaced` | `Roster!$G$2:$G$101` | Derived: TRUE if both scores are 1/2/3 |
| `RosterCost` | `Roster!$H$2:$H$101` | Derived: `Potential + Performance` if placed, else blank |
| `RosterBandKey` | `Roster!$I$2:$I$101` | Derived band key (`extraordinary` etc.) |
| `RosterBandLabel` | `Roster!$J$2:$J$101` | Derived full band label |
| `RosterTrend` | `Roster!$K$2:$K$101` | Derived: `Improved` / `Declined` / `No change` / blank |

### Workbook-wide

| Name | Refers to | What it is |
|---|---|---|
| `MaxRosterRows` | A single cell at `Config!$P$2` containing the literal `100` | The roster ceiling. Bump this and all the `$2:$101` references if you grow it. |

## Why every cross-sheet formula goes through a name

Two real reasons:

1. **Refactor safety.** If you rename a sheet from `Roster` to `MyTeam`, every formula that hardcoded `Roster!$A$2` breaks. Named ranges keep working — Excel rewrites the underlying reference automatically.
2. **Readability.** `=COUNTIF(RosterIsPlaced, TRUE)` reads clearly. `=COUNTIF(Roster!$G$2:$G$101, TRUE)` requires you to remember what column G is.

## Extending the roster ceiling

If you need more than 100 rows:

1. In `Config`, change `MaxRosterRows` to the new ceiling (e.g., `250`).
2. For each `Roster!*` named range, edit `Refers to` to extend the row range (e.g., `Roster!$A$2:$A$251`).
3. Any formula using `MaxRosterRows` (file 05) auto-updates.

There are no other places to change. That's the point of named ranges.

## Sheets-specific note

In Google Sheets, named ranges work the same way but the syntax is slightly different — Sheets doesn't have a literal `$` requirement on absolute references inside named-range definitions. If you build the file in Excel and import to Sheets, the names convert correctly.
