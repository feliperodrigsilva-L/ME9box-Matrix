# 6.3 Placement, trend, n/a (Epics 3, 5, 6)

- **FR-15.** A SEM can drag a person from the bench panel into a grid cell. Dropping sets their potential and performance scores from the cell's coordinates; their band and cost are computed and reflected in their bench badge.
- **FR-16.** A SEM can drag a placed person from one grid cell to another to recalibrate. Their scores, band, cost, and the budget update immediately.
- **FR-17.** A SEM can drag a person back to the bench drop zone to unplace them, returning them to the Unplaced state and refunding their cost.
- **FR-18.** A SEM can place or recalibrate a person via the edit modal as a non-drag alternative. The modal provides 1-to-3 segmented selectors for both axes with plain-language hints (e.g., "Ready now" for Potential 3, "Exceeds expectations" for Performance 3).
- **FR-19.** **A placed person remains visible in the bench panel** with their current placement badge (band + cost) and trend flag. They appear in both the bench and the grid simultaneously. (This is a charter amendment 2026-06-10 — the prototype filtered placed people out of the bench; the refactor inverts this so the bench is a full roster view.)
- **FR-20.** The trend flag compares a placed person's current band to their recorded last-cycle classification. The bands rank Below < Partially Meets < On Target < Great < Extraordinary. Higher rank shows "Improved" with an up arrow; lower shows "Declined" with a down arrow; equal shows "No change" with a horizontal arrow.
- **FR-21.** **No trend flag is shown when there is no prior rating recorded, or when either the prior or current value is n/a.** A new joiner never reads as a fake improvement.
- **FR-22.** The trend flag appears on the bench row, on the person's chip in the grid cell, and as a column in the CSV export.
- **FR-23.** A SEM can mark any person as not eligible (n/a) via the edit modal. n/a clears any current placement and removes the person from both the budget calculation and the band distribution counts. n/a people remain visible in the roster with a distinct badge.
- **FR-24.** Dragging an n/a person into a grid cell clears their n/a status and places them normally.
