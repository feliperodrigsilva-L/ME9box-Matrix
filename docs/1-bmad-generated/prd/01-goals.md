# 2. Goals

**Demo goal.** A SEM (Senior Engineering Manager) opens the tool, adds their team, drags people onto the 9-box grid, sees the budget enforce honest distribution in real time, exports CSV. A department lead later imports the merged unified CSV (per-SEM exports combined in Excel/Sheets), rebalances people across teams against a department-wide budget, re-exports the unified CSV. Both flows feel native; the tool is invisible.

**Workflow goal.** The tool standardizes step 1 of LEGO's existing M&E calibration process — the per-SEM placements — and makes step 4 (department-wide rebalance) possible on the same grid SEMs used. Steps 2 and 3 (export, manual merge in Excel/Sheets) are unchanged because the CSV-as-contract model is deliberate.

**Non-goals.** Replacing the human calibration conversation. Acting as a system of record for HR data. Generating implementation artifacts (e.g. development plans from classifications). Quantitative validation that the bias-mitigation effect actually works at scale — see Risk §10. **Generalization beyond the M&E department** — the tool is built to LEGO's existing 5-band classification with the dept-lead workflow that follows; other departments may adopt it but the v0 is not parameterized for variation in band schemes, budget formulas, or org structures.

**Definition of done (v0).** v0 ships when *all* of the following are true:

1. The calibration session reproduces every behavior in the original 10 epics (`0-initial-input/nine-box-product-epics.md`).
2. The department session implements Epic 11 (import unified CSV, rebalance on the grid, re-export unified CSV).
3. CSV export and unified-CSV re-export round-trip losslessly — re-importing an exported file produces the same on-screen state.
4. The 5-band classification, the points-budget formula (4 × eligible headcount), the trend-flag suppression rules, and the n/a semantics all match the prototype's behavior verbatim.
5. The codebase is typed, tested (Vitest covering domain + persistence layers), and runnable from `dist/index.html` opened directly from disk (no server required).
6. The font-license open question (P-1, see §3 Prerequisites) is resolved via the local-only deployment posture or by a license confirmation, not unresolved.
