# 11. Vision

If v0 lands well, sequenced phases beyond it. None are committed; all are conditional on real demand.

- **Phase 2 — Brand-design polish.** LEGO Connect typography fully aligned, brick-stud accent extended to chips and legend, palette pulled from the official design-system tokens (currently hardcoded RGB values). Probably one design-team review and a half-day's work.
- **Phase 3 — Per-SEM mini-budget in department session.** A small budget panel per SEM alongside the department-wide total, so the dept lead can see at a glance which teams are over and under. Addresses the dept-budget mismatch risk in §10.
- **Phase 4 — Last-cycle pre-fill.** A SEM importing a previous-cycle unified CSV gets their own team pre-populated with last-cycle classifications recorded in the `Last Cycle` column. Saves manual data entry on every cycle.
- **Phase 5 — Cycle-over-cycle outlier flagging.** Beyond the per-person trend flag, automatic detection of teams whose distribution shifted significantly cycle-over-cycle. Useful for the dept-level conversation.
- **Phase 6 — A small backend.** Only if the CSV roundtrip becomes a real friction point and security/legal sign off on HR data leaving the browser. Strong default position: the CSV roundtrip is fine. The backend is the option of last resort, not first.

**Phase order is the recommended sequence; demand and feedback may reorder.** None of these are commitments.

# 12. Open Questions

Carried forward as live questions, not blockers. Many overlap with the brief's open questions; this PRD captures the implementation-side framing.

1. **LEGO Typewell font license posture for hosted deployment.** Local-only v0 sidesteps the question via the `local()` CSS fallback. If the tool gets hosted on a shared server, the `.otf` files in `public/fonts/` would distribute to every visitor — license confirmation needed first. Owner: Felipe + LEGO design / legal.
2. **The "Top Talent" placeholder for cell 3:3.** Eight cell archetype names came verbatim from LEGO Connect calibration reference materials; the original 3:3 name ("Rising Star") was rejected by Felipe. "Top Talent" is the working placeholder. The canonical name is open. Owner: Felipe.
3. **Per-SEM versus per-team budget posture in dept session.** §10 Risks names the case where the existing M&E culture operates per-team budgets that don't sum to the dept total. v0 ignores this; Phase 3 addresses it. Owner: depends on actual dept-session feedback.
4. **Whether to reintroduce persistence as an opt-in feature.** The current "no persistence" decision is deliberate (NFR-2) and traced through three reversals in the decision log. If post-v0 feedback shows tab-crash data loss is a real pain, opt-in `localStorage` (off by default, toggleable in a settings UI that does not exist yet) is the right shape. Owner: Felipe + post-v0 user feedback.
5. **Internationalization.** All strings are English. If the tool is adopted outside English-speaking LEGO regions, the Excel/Sheets unification step is the harder problem (different decimal separators, different CSV dialects) than the UI strings. Owner: deferred until anyone asks.
6. **Audit logging for the dept session.** Currently none. The dept lead's rebalance is private to their browser tab. If HR ever wants traceability, the export gesture + a date-stamped filename is the audit trail; richer logging requires a backend. Owner: deferred.
