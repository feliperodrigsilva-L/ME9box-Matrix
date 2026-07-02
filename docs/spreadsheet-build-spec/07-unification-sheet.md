# 07 — Unification sheet

The dept-lead's merge surface. Each SEM exports their per-SEM CSV from their own copy of this workbook (or directly from the app); the dept lead pastes them all here, identifies which SEM each row came from, and ends up with a unified CSV ready to share or re-import.

## Layout

Header row (row 1, exactly):

```
A1: SEM
B1: Name
C1: Role
D1: Last Cycle
E1: Potential
F1: Performance
G1: Cost
H1: Classification
I1: Change vs Last
```

Nine columns. The first is `SEM`; the other eight match the per-SEM CSV column shape. This is the unified-CSV contract from FR-31 and from `unification-spreadsheet-spec.md`.

## How the dept lead uses this sheet

1. **Receive per-SEM CSVs.** Each SEM has produced a CSV from their workbook's Export sheet (file 06) or from the app's per-SEM export. Each SEM's file has eight columns, no `SEM` column.

2. **Paste each SEM's data here, one block at a time.**
   - Open SEM Amelia's CSV in Excel (just open the `.csv` directly).
   - Select all data rows (skip the header).
   - Copy.
   - Switch to this Unification sheet.
   - Paste into B-row: e.g., paste at `B2`. The rows land in columns B through I.
   - Type `Amelia` in column A for every pasted row.
   - Repeat for Bo, Cee, etc., starting at the next empty row.

3. **Result:** every roster row from every SEM lives on this sheet, with column A identifying who it came from.

## Column A automation (optional but useful)

Instead of typing the SEM name on every pasted row, use a "fill down from above" pattern:

1. Type the SEM name once in the first row of each SEM's block.
2. Select the cells in column A below that should also have that name.
3. Type `=A2` (or whatever cell holds the name above) and `Ctrl+Enter` to fill.

Or — more reliable for multi-SEM merges — use this approach:

- Reserve one row between SEM blocks as a "marker" row containing only the SEM name in column A and nothing in columns B–I.
- After pasting, select column A, `Find & Replace` → check `Match entire cell contents` is OFF, replace blanks with `=A1` (or use Go To Special → Blanks → type formula).

Pick whichever feels less error-prone for you. The result must be: every data row has a non-empty value in column A.

## Validation

After all SEMs' rows are merged, verify before saving:

| Check | How |
|---|---|
| Every row has a SEM | `=COUNTIF(A2:A1000, "")` should equal the count of empty B-column rows (i.e., no orphan A-blank rows that have a Name) |
| Every row has a Name | `=COUNTIF(B2:B1000, "")` should equal the empty-row count |
| Classifications are valid | See file 09's validation suite |

## Saving as the unified CSV

Once the sheet is fully populated and validated:

1. Right-click the `Unification` tab → `Move or Copy` → `(new book)` → check `Create a copy` → OK.
2. In the new workbook, `File → Save As → CSV (Comma delimited)`.
3. Filename: `9box-department-{YYYY-MM-DD}-unified.csv` matches the convention from `FR-35`.
4. Save.

The result is a CSV that the 9-Box app's Import unified CSV button will accept.

## Importing back into the app

The app's `Import unified CSV` button (FR-30) opens a native file picker. Point it at the CSV you just saved. The app validates wholesale (FR-32) — if any row has issues, the app rejects the import with a specific error naming the failing column or row. Common issues to check before saving:

- **Extra rows of blanks** between SEM blocks (delete them).
- **Renamed columns** (don't rename — the app's importer is case-sensitive on column names).
- **Translated band labels** (don't translate — the app expects English labels).
- **`Cost` column populated when `Potential`/`Performance` are blank** (Excel may auto-format; check Unplaced and n/a rows have all three score columns blank).

The full error-mode list is in `docs/1-bmad-generated/unification-spreadsheet-spec.md` and was carried into Epic 11's acceptance criteria.

## What if a SEM's roster has no last-cycle data?

That's fine. The `Last Cycle` column (D in this sheet) will be blank for those rows. The app's importer accepts blank as "no prior rating recorded" (FR-21 trend-flag suppression handles it). No special action needed.

## Re-export after a department-level rebalance

The app's department session is editable (ADR-0009). After the dept lead imports the unified CSV into the app and rebalances people across teams, they click `Export unified CSV` (FR-35). The result is a CSV with the same column shape — droppable back into this workbook's Unification sheet for verification, or into Excel/Sheets directly for further processing.

The CSV is round-trip safe: this sheet → CSV → app import → app rebalance → app export → import back into a fresh copy of this sheet → identical column shape, with rebalanced placements.

## Sheets-specific note

Google Sheets' CSV download (`File → Download → Comma-separated values`) writes only the active sheet, so no "move to new workbook" step is needed. Same posture as the Export sheet (file 06).
