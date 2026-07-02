# ADR-0001 — No backend; CSV is the cross-SEM contract

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05.

## Context

The 9-Box Talent Matrix is a calibration tool for LEGO M&E managers. Each SEM (Senior Engineering Manager) calibrates their own team. The dept lead aggregates per-SEM results into a department-wide view to find outliers and rebalance.

The original prototype was a single-file HTML/CSS/JS app with `localStorage` persistence — single-user, no server, no auth. The refactor question was whether to keep that posture or evolve to "a modern frontend / backend approach" (Felipe's kickoff prompt).

A backend would mean: a server, an API, some store for HR data, authentication for SEMs, multi-tenant access controls. A backend would enable: multi-user calibration sessions, server-side merging of per-SEM exports (no manual Excel/Sheets step), audit logs, persistent history.

## Chosen approach

**No backend.** The tool is a static frontend. The cross-SEM aggregation step happens in Excel/Sheets manually — each SEM exports CSV, the dept lead pastes the per-SEM CSVs together with an added `SEM` column to make a unified CSV, then imports the unified CSV into the same tool for the cross-team rebalance.

The CSV is the contract. Both ends — the per-SEM export and the unified-CSV import — share the same column shape (the unified file adds one leading `SEM` column). The roundtrip is lossless: an exported file can be re-imported and produces the same on-screen state.

## Design

- Static `dist/` folder produced by `vite build` runs from disk (`base: './'` in `vite.config.ts`). No deploy pipeline, no server.
- Each user's data stays in their own browser. HR data never leaves the user's machine except via deliberate CSV download.
- The dept lead's manual merge step is documented in `unification-spreadsheet-spec.md`.

## Alternatives considered

**Build a small backend.** A Flask or FastAPI server with SQLite-backed state for SEMs and dept leads. **Rejected** because:

- HR data on a server requires security/legal review at LEGO that adds weeks before the tool is usable.
- Multi-tenant access controls (one SEM should not see another's calibration) add real surface.
- The manual Excel/Sheets unification step is **already part of the existing M&E calibration workflow** per the pre-read memo — automating it is not a real pain point.
- A backend buys multi-user features the tool does not need; v0 is single-user-at-a-time by design.

**Use Firebase or a Supabase-like BaaS.** Faster to set up than a custom backend. **Rejected** for the same HR-data-on-third-party-server concern, plus the lock-in.

**Use the LEGO Connect platform's existing backend infrastructure.** Strongest theoretical fit. **Rejected** because integration with LEGO Connect was not on the table for v0; getting onto Connect's deployment path is a separate, multi-week conversation.

## Consequences

**Positive:**

- No security/legal review blocks v0.
- The tool runs from `dist/index.html` opened directly from disk — zero infrastructure.
- The CSV-as-contract model means the tool fits inside LEGO's IT-approved tooling (the browser, Excel/Sheets) for the entire workflow.
- Each SEM's data is private to their own machine; cross-SEM sharing is an explicit user gesture, never automatic.

**Negative / trade-offs:**

- The dept lead's manual CSV merge step is real friction, not zero. The unification spreadsheet spec mitigates this; future Phase 6 could add a backend specifically for the merge step.
- No audit trail across SEMs.
- A SEM who closes their tab loses their work (later mitigated by removing persistence entirely — see ADR-0010 — and accepting that CSV export is the only durable artifact).

## Decisions

- v0 is a static frontend. No backend.
- The CSV is the cross-SEM contract. The column shape is hard-coded in `src/domain/csv.ts` and shared between exporter and importer (see ADR-0004).
- Phase 6 of Vision keeps the door open for a backend if real demand materializes; the default position is the CSV roundtrip is fine.
