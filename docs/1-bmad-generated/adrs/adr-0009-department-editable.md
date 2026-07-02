# ADR-0009 — Department session is editable; unified-CSV re-export

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-10.

## Context

Epic 11 was first built with the department session **read-only**. The dept lead could import a unified CSV and view all teams on the grid, but could not move anyone. The framing was "Department mode is a viewer; the unified CSV in Excel/Sheets stays the source of truth."

The user pushed back: *"We need to be able to change people around even after import mode. Because when we have the full view of the department is that we will change people around."*

That reframing is more faithful to the pre-read memo's description of the dept-wide calibration step: *"We bring all the teams together into one department-wide view. We look for the outliers and calibrate the whole M&E department as one."* The dept-level view is *exactly when* cross-team rebalancing happens — it isn't a snapshot to look at, it's a workspace to negotiate in.

Three open questions surfaced:

- **Q1.** Where do dept-session edits persist?
- **Q2.** Does the budget constraint apply during a department-level rebalance?
- **Q3.** Add/remove people in dept session?

## Chosen approach

**Q1 — Re-export the unified CSV.** Department-session edits are session-only inside the tool. To capture them, the dept lead clicks Export unified CSV, which emits the same column shape as the import (with the leading `SEM` column preserved on every row). The file round-trips: the re-exported CSV imports back into a fresh department session and reproduces the on-screen state. The unified CSV in Excel/Sheets remains the system of record.

**Q2 — Department-wide budget.** `4 × eligible-headcount-of-the-whole-import`. Promoting one SEM's person above On Target forces a demotion somewhere — possibly on a different team. Cross-team trade-offs are the point.

**Q3 — Place / move / n/a yes; add / remove / edit metadata no.** The imported population is locked to the unified CSV; the dept lead is rebalancing, not assembling. They can drag people, toggle eligibility, change scores via the modal — but they can't add new people, delete imported ones, or edit names/roles/last-cycle.

The previous boolean `readOnly: true` flag on the session was replaced with a granular `SessionPermissions` object:

```ts
interface SessionPermissions {
  canPlace: boolean
  canSetNa: boolean
  canEditMetadata: boolean
  canAddRemove: boolean
}

const CALIBRATION_PERMS: SessionPermissions = {
  canPlace: true,
  canSetNa: true,
  canEditMetadata: true,
  canAddRemove: true,
}

const DEPARTMENT_PERMS: SessionPermissions = {
  canPlace: true,
  canSetNa: true,
  canEditMetadata: false,  // names/roles locked to imported CSV
  canAddRemove: false,     // population locked to imported CSV
}
```

## Design

- A `serializeUnifiedCsv()` function in `src/domain/csv.ts` re-emits the unified shape, sharing a `formatMemberRow` helper with the per-SEM exporter so both produce byte-identical content for the eight common columns.
- App's `mutateDept()` helper updates department state in-place via `setDepartment`, since the calibration reducer doesn't understand `DepartmentMember` (which carries `sem` and `importedUnplaced`).
- Components were updated: `Bench`, `Grid`, `Cell`, `Chip`, `EditModal` consume the granular perm flags instead of a single `readOnly`.
- EditModal: name/role/lastBand inputs disabled (visible-but-locked) in dept session — tells the user "this is the imported value." Delete button hidden.
- Toolbar: Export CSV becomes Export unified CSV in dept session; Clear all becomes Back to calibration with a confirm-discard prompt.

## Alternatives considered

**Q1 — persist to localStorage alongside calibration.** Risky: HR data living in browser storage across sessions, with no way to clean it up except clearing all browser data. **Rejected** for the same data-on-disk concern that drove the no-backend decision.

**Q1 — keep session-only with no re-export.** What was built initially. **Rejected** because the dept lead's rebalance is the point of the dept-wide view; throwing it away on tab close defeats the purpose.

**Q2 — drop the budget constraint in dept mode.** The budget did its work at the SEM level; release it at dept level. **Rejected** because that loses what makes the tool different from a plain spreadsheet — the constraint is the product.

**Q2 — per-SEM mini-budgets only, no dept-wide total.** A dept lead sees each team's budget separately, no department-wide pool. **Considered as a potential Phase 3 addition** but rejected for v0 because the dept-wide pool is the simplest expression of the cross-team trade-off.

**Q3 — allow add/remove in dept session.** Lets the dept lead correct missing or duplicate people. **Rejected** because the unified CSV is the source of truth for who's in the calibration; corrections belong in the spreadsheet, not the tool.

## Consequences

**Positive:**

- The dept-level view is now genuinely useful as a workspace, not just a viewer.
- The unified-CSV roundtrip is symmetric: Excel/Sheets → tool → Excel/Sheets, with no information loss.
- The granular permission model handles "you can move them but not rename them" cleanly.
- Future session shapes (review-only, audit-only, etc.) drop into the same `SessionPermissions` model.

**Negative / trade-offs:**

- The dept lead's rebalance is lost if they close the tab without exporting. Mitigation: the Back to calibration button confirms via `window.confirm()` to guard against this; the footer copy reminds them to export.
- Two CSV serializers now exist (`serializePerSemCsv`, `serializeUnifiedCsv`). They share `formatMemberRow` so they cannot drift on per-row content, but the column-set entry points are distinct.
- The previous read-only behavior was a build-time investment that got reversed. Acceptable cost: the new behavior is more faithful to the actual M&E workflow.

## Decisions

- Department sessions are editable for placement, recalibration, and n/a — read-only for metadata and population.
- Department-wide budget math; cross-team trade-offs are the cross-team rebalance.
- Re-export emits the unified CSV with the `SEM` column preserved.
- The `SessionPermissions` object is the single source of truth for what's allowed in any session.

## Subsequent reversals — see decision log

- This decision itself is a reversal of the previous read-only build. The Epic 11 evolution (mode toggle → same-view-different-source → read-only → editable-with-rebalance) is the strongest single thread in the decision log; recommended demo material per `docs/README.md`.
