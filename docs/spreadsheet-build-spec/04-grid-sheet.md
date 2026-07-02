# 04 — Grid sheet

A derived 9-box visualization. **No SEM input here** — every cell reads from the Roster.

## Layout

A simple 3×3 grid with axis labels around it. Use Excel's merged cells for the visual frame and individual cells for each of the nine grid cells.

```
        Performance →
        1            2            3
   ┌─────────────┬─────────────┬─────────────┐
 3 │ Potential   │ Potential   │ Potential   │
   │ Gem         │ High Pot.   │ Top Talent  │
   │ (4p)        │ (5p)        │ (6p)        │
   │ <names>     │ <names>     │ <names>     │
↑  ├─────────────┼─────────────┼─────────────┤
 2 │ Inconsist.  │ Key Players │ High Perf.  │
P  │ Performer   │             │             │
o  │ (3p)        │ (4p)        │ (5p)        │
t  │ <names>     │ <names>     │ <names>     │
e  ├─────────────┼─────────────┼─────────────┤
n  │ Under       │ Effective   │ Strong      │
t  │ Performer   │ Performer   │ Performer   │
   │ (2p)        │ (3p)        │ (4p)        │
   │ <names>     │ <names>     │ <names>     │
   └─────────────┴─────────────┴─────────────┘
```

(Potential 1 at the bottom; this matches the app's grid orientation per Epic 2 AC.)

## Recommended cell coordinates

Build the grid in B2:D4 (a 3×3 block). Use rows above and below for axis labels.

| Cell | Contents |
|---|---|
| A1 | (blank) |
| B1 | `Performance →` (merged across B1:D1, centered) |
| B2 | The (Potential=3, Performance=1) cell — `Potential Gem` |
| C2 | The (Potential=3, Performance=2) cell — `High Potential` |
| D2 | The (Potential=3, Performance=3) cell — `Top Talent` |
| B3 | (Potential=2, Performance=1) — `Inconsistent Performer` |
| C3 | (Potential=2, Performance=2) — `Key Players` |
| D3 | (Potential=2, Performance=3) — `High Performer` |
| B4 | (Potential=1, Performance=1) — `Under Performer` |
| C4 | (Potential=1, Performance=2) — `Effective Performer` |
| D4 | (Potential=1, Performance=3) — `Strong Performer` |
| A2 | `↑ Potential` (rotated 90° if you like; or just `Potential ↑`) |
| A3 | (blank) |
| A4 | `1, 2, 3` axis label (placeholder; see below) |
| A5 | `Potential` axis label |
| B5 | `1` |
| C5 | `2` |
| D5 | `3` |
| B6:D6 (merged) | `Performance →` |

(Axis-label cell exact placement is up to you visually. The data cells B2:D4 are what matters.)

## Cell formula

Each of the 9 cells (B2:D4) needs a formula that:

1. Looks up everyone in the Roster who's placed at this (Potential, Performance) coordinate.
2. Returns their names as a comma-or-newline-separated list, with a header showing the archetype name and cost.

The coordinate of each cell is determined by its position in the grid:

| Cell | Potential (r) | Performance (p) |
|---|---|---|
| B2 | 3 | 1 |
| C2 | 3 | 2 |
| D2 | 3 | 3 |
| B3 | 2 | 1 |
| C3 | 2 | 2 |
| D3 | 2 | 3 |
| B4 | 1 | 1 |
| C4 | 1 | 2 |
| D4 | 1 | 3 |

The formula for **B2** (Potential=3, Performance=1, "Potential Gem"):

```excel
=LET(
  r, 3,
  p, 1,
  archetype, XLOOKUP(r*10+p, Config!$M$2:$M$10, ArchetypeNamesRange),
  cost, r+p,
  names, TEXTJOIN(CHAR(10), TRUE,
            IF((RosterPotential=r)*(RosterPerformance=p)*(RosterIsPlaced=TRUE),
              RosterName, "")),
  archetype & " (" & cost & "p)" & CHAR(10) &
    IF(names="", "—", names))
```

What that does:

- `archetype` looks up the cell name (Potential Gem, etc.) using `r*10+p` as the index.
- `cost` is the cost of placing here.
- `names` is a newline-joined list of every placed person whose Potential and Performance match this cell.
- The result is a string like `Potential Gem (4p)\nAlice\nBob\nCharlie`. If no one is placed there, it shows `—`.

The other eight cells are the same formula with `r` and `p` swapped to match their coordinates. Cell C2 → `r, 3, p, 2`. Cell D4 → `r, 1, p, 3`. And so on.

## Important: array-multiplication and dynamic arrays

The expression `(RosterPotential=r)*(RosterPerformance=p)*(RosterIsPlaced=TRUE)` is array-evaluated in Excel 2021+ and Sheets. In older Excel you'd need `Ctrl+Shift+Enter` (legacy array formula) or split into two columns of helpers on the Roster sheet.

If your Excel version doesn't support this, the workaround is to add a helper column on the Roster (say, column M) with `=IF(G2=TRUE, D2*10+E2, "")` (the encoded coordinate). Then in the Grid cells you'd use `FILTER(RosterName, RosterCoord = r*10+p)` if `FILTER` is available, or `TEXTJOIN(...IF(...))` array-entered.

## Visual

- Each grid cell should have its **band background color** (file 08 covers conditional formatting).
- Cell width: at least 28 Excel-column-width units so names fit on a line.
- Cell height: tall enough for ~6 names. Set a fixed row height of ~120 pixels for rows 2–4.
- **Wrap text** is essential — without it, the newline-joined list collapses to a single line.

## What's missing vs. the app

- **No drag-and-drop.** You can't move a person by clicking their name in the grid; you change them on the Roster.
- **No trend arrows on each name.** Possible to add (concatenate the trend symbol next to the name in the formula) but it makes the formula harder to read; left out for v1 of the spec.
- **No per-cell click target.** Cells are display-only.

## Sheets-specific note

In Google Sheets, `TEXTJOIN(CHAR(10), TRUE, IF(...))` works directly without the dynamic-array gymnastics. The Sheets version is identical to the formula above; both pass.
