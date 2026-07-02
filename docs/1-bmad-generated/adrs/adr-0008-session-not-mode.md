# ADR-0008 — Same view, different session source — no mode toggle

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05 to 2026-06-10.

## Context

Epic 11 introduced department-overview functionality: a unified CSV (per-SEM exports merged in Excel/Sheets with an added `SEM` column) imported back into the tool to view the entire department on one grid.

The original Epic 11 framing assumed a "mode toggle" between Calibration mode and Department mode — two distinct UI configurations the user switches between.

The user reframed during build: *"We don't need to change status between calibration and department mode. Is the same view. But one is input data and the other is imported data. Is just a different session."*

## Chosen approach

**There is no mode UI. The view is the same in both cases.** What differs is:

1. **The data source.** Calibration session = the SEM's own roster (entered via the bench form). Department session = data parsed from an imported unified CSV.
2. **The permissions on edits.** Encoded as a `SessionPermissions` object on the session (later refined in ADR-0009).

A `Session` discriminated union carries both:

```ts
export type Session = CalibrationSession | DepartmentSession

interface CalibrationSession {
  kind: 'calibration'
  perms: SessionPermissions
  members: Member[]
}

interface DepartmentSession {
  kind: 'department'
  perms: SessionPermissions
  members: DepartmentMember[]   // adds sem, importedUnplaced
  sems: string[]
  filterSem: string | null
}
```

Components consume `perms.canPlace`, `perms.canSetNa`, `perms.canEditMetadata`, `perms.canAddRemove` rather than branching on `kind`. The same `<Bench>`, `<Grid>`, `<EditModal>` render either session.

## Design

- The Toolbar has different button sets depending on `kind` (Export CSV vs Export unified CSV; Clear all vs Back to calibration; Import is always present). This is not a "mode" — it's the toolbar adapting to what the session is.
- A small info banner appears when a department session is loaded: *"Imported session. Showing N people across M SEMs."* No mode chrome.
- The SEM filter dropdown only appears in department sessions (it has no meaning in calibration). Same posture: not a mode, just a UI element conditional on session shape.

## Alternatives considered

**Original framing — explicit mode toggle.** What Epic 11's pre-build acceptance criteria assumed. **Rejected** by the user during build for being unnecessary chrome. The view is the same; the data behind it is different.

**Two separate routes (`/calibration` and `/department`).** Could express the distinction via URLs. **Rejected** because the tool has no router and the URL gesture is invisible to non-technical users; importing a CSV is the gesture that switches sources.

**Two separate views with shared components.** Maximum visual distinction. **Rejected** for the same reason — unnecessary divergence given the tool already serves both flows from the same components.

## Consequences

**Positive:**

- Less UI surface to maintain: no mode-switching chrome, no "you are in X mode" indicators beyond the natural import banner.
- Components stay simple: they ask `session.perms.canPlace`, not `session.kind === 'calibration'`.
- Future session shapes (e.g., a hypothetical "review session" with different permissions) drop in cleanly as new variants of the union.

**Negative / trade-offs:**

- A new contributor reading the code has to follow the discriminated union and the `perms` object to understand what's editable when. The "session source" framing is clear once understood, but it's a step of indirection compared to "Calibration mode does X, Department mode does Y."
- Epic 11 ACs in the original spec used the word "Department mode" — those ACs needed an Implementation Note saying *"read 'Department mode' as 'department session'."* Captured in `product-epics-amended.md`.

## Decisions

- One view, two session shapes via `Session` discriminated union.
- `SessionPermissions` object governs what's editable; components consume the granular flags.
- No mode toggle UI; the natural "did I import a CSV?" gesture is the source switch.
- Imports of `Session`-typed values flow through `App.tsx` only; components receive primitives (members array, perms, callbacks).

## Subsequent reversals — see decision log

- The initial implementation made department sessions read-only (a single boolean `readOnly: true`). The user later asked for editability. ADR-0009 captures that reversal.
