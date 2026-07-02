# 05 — Summary sheet

Budget bar, distribution counts, over-budget message. Like the Grid sheet, this is **derived only — no SEM input.**

## Section 1: budget panel (cells A1:F4)

A header row, three labeled tiles, and a status message.

```
A1:F1 (merged)   "Calibration budget"  (bold header)

A2:A3 (merged)   "Budget"     (label)        B2:B3 (merged)   <Budget number>
C2:C3 (merged)   "Spent"      (label)        D2:D3 (merged)   <Spent number>
E2:E3 (merged)   "Remaining"  (label)        F2:F3 (merged)   <Remaining number>

A4:F4 (merged)   <Status message>
```

### B2 — Budget

```excel
=COUNTIF(RosterIsNa, FALSE) * PointsPerEmployee
```

(Counts not-n-a roster entries — note this excludes empty rows since `IsNa` returns blank for those, and `COUNTIF(..., FALSE)` only counts cells that contain literal FALSE. Ineligible / blank rows don't count.)

### D2 — Spent

```excel
=SUMPRODUCT((RosterIsPlaced=TRUE)*(RosterCost))
```

Sum of cost across placed members. `SUMPRODUCT` handles the array math without needing `Ctrl+Shift+Enter`.

### F2 — Remaining

```excel
=B2 - D2
```

Negative when over budget. That's allowed — see FR-12.

### A4 — Status message

```excel
=IF(B2=0, "No eligible roster yet — add people to begin.",
  IF(F2 < 0,
    "Over budget by " & ABS(F2) & " point" & IF(ABS(F2)=1, "", "s") &
      ". Rebalance placements to get back to zero or above.",
    IF(F2 = 0, "Right at budget. The team is exactly On Target on average.",
      "Healthy — " & F2 & " point" & IF(F2=1, "", "s") & " remaining.")))
```

Three cases plus the empty-roster case.

## Section 2: distribution panel (cells A6:F12)

A small table showing the count of people in each band.

```
A6   "Distribution"      (bold header, merged across A6:F6)

A7   "Band"              B7   "Count"        C7   "Sample"   D7  "Color"
A8   Extraordinary       B8   <count>        C8   <names>    D8  (band fill)
A9   Great               B9   <count>        C9   <names>    D9  (band fill)
A10  On Target           B10  <count>        C10  <names>    D10 (band fill)
A11  Partially Meets     B11  <count>        C11  <names>    D11 (band fill)
A12  Below Expectations  B12  <count>        C12  <names>    D12 (band fill)
A13  n/a                 B13  <count>        C13  <names>    D13 (stone fill)
```

(Column D's "band fill" is a colored cell — see file 08 for conditional formatting.)

### B8:B12 — band counts (one per band)

For Extraordinary (B8):

```excel
=COUNTIF(RosterBandKey, "extraordinary")
```

Repeat for each band — change `"extraordinary"` to `"great"`, `"meet"`, `"partial"`, `"below"` for B9 through B12.

### B13 — n/a count

```excel
=COUNTIF(RosterIsNa, TRUE)
```

### C8:C12 — sample names per band

C8 (Extraordinary):

```excel
=TEXTJOIN(", ", TRUE,
  IF(RosterBandKey="extraordinary", RosterName, ""))
```

Comma-joined list of every name in the band. Same array-multiplication trick from the Grid sheet — works in Excel 2021+ and Sheets.

For row 13 (n/a), substitute the IF condition:

```excel
=TEXTJOIN(", ", TRUE,
  IF(RosterIsNa=TRUE, RosterName, ""))
```

Repeat the pattern for each band.

## Visual conventions

- **Bold the section headers (A1, A6).**
- **Right-align the numeric tiles** (B2, D2, F2 in the budget panel; B8:B13 in the distribution panel).
- **Conditional format the F2 cell** (Remaining) so it turns red when negative — see file 08.
- **Conditional format A4** (status message) so it turns red text on the over-budget case.
- **Color the D8:D13 cells** with each band's hex from `Config!F2:F6` plus stone for n/a — file 08.

## What this section replaces from the app

- The app's budget bar (visual progress bar with a fill that changes color) is here a 3-tile numeric display + status message. Less elegant; same information.
- The app's distribution summary tiles (six small cards, one per band, with a count) is here a 6-row table.
- The app's over-budget message ("Over budget by N points") is here in cell A4 with the same wording.

## Sheets-specific note

`SUMPRODUCT` and `TEXTJOIN` both work in Sheets. `IF(...)` returning a vector inside `TEXTJOIN` works in both. No formula change needed when porting.
