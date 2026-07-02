# 06 — Export sheet

A view of the roster in CSV-ready shape. The eight columns match the app's per-SEM CSV export exactly (FR-25 through FR-29).

## Why a separate sheet

The Roster sheet has 11 columns (some derived helpers, some inputs). The CSV format the app uses has 8 specific columns in a specific order. The Export sheet picks out exactly those eight, in exactly that order, formatted exactly the way the app writes them.

This means a SEM can:

1. Build their roster on the Roster sheet.
2. Switch to the Export sheet.
3. Select all rows with data, copy.
4. Paste into a `.csv` file (or use Excel's `File → Save As → CSV` after temporarily isolating this sheet).

The result is a CSV that round-trips cleanly with the app's importer.

## Layout

Header row (row 1, exactly):

```
A1: Name
B1: Role
C1: Last Cycle
D1: Potential
E1: Performance
F1: Cost
G1: Classification
H1: Change vs Last
```

These names are **case-sensitive** for app round-trip — the app's importer expects exactly these strings. (FR-31 specifies the unified-CSV column names; the per-SEM columns are the same minus the leading `SEM`.)

## Formulas (rows 2–101)

### A2 — Name

```excel
=IF(RosterName="", "", RosterName)
```

Wait — `RosterName` is an array. To populate row by row with the right behavior in older Excel, use a per-row reference:

```excel
A2:  =IF(Roster!A2="", "", Roster!A2)
```

Then copy down. This is the simplest approach and it works in every Excel version.

### B2 — Role

```excel
=IF(Roster!A2="", "", Roster!B2)
```

(Gate on `A2` — Name — so an empty roster row produces an empty export row, no half-data.)

### C2 — Last Cycle

```excel
=IF(Roster!A2="", "", Roster!C2)
```

### D2 — Potential

```excel
=IF(Roster!A2="", "",
  IF(Roster!F2=TRUE, "",
    IF(Roster!G2=TRUE, Roster!D2, "")))
```

Empty for unplaced or n/a rows; matches FR-27 and FR-28.

### E2 — Performance

```excel
=IF(Roster!A2="", "",
  IF(Roster!F2=TRUE, "",
    IF(Roster!G2=TRUE, Roster!E2, "")))
```

### F2 — Cost

```excel
=IF(Roster!A2="", "",
  IF(Roster!G2=TRUE, Roster!H2, ""))
```

### G2 — Classification

```excel
=Roster!J2
```

Roster column J already produces `Extraordinary` / `Unplaced` / `n/a (not eligible)` etc. — exactly what the CSV needs.

### H2 — Change vs Last

```excel
=Roster!K2
```

Same — column K's trend label is already in the right shape.

Copy each formula down to row 101.

## How a SEM exports

**Option 1 — Copy-paste into a CSV file.**

1. Switch to the Export sheet.
2. Click the row 1 column-letter selectors (or use a named range) to select A:H.
3. Copy.
4. Paste into a plain text editor.
5. The clipboard format is tab-separated. Use Find/Replace to convert tabs to commas, or just save as CSV via Excel's Save As (next option).

**Option 2 — Save the Export sheet as CSV.**

This is cleaner but requires moving the sheet to a new workbook first because Excel's CSV export only writes the active sheet:

1. Right-click the `Export` tab → `Move or Copy` → `(new book)` → check `Create a copy` → OK.
2. In the new workbook, `File → Save As → CSV (Comma delimited)`.
3. Save with the filename `nine-box-matrix.csv` (matches the app's default — FR-29).

Excel's CSV writer quotes fields containing commas correctly. It does NOT quote every field by default; the app's importer handles unquoted-where-safe and quoted-where-necessary, so this is fine.

## Round-trip test

After step 09 (file 09), the test sheet includes a check that the Export sheet's row count equals the count of non-empty Roster rows. If you import this CSV into the 9-Box app, you should see the same roster.

## Sheets-specific note

In Google Sheets, `File → Download → Comma-separated values (.csv)` exports the active sheet directly. No need to move it to a new workbook.

## What if the SEM wants to export a unified CSV (with the SEM column)?

That's the Unification sheet's job — file 07. The Export sheet is per-SEM only.
