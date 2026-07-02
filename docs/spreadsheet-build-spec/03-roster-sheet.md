# 03 — Roster sheet

The SEM's working surface. Type names and pick scores from dropdowns; everything else computes.

## Column layout

Headers in row 1. Data rows 2–101 (extensible — see file 01).

| Col | Header | Type | Source |
|---|---|---|---|
| A | `Name` | Text input | SEM types |
| B | `Role` | Text input (optional) | SEM types |
| C | `Last Cycle` | Dropdown from `LastCycleOptions` | SEM picks |
| D | `Potential` | Dropdown from `EligibilityOptions` | SEM picks |
| E | `Performance` | Dropdown from `EligibilityOptions` | SEM picks |
| F | `IsNa` | TRUE/FALSE | Formula |
| G | `IsPlaced` | TRUE/FALSE | Formula |
| H | `Cost` | 2..6 or blank | Formula |
| I | `BandKey` | `extraordinary` etc. or blank | Formula |
| J | `BandLabel` | `Extraordinary` etc. or `Unplaced` or `n/a (not eligible)` | Formula |
| K | `Trend` | `Improved` / `Declined` / `No change` / blank | Formula |

Columns A–E are the only ones the SEM touches. F–K are derived and should be styled with a slight grey fill so it's visually clear they're "don't type here."

## Data validation

### Column C — Last Cycle dropdown

Select C2:C101. `Data` → `Data Validation` → `List` → Source: `=LastCycleOptions`. Allow blank (it's how "no prior rating" is expressed). Show in-cell dropdown.

### Columns D and E — Score dropdowns

Select D2:E101. Same `Data Validation` → `List` → Source: `=EligibilityOptions`. Allow blank. Show in-cell dropdown.

(Yes, both Potential and Performance use the same source range — they take the same values, 1/2/3/n-a.)

## Formulas (copy down from row 2 to row 101 for each)

### F — `IsNa`

```excel
=IF(A2="", "", OR(D2="n/a", E2="n/a"))
```

If Name is blank, the row is empty and we return blank (so empty rows don't pollute the budget calc). Otherwise: TRUE iff either score is "n/a".

### G — `IsPlaced`

```excel
=IF(A2="", "", AND(NOT(F2), ISNUMBER(D2), ISNUMBER(E2)))
```

Placed = not n/a, both scores are numbers. The dropdown stores `1`/`2`/`3` as text by default in some Excel versions; if `ISNUMBER` returns FALSE for a value you can see is `2`, change the dropdown source to evaluate as numbers (or use `=AND(NOT(F2), VALUE(D2)>=1, VALUE(D2)<=3, VALUE(E2)>=1, VALUE(E2)<=3)` instead).

### H — `Cost`

```excel
=IF(G2=TRUE, D2+E2, "")
```

Score sum, only when placed. Blank otherwise (matches the app's CSV: Unplaced and n/a rows have blank cost).

### I — `BandKey`

```excel
=IFERROR(XLOOKUP(H2, BandTotalsRange, BandKeysRange, ""), "")
```

Looks up the cost in `BandTotalsRange` and returns the matching key. Returns blank for unplaced/n-a rows because their `Cost` is blank, and `XLOOKUP("", ..., "")` falls through to the default.

### J — `BandLabel`

```excel
=IF(A2="", "",
  IF(F2=TRUE, "n/a (not eligible)",
    IF(G2=TRUE,
      XLOOKUP(I2, BandKeysRange, BandLabelsRange),
      "Unplaced")))
```

Three cases: empty row → blank; n/a → `n/a (not eligible)`; placed → looked-up label; otherwise → `Unplaced`. Matches the CSV-export classification text the app uses (FR-26 / FR-27 / FR-28).

### K — `Trend`

```excel
=IF(OR(A2="", G2<>TRUE, C2="", C2="n/a"), "",
  LET(
    curRank, XLOOKUP(I2, BandKeysRange, BandRanksRange),
    prevRank, XLOOKUP(C2, BandLabelsRange, BandRanksRange),
    IF(curRank > prevRank, "Improved",
      IF(curRank < prevRank, "Declined", "No change"))))
```

Trend suppression rules from FR-21:
- Empty row → blank.
- Not placed → blank (no current band to compare).
- No last-cycle rating recorded (`C2` is blank) → blank.
- Last cycle was n/a → blank.

Otherwise: rank lookup on both sides, compare.

`LET` is Excel 2021+ / Microsoft 365. If you're on older Excel, replace with two helper columns or with an inline `XLOOKUP` repeated twice (less readable but works).

In Sheets: `LET` works the same way; `XLOOKUP` is supported.

## Visual conventions

- **Bold the header row.** Freeze it (View → Freeze Top Row).
- **Light grey fill on columns F–K** to signal "computed, don't type here."
- **Conditional formatting** of the `BandLabel` column to color it per band — file 08 covers this.
- **Wrap text** on column A and B if your team has long names/role titles.
- **Column widths**: A 22, B 30, C 26, D 12, E 12, F 8, G 10, H 8, I 14, J 28, K 12 (numbers in Excel column-width units; adjust for readability).

## What "placement" looks like for the SEM

A SEM types a name and role, picks a last-cycle band from the dropdown, then picks Potential and Performance from their dropdowns. As they pick, columns F–K update live, the Grid sheet reflects the placement, the Summary sheet's budget bar moves, and the Export sheet stays valid. Marking someone n/a is changing either D or E to `n/a` (the formula in F flips TRUE; G flips FALSE; H/I/K all blank out; J reads `n/a (not eligible)`).

That gesture replaces "drag the chip from the bench into a cell" in the app. Different feel; same result.

## Sheets-specific note

`XLOOKUP` is supported in Sheets. `LET` is also supported. The above formulas paste in unchanged.
