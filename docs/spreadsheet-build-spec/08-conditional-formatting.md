# 08 — Conditional formatting

Color the workbook so a SEM can scan it the way they scan the app's grid: bands by color, over-budget red, n/a stone-grey, etc. Conditional formatting is the only "visual" you'll add — no charts, no shapes, no images.

## Roster sheet — band coloring on the BandLabel column

**Range to format**: Roster!J2:J101 (the BandLabel column).

Add five rules, one per band, each `Format only cells that contain` → `specific text` → `containing` → the exact band label, with the matching fill color from `Config`:

| Rule | Match text | Fill color (hex) | Font color |
|---|---|---|---|
| 1 | `Extraordinary` | `#4695F0` (blue) | white |
| 2 | `Great` | `#008439` (dark green) | white |
| 3 | `On Target Performance` | `#5FC473` (light green) | white |
| 4 | `Partially Meets Expectations` | `#F68226` (amber) | white |
| 5 | `Below Expectations` | `#DD0000` (red) | white |
| 6 | `n/a (not eligible)` | `#9C948A` (stone) | white |
| 7 | `Unplaced` | `#DDD3C4` (line color) | dark grey |

Set rule order so all seven coexist; Excel applies the first match by default.

## Roster sheet — n/a row dimming

**Range**: Roster!A2:K101.

Single rule, `Use a formula to determine which cells to format`:

```excel
=$F2=TRUE
```

Format: light-grey fill, italic text. This grays out entire rows for n/a people without overriding the band-color rule above (which is on column J only, narrower scope wins per Excel's default rule application).

## Grid sheet — per-cell band coloring

The 9 grid cells (B2:D4) each get a fixed fill color since the cell at (r=3, p=3) is always `Top Talent` / Extraordinary, regardless of placements. **Don't use conditional formatting for the cell backgrounds — set them as static fills:**

| Cell | r,p | Band | Fill |
|---|---|---|---|
| B2 | 3,1 | meet (4p) | `#5FC473` light green |
| C2 | 3,2 | great (5p) | `#008439` dark green |
| D2 | 3,3 | extraordinary (6p) | `#4695F0` blue |
| B3 | 2,1 | partial (3p) | `#F68226` amber |
| C3 | 2,2 | meet (4p) | `#5FC473` light green |
| D3 | 2,3 | great (5p) | `#008439` dark green |
| B4 | 1,1 | below (2p) | `#DD0000` red |
| C4 | 1,2 | partial (3p) | `#F68226` amber |
| D4 | 1,3 | meet (4p) | `#5FC473` light green |

Use **lighter tints** for the cell background (so dark text stays readable) — for example, the band's color at 30% saturation:

| Band | Lighter background |
|---|---|
| extraordinary | `#DBEDFF` |
| great | `#DBF1DA` |
| meet | `#E8F5E8` |
| partial | `#FEEBDC` |
| below | `#FCE8E9` |

Pick whichever pairs darker text legibly against the lighter background — text is the cell formula's output, dark grey or black usually works on these tints.

## Summary sheet — over-budget red state

**Cell**: Summary!F2 (Remaining).

Rule: `Use a formula to determine which cells to format` → `=F2<0`. Format: red fill (`#DD0000`), white bold text.

**Cell**: Summary!A4 (Status message).

Rule: `=B2<>0` AND `=F2<0`. Format: red font (`#DD0000`), bold.

(Two conditions because the empty-roster case shows a different message in A4 that should stay neutral.)

## Summary sheet — distribution color swatches

**Range**: Summary!D8:D13 (the swatch column in the distribution table).

Add seven static cell fills (no conditional formatting needed since the row-to-band mapping is fixed):

| Cell | Band | Fill |
|---|---|---|
| D8 | Extraordinary | `#4695F0` |
| D9 | Great | `#008439` |
| D10 | On Target | `#5FC473` |
| D11 | Partially Meets | `#F68226` |
| D12 | Below Expectations | `#DD0000` |
| D13 | n/a | `#9C948A` |

## Unification sheet — SEM column highlight

**Range**: Unification!A2:A1000.

Static fill: `#FBF8F1` (warm card color from the app), to visually distinguish the SEM column from the data columns the dept lead pastes in. No conditional formatting needed.

Optionally: when a row has an empty SEM but populated data (B–I non-blank), highlight as a warning. Rule on A2:A1000:

```excel
=AND($A2="", $B2<>"")
```

Format: red fill, bold. Catches the "I forgot to type the SEM name on this paste" mistake before it gets exported.

## Tests sheet — green/red status

The tests sheet (file 09) has cells that should evaluate to TRUE if the workbook is wired correctly. Apply this conditional format to whichever range holds your test results:

- `=A2=TRUE` → green fill, dark green text.
- `=A2=FALSE` → red fill, white bold text.

Eyeballing the sheet then tells you instantly whether everything's green.

## What this section deliberately does NOT do

- **No data bars** for the budget. They look nice in screenshots but add visual noise without information; the numeric tile already shows the value.
- **No icon sets** for the trend flag. The text labels (`Improved` / `Declined` / `No change`) are clearer than arrow icons in a spreadsheet.
- **No chart for the distribution.** The numeric counts are sufficient; adding a chart adds an artifact that needs to update on every change and complicates the workbook's mental model.

## Sheets-specific note

Google Sheets' conditional formatting UI is similar but uses different rule syntax. For text-match rules ("contains", "equals"), translate directly. For formula-based rules, Sheets uses `=$F2<0` the same way Excel does. Static fills are identical. Color hex codes work in both.
