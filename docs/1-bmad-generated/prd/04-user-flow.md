# 5. User Flow (v0)

Two real flows share one view. The view is the same in both cases; the data source and the permissions on edits differ. There is no mode toggle.

## 5.1 Calibration session (the SEM's own team)

1. SEM opens the tool. Empty roster, empty grid.
2. SEM adds each team member via the bench panel form (name, role, optional last-cycle classification). Each addition appears in the bench panel below the form.
3. SEM drags a person from the bench into a grid cell. The cell's coordinates set their potential and performance scores; their classification is computed from the sum (Epic 2). The person remains visible in the bench panel with an updated badge showing their current band, cost, and trend flag versus last cycle.
4. SEM continues placing people. The budget bar at the top of the screen updates in real time: budget = 4 × eligible-headcount, spent = sum of placed costs, remaining = budget − spent. Going over budget is allowed; the bar turns red and tells the SEM by how much they're over (Epic 4).
5. SEM marks anyone who shouldn't be rated this cycle as n/a via the modal. n/a clears any placement and removes the person from the budget calculation.
6. When done, SEM clicks Export CSV. A file downloads containing every person's name, role, last cycle, scores, cost, classification, and trend (Epic 9).

## 5.2 Department session (cross-team rebalance)

1. The dept lead receives per-SEM CSVs and merges them in Excel/Sheets, adding a leading `SEM` column to identify each row's owner. The unification spec (`unification-spreadsheet-spec.md`) is the operator guide.
2. Dept lead opens the tool — same URL, same view.
3. Dept lead clicks Import unified CSV in the toolbar. A file picker opens. They select the unified CSV.
4. The tool validates the file. If malformed, a red error banner names the failing column or row; the page does not change. If valid, the calibration view is replaced by the imported data: every person from every SEM appears in the bench panel (with their imported placement) and on the grid (in their current cell). A green info banner confirms how many people from how many SEMs are loaded. A SEM filter dropdown appears between the budget bar and the columns, defaulting to "All SEMs."
5. The budget bar shows department-wide numbers: 4 × eligible-imported-headcount. Same math, larger pool.
6. Dept lead drags people across teams to rebalance. Promoting one SEM's person above On Target requires demoting someone — possibly on a different team. The cross-team trade-off is the point.
7. Dept lead clicks Export unified CSV. The same column shape as the import — round-trippable — gets re-emitted with the rebalanced placements. Filename includes today's date.
8. Dept lead clicks Back to calibration. The imported data is discarded. The SEM's own roster (if any was loaded before the import) is restored.

## 5.3 What's not a flow

- There is no signup, no login, no account creation, no team management UI. The tool boots into either flow above based on what the user does next.
- There is no persistence between sessions. Closing the tab discards everything. The export gestures are the only durable artifacts the tool produces.
- There is no save button. The tool's only durable gesture is Export CSV (or Export unified CSV in the dept session).
