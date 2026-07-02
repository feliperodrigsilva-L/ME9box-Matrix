# 02 — Config sheet

Reference data the rest of the workbook reads. **Build this once, never touch again.**

## Layout

Headers in row 1. Data starts row 2. Cells below are exact contents — type them in.

### Columns A–F: the band table

| Cell | Header (row 1) | A2 | A3 | A4 | A5 | A6 |
|---|---|---|---|---|---|---|
| **A** — Total | `Total` | `6` | `5` | `4` | `3` | `2` |
| **B** — BandKey | `BandKey` | `extraordinary` | `great` | `meet` | `partial` | `below` |
| **C** — Label | `Label` | `Extraordinary` | `Great` | `On Target Performance` | `Partially Meets Expectations` | `Below Expectations` |
| **D** — Short | `Short` | `Extraordinary` | `Great` | `On Target` | `Partially Meets` | `Below Exp.` |
| **E** — Rank | `Rank` | `5` | `4` | `3` | `2` | `1` |
| **F** — Color | `Color` | `#4695F0` | `#008439` | `#5FC473` | `#F68226` | `#DD0000` |

Notes:
- Column A is the score sum (Potential + Performance). It's also the cost.
- Column B's keys match what `src/domain/types.ts` uses in the app — useful if you want to round-trip CSVs across the app and the workbook.
- Column E's rank (Below=1 → Extraordinary=5) is what the trend logic uses.
- Column F's hex codes match the LEGO Connect band palette decided in ADR-0007. If you want the original warm prototype palette, use `#1F6F4A`, `#4F9D6B`, `#C9A23A`, `#D08A3E`, `#BD5D44` instead.

### Column H: budget constant

| Cell | Header (H1) | H2 |
|---|---|---|
| **H** | `PointsPerEmployee` | `4` |

A single number. Changing it shifts the design balance point — see ADR-0001 / FR-10. Keep at 4 unless you genuinely want a different product.

### Column J: last-cycle dropdown options

J1 = `LastCycleOptions`, then J2:J8:

```
(J2)
Extraordinary
Great
On Target Performance
Partially Meets Expectations
Below Expectations
n/a
```

J2 is intentionally blank — represents "no prior rating." The `Roster.C` column's data validation will reference this range, so the SEM gets a dropdown with these 7 choices (blank as the default, then 5 bands, then n/a).

### Column L: score dropdown options

L1 = `EligibilityOptions`, then L2:L5:

```
1
2
3
n/a
```

The `Roster.D` and `Roster.E` columns' data validation will reference this range. Blank is allowed implicitly (Excel data validation has an "ignore blank" option that's true by default).

### Column N: cell-archetype names indexed by (Potential, Performance)

N1 = `ArchetypeName`. Then 9 rows indexed by `Potential * 10 + Performance` so you can look them up cleanly.

| Cell | Index (M col) | Name (N col) |
|---|---|---|
| M2 / N2 | `11` | `Under Performer` |
| M3 / N3 | `12` | `Effective Performer` |
| M4 / N4 | `13` | `Strong Performer` |
| M5 / N5 | `21` | `Inconsistent Performer` |
| M6 / N6 | `22` | `Key Players` |
| M7 / N7 | `23` | `High Performer` |
| M8 / N8 | `31` | `Potential Gem` |
| M9 / N9 | `32` | `High Potential` |
| M10 / N10 | `33` | `Top Talent` |

(M col header M1 = `Index`. The `M` column is what `XLOOKUP` searches; `N` is what it returns.)

These match `src/domain/cellNames.ts`. The `33` cell is "Top Talent" — same placeholder the app uses pending a canonical name.

### Column P: the workbook-wide ceiling

| Cell | Header (P1) | P2 |
|---|---|---|
| **P** | `MaxRosterRows` | `100` |

Used by file 05's budget formula. If you grow the roster ceiling, change this value AND the named-range definitions per file 01.

## After typing the values in

Now go back to file 01 and add the named ranges that reference these cells. Every other sheet's formulas read from those names, not from raw `Config!A2:F6` references.

## Visual note

Format `Config` columns to look like a reference table — bold headers, light grey fill on header row, frozen first row. Hide the sheet (`Right-click sheet tab → Hide`) once the workbook is wired and tested; SEMs don't need to see it.

## Sheets-specific note

If building in Google Sheets, the hex codes in column F can be applied to a small swatch cell next to each band label as a visual aid (see file 08), but they aren't read by formulas — conditional formatting in Sheets uses its own color picker, not formula references to a hex string.
