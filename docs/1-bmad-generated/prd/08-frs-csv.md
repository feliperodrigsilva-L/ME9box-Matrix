# 6.4 CSV export and import (Epics 9, 11)

## Per-SEM export (calibration session)

- **FR-25.** The Export CSV toolbar button serializes the current calibration roster to CSV with these columns in order: `Name`, `Role`, `Last Cycle`, `Potential`, `Performance`, `Cost`, `Classification`, `Change vs Last`.
- **FR-26.** Placed people show their scores, cost, band label (full form, e.g., "On Target Performance"), and trend label ("Improved" / "Declined" / "No change" / blank).
- **FR-27.** Unplaced people show "Unplaced" as the classification with blank scores and blank cost.
- **FR-28.** n/a people show "n/a (not eligible)" as the classification with blank scores and blank cost.
- **FR-29.** All CSV values are quoted with double quotes; embedded double-quotes are escaped by doubling. Filename: `nine-box-matrix.csv`.

## Unified-CSV import (department session, Epic 11)

- **FR-30.** The Import unified CSV toolbar button opens a native file picker. Selecting a file triggers parsing and validation.
- **FR-31.** A unified CSV has the same eight columns as the per-SEM export plus a leading `SEM` column identifying each row's owner. Required columns: `SEM`, `Name`, `Role`, `Last Cycle`, `Potential`, `Performance`, `Cost`, `Classification`, `Change vs Last`.
- **FR-32.** Validation is wholesale, not row-by-row. If any required column is missing, any row has empty `SEM` or `Name`, any classification is unrecognized, any score is non-integer or out of range, or the file is empty / unparseable, the import is rejected with a clear single error message and the calibration view is preserved unchanged.
- **FR-33.** A successful import switches the view to a department session: the imported rows become the new roster, displayed both in the bench panel and on the grid (in their imported placements). The budget recalculates against department-wide eligible headcount.
- **FR-34.** A SEM filter dropdown appears between the budget bar and the columns. Default value is "All SEMs"; selecting a single SEM narrows the bench and grid to that SEM's people only. The budget bar continues to show department-wide numbers regardless of filter.

## Unified-CSV re-export (department session, Epic 11 amendment)

- **FR-35.** The Export unified CSV toolbar button (replacing Export CSV in department sessions) emits the same column shape as the import — the `SEM` column is preserved on every row from the imported source. Filename: `9box-department-{YYYY-MM-DD}-unified.csv`.
- **FR-36.** The re-exported file round-trips: importing it produces the same on-screen state.

## Back to calibration (department session)

- **FR-37.** The Back to calibration toolbar button (replacing Clear all in department sessions) discards the imported data and returns to the calibration view. If the calibration roster has any unsaved members, they are preserved.
