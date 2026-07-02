# 8. Out of Scope (v0)

Each entry below is **deferred deliberately, not by oversight**.

- **Authentication, user accounts, SSO.** v0 is a single-user tool; the browser is the auth boundary.
- **Multi-user real-time collaboration.** No shared state, no live cursors, no CRDT. The CSV roundtrip is the collaboration model.
- **Server-side persistence.** No database, no API. `localStorage` is also out of scope per NFR-2.
- **HR system integrations.** No Workday, SAP, ADP, or anything similar. The tool produces CSV; downstream systems consume CSV via their own import paths.
- **LLM features.** No auto-classification suggestions, no summarization, no natural-language interaction. The product's central idea is the points-budget *constraint* — adding LLM-assisted placement would be working against the constraint, not with it.
- **Mobile native app.** Responsive web is the platform. No iOS, no Android.
- **Cross-cycle historical tracking.** The tool knows about *one* prior cycle (the trend flag). It does not maintain history beyond that. If multi-cycle history becomes important, the unified CSV is the system of record (the dept lead can keep a folder of dated unified CSVs).
- **Audit logging.** No record of who changed what when. Single-user; the conversation is the audit trail.
- **Custom band schemes.** The 5-band scheme is hard-coded to LEGO's existing classifications. Extracting this into configuration is out of scope until another department asks.
- **Custom budget formulas.** The 4-points-per-head constant is configurable in code but the UI does not expose it. Same posture as the band scheme.
- **Internationalization.** All UI copy is in English. The CSV column names are in English (the unification spec is the contract). No i18n framework, no string extraction.
- **Cell-archetype editing.** The 9 cell archetype names (Potential Gem, High Potential, Top Talent, etc.) are hard-coded in `src/domain/cellNames.ts`. Editing them requires a code change. Out of scope for v0; the names are stable enough not to need configurability.

## Fallback-cut order if v0 itself slips

If implementation runs short of a target date, capabilities are dropped in this order:

1. **First to cut: visual polish.** Brick-stud accent, full LEGO Typewell stack, LEGO Connect palette refinement. The tool works without these; it just looks less LEGO.
2. **Then: cell archetype names.** The 5-band classification is canonical; the 9-cell archetype names are decorative. Drop the cell-name layer entirely if needed.
3. **Then: per-SEM filter in department session.** The whole department on one grid is still useful without a filter; it's just denser.
4. **Then: trend flag.** Last-cycle comparison is helpful but not essential; the calibration works without it.

**Never cut: the budget mechanic, the 5-band classification, the CSV export, the n/a semantics.** Those are the product. Cutting them produces a different (worse) tool.
