# ADR-0010 — Persistence removed; both sessions are session-only

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-10.

## Context

The prototype used `localStorage` to persist the calibration roster across browser sessions. Epic 8 of the original product spec is *"Persistence — the manager never loses work between sessions."*

The refactor preserved this behavior with a versioned `localStorage` layer at `src/persistence/storage.ts`, including a graceful migration path from prior schema versions (`ninebox-v3` → reads `ninebox-v2` → reads `ninebox-members-v1`).

After Epic 11 was implemented, the user asked for two changes:

1. *"Removing the Persistence."*
2. *"I need to keep the people in the bench when I drag and drop so I can view their status against last cycle."*

The first is a charter-level reversal of Epic 8.

## Chosen approach

**Persistence is removed. Both calibration and department sessions are session-only.** Closing the tab discards everything; the user exports CSV to preserve work across sessions.

The `src/persistence/storage.ts` module is **not deleted** — it stays on disk but is no longer imported by `App.tsx`. Orphaned `localStorage` keys (`ninebox-v3`, `ninebox-v2`, `ninebox-members-v1`) in users' browsers from prior versions are left in place; the tool no longer reads them. If persistence is ever reintroduced, the existing migration code becomes useful again.

App-level changes:

- `useEffect` hydration removed.
- `useEffect` save effect removed.
- `loadRoster` / `saveRoster` / `clearRoster` imports removed.
- The `hydrated` boolean state removed.
- Footer copy changed from *"Data is saved automatically and persists between sessions"* to *"Nothing is saved automatically. Export the CSV to keep your calibration before closing the tab."*

The companion change (bench shows everyone, not just unplaced) is a separate decision captured in the charter Amendment 2026-06-10. It is not strictly an architectural decision — it's a UI presentation change — and so it is not its own ADR.

## Design

`App.tsx` boots into an empty calibration roster. Adding people, placing them, exporting CSV, closing the tab → next visit is an empty roster again. No friction except the user's responsibility to export.

A SEM mid-calibration who closes the tab loses everything. This is intentional. The pre-read memo describes the calibration as *a session conducted in the room with the team* — not an asynchronous, save-and-resume workflow.

## Alternatives considered

**Keep persistence as it was.** What the prototype did and what the refactor initially preserved. **Rejected** by the user's direct ask. The implicit reasoning (inferred from earlier conversation): persistence makes the tool feel like a system of record for HR data, which it is not; the CSV is the system of record.

**Make persistence opt-in (off by default).** A toggle in a settings UI. **Rejected as out of scope for v0** because the settings UI doesn't exist; opt-in persistence would mean inventing a settings model for a single toggle. Reconsidered as a Phase post-v0 question if real demand surfaces.

**Persist for a short window only (e.g., 1 hour after last edit).** Mitigates tab-crash data loss without long-term HR-data-on-disk concerns. **Rejected** as too clever; the simple "session-only" rule is easier to explain.

**Server-side persistence.** Defeats the no-backend decision (ADR-0001). Out of scope.

## Consequences

**Positive:**

- The "no HR data on disk" property is now end-to-end. Browsers don't accumulate old calibrations.
- The CSV export is the only durable artifact the tool produces — clarifies the model.
- Removes the migration path as a maintenance liability (it still exists in code, but it's unused).
- Both sessions (calibration and department) now have the same persistence posture (none), which removes a special case.

**Negative / trade-offs:**

- Tab crash mid-calibration loses work. Mitigation: footer warning, Export CSV is the documented save gesture, the SEM can re-import their own export to recover. Real risk: someone loses an hour of work in the first month and asks for persistence back.
- Epic 8 of the original spec is retired. The amended epics doc carries `[AMENDED 2026-06-10 — RETIRED]` on Epic 8 and a note explaining why.
- A SEM who's used the prototype expects persistence. The refactor breaks that expectation.

## Decisions

- No persistence. Both sessions are session-only.
- The persistence module stays on disk but unimported.
- Orphaned `localStorage` keys are left in place (non-destructive) for any future reintroduction of persistence to find.
- Epic 8 retired in the amended epics doc.

## Subsequent reversals — see decision log

- This decision is itself a reversal of an earlier-built behavior. The decision log entry from 2026-06-10 captures the user's ask and the trade-off acceptance.
- A future reintroduction of persistence as opt-in is named as a Vision Phase post-v0 question; not yet decided.
