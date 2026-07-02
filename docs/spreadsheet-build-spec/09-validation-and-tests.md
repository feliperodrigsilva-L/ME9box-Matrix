# 09 — Validation and tests

A simple sheet of formulas that should all evaluate to `TRUE` if the workbook is wired correctly. Build this, then exercise it with a small test roster (3–5 fake people) to catch wiring mistakes before a real SEM uses the workbook.

## Layout

Sheet name: `Tests`. Single column of `TRUE`/`FALSE` formulas with a description in column B.

| Cell | Formula | What it checks |
|---|---|---|
| A1 | `Test result` | (header) |
| B1 | `Description` | (header) |
| A2 | (formula) | T1 |
| B2 | (description text) | |
| ...etc... | | |

Apply the conditional format from file 08 (TRUE → green, FALSE → red). When everything is green, the workbook is wired.

## The test cases

### T1 — Empty workbook is sane

```excel
=AND(Summary!B2=0, Summary!D2=0, Summary!F2=0)
```

**Description**: With no data, budget = spent = remaining = 0.

### T2 — A single On-Target person spends to zero

Manually type one fake person on the Roster:
- Name: `Test1`
- Potential: `2`
- Performance: `2`

Then in Tests:

```excel
=AND(Summary!B2=4, Summary!D2=4, Summary!F2=0)
```

**Description**: One 2:2 → budget=4, spent=4, remaining=0.

### T3 — Adding a 3:3 over-spends by 2

Add a second fake person on the Roster:
- Name: `Test2`
- Potential: `3`
- Performance: `3`

Test:

```excel
=AND(Summary!B2=8, Summary!D2=10, Summary!F2=-2)
```

**Description**: Adding a 3:3 to a 2:2 roster overspends by 2.

### T4 — Marking n/a removes from budget

Change `Test2`'s Potential to `n/a`. (Performance can stay or also be set; either triggers `IsNa`.)

Test:

```excel
=AND(Summary!B2=4, Summary!D2=4, Summary!F2=0,
  COUNTIF(Roster!F2:F101, TRUE)=1)
```

**Description**: After marking the second person n/a, only the first person counts toward the budget.

### T5 — Trend flag suppression: no last cycle = no trend

Make sure Test1's Last Cycle is blank. Also ensure Test1 is placed (Potential and Performance both 2).

Test:

```excel
=Roster!K2=""
```

**Description**: A placed person with no recorded last-cycle band shows no trend flag.

### T6 — Trend flag suppression: last cycle = n/a → no trend

Set Test1's Last Cycle to `n/a`.

Test:

```excel
=Roster!K2=""
```

**Description**: A placed person whose last cycle was n/a shows no trend flag.

### T7 — Trend flag — Improved direction

Set Test1's Last Cycle to `Below Expectations`. Test1 is placed at 2:2 → On Target Performance.

Test:

```excel
=Roster!K2="Improved"
```

**Description**: Placed at higher band than last cycle → "Improved".

### T8 — Trend flag — Declined direction

Set Test1's Last Cycle to `Extraordinary`. Test1 is still placed at 2:2 (On Target).

Test:

```excel
=Roster!K2="Declined"
```

**Description**: Placed at lower band than last cycle → "Declined".

### T9 — Trend flag — No change

Set Test1's Last Cycle to `On Target Performance`. Still placed at 2:2.

Test:

```excel
=Roster!K2="No change"
```

**Description**: Same band as last cycle → "No change".

### T10 — Band lookup: 1:3 and 3:1 both classify as On Target

Add two more fake people:
- Test3: Potential=1, Performance=3
- Test4: Potential=3, Performance=1

Test:

```excel
=AND(Roster!I4="meet", Roster!I5="meet")
```

(Adjust row references — the row numbers depend on where Test3 and Test4 land.)

**Description**: 1:3 and 3:1 both sum to 4 and classify as On Target — the deliberate corner case from Epic 2.

### T11 — Distribution count is correct

After all the above edits, count the people in each band on the Roster. Then check the Summary distribution panel matches:

```excel
=AND(Summary!B8 = COUNTIF(RosterBandKey, "extraordinary"),
  Summary!B9 = COUNTIF(RosterBandKey, "great"),
  Summary!B10 = COUNTIF(RosterBandKey, "meet"),
  Summary!B11 = COUNTIF(RosterBandKey, "partial"),
  Summary!B12 = COUNTIF(RosterBandKey, "below"),
  Summary!B13 = COUNTIF(RosterIsNa, TRUE))
```

**Description**: The distribution panel's per-band counts match the actual Roster.

### T12 — Export sheet has the right column count

```excel
=COUNTA(Export!1:1)=8
```

**Description**: Export sheet has exactly 8 columns in the header row.

### T13 — Unification sheet has the right column count

```excel
=COUNTA(Unification!1:1)=9
```

**Description**: Unification sheet has 9 columns (SEM + the 8 per-SEM columns).

### T14 — Grid cell shows correct names

If Test1 is at 2:2, the Grid's C3 cell should contain Test1's name in the body text. This is hard to test exactly with a formula (depends on where in the multi-line string the name appears) but a simple substring check works:

```excel
=ISNUMBER(SEARCH("Test1", Grid!C3))
```

**Description**: Test1 placed at 2:2 appears in the Grid's C3 cell.

## Running the tests

After typing all the test cases:

1. Make sure your roster contains the test fakes (Test1 through Test4) configured as above.
2. Switch to the Tests sheet.
3. **Every cell in column A should be TRUE** (and green if you applied the file 08 conditional format).
4. If any are FALSE, click into that cell, read the description, and walk back through the corresponding sheet's formulas to find the wiring mistake.

## After tests pass

1. **Delete the four test fakes** from the Roster (rows for Test1 through Test4). Don't delete the Tests sheet — it's still useful for re-validation if you ever change the workbook.
2. **Hide the Tests sheet and the Config sheet** (right-click the tab → Hide). SEMs don't need to see them.
3. **Save** as the v1 workbook. You're done.

## What's NOT tested

- **Conditional formatting visually.** The tests check formula correctness, not whether band colors render correctly. Eyeball the Roster and Grid sheets to confirm.
- **CSV export round-trip with the app.** This requires opening the exported `.csv` in the actual 9-Box app's Import unified CSV gesture. Not a spreadsheet test; do it once after the build is green.
- **Performance with 100 people.** All formulas should work; no benchmarks. If the workbook feels sluggish at 100 rows, the likely culprit is the Grid sheet's `TEXTJOIN(...IF(...))` formulas — switch to helper-column approach if needed.

## Sheets-specific note

All the test formulas above use functions Sheets supports. The `COUNTIF(RosterBandKey, "extraordinary")` pattern works the same way. The conditional formatting in Sheets is configured per range with formula-based or value-based rules in the same way as Excel.
