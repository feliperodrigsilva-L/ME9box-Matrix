---
title: "Product Brief: 9-Box Talent Matrix"
status: retroactive
created: 2026-06-05
reconstructed: 2026-06-17
owner: Felipe
related:
  initial_input: "../0-initial-input/"
  charter: "refactor-charter.md"
  epics: "product-epics-amended.md"
  decision_log: "../decision-log.md"
---

# Product Brief: 9-Box Talent Matrix

> **Provenance.** This brief was not produced during the original `bmad-product-brief` Discovery — that workflow pivoted to a refactor charter two turns in (see decision log, 2026-06-05 entry). It is reconstructed retroactively from the conversation history so the BMad artifact set is complete for demo purposes. Reading it alongside the Discovery pivot in the decision log shows *why* a charter was the right artifact and a brief was the wrong one: the strategic thinking was already done across `0-initial-input/`, and a brief synthesizing it would have been retroactive on day one.

## Executive Summary

LEGO M&E managers calibrate their teams through a bias-aware process: a 9-box talent grid layered on top of a 5-band classification (LEGO's existing scheme), with a per-manager points budget that mathematically blocks "everyone above On Target" without offsetting someone below. The mechanism is the product. Without the budget the tool is a plain 9-box grid; with the budget it forces honest distribution.

A working single-file HTML prototype already exists. It does the job, but it is one 446-line file with inline styles and inline JavaScript, no types, no tests, no module boundaries. Iterating on it, adding the missing capability (department-level cross-team rebalance via a unified CSV roundtrip), and handing it to a future contributor are all painful in its current shape.

This project is the refactor: keep every product invariant the prototype encodes, port to a maintainable React + TypeScript codebase, add the one missing capability that makes department-level calibration possible — a CSV import that loads the merged Excel/Sheets file produced by the dept lead from per-SEM exports.

## The Problem

Three concrete pains:

- **Rater bias is the whole reason for the tool.** Research on performance ratings traces more than half the variance in scores back to who is rating, not who is rated. The 9-box-with-budget mechanism deliberately structures the work the human brain does badly under load (judging a year against a standard) into a set of forced trade-offs. The pre-read memo (`0-initial-input/nine-box-preread.md`) is the strategic argument; the tool exists to operationalize it.

- **The prototype works but cannot evolve.** A single HTML file is fine for proof; it is hostile to iteration, testing, type safety, multiple contributors, or any product question that needs more than a grep-and-edit.

- **Department-level calibration has no tooling.** Each SEM (Senior Engineering Manager) calibrates their own team, exports CSV, and the dept lead manually merges everyone's CSVs in Excel/Sheets. There is no way to *view* the merged result on the same 9-box grid the SEMs used. The cross-team rebalance step the pre-read memo describes — *"we calibrate the whole M&E department as one"* — happens in a spreadsheet, not on a grid.

## The Solution

A maintainable web app, deliberately small. **Single-user, browser-local, no backend, no auth.** The CSV is the cross-SEM contract — exported by each SEM after their calibration, merged in Excel/Sheets by the dept lead, re-imported into the same tool for the cross-team rebalance, then re-exported as a unified CSV when the rebalance is done.

Two session shapes, one view:

- **Calibration session.** A SEM adds their team, places them on the grid, exports CSV. Persistence is session-only; the export is the durable artifact.
- **Department session.** The dept lead imports the unified CSV (per-SEM exports merged with an added `SEM` column). The same view renders all teams together against a department-wide budget. The dept lead drags people across teams to rebalance — the budget enforces real cross-team trade-offs. Re-export emits the unified CSV with the rebalanced placements; the file round-trips losslessly back into Excel/Sheets and back into the importer.

There is no mode toggle. The view is the same in both cases; the *source* of the data and the *permissions* on edits differ.

## What Makes This Different

There is no technical moat and the brief should not pretend otherwise. The moat is fit:

- **The 5-band classification matches what LEGO already uses.** The tool is not introducing a new rating scheme on top of an existing one — it is operationalizing the existing one with a constraint that prevents inflation.
- **The points-budget mechanism is the genuine product idea.** A plain 9-box grid does not exist for the same reason. The budget is what makes the tool different from every other talent-review surface.
- **CSV-as-contract over backend-coupling.** No server. No HR-data-on-disk concern. No auth. The tool fits inside LEGO's IT-approved tooling (the browser, Excel/Sheets) for the entire workflow.

## Who This Serves

- **Primary users.** Senior Engineering Managers (SEMs) running their own team's calibration. One SEM, one team, one browser.
- **Secondary user.** The M&E department lead running the cross-team rebalance, importing the unified CSV the per-SEM exports have been merged into.
- **Audience for the calibration outputs.** HR, talent reviewers, succession planning. They consume the unified CSV after the rebalance is final.

## Success Criteria

For the v0 build:

- Every behavior in `0-initial-input/nine-box-product-epics.md` (Epics 1–10) is preserved.
- A new Epic 11 is implemented: department-session import + edit + unified-CSV re-export.
- The codebase is small, typed, tested, and ports cleanly off `localStorage` later if a real product question demands persistence again.
- The prototype's deliberate visual choices (warm paper background, calm-but-professional posture) are preserved up front; brand alignment to LEGO Connect happens iteratively as the build matures, not as a big-bang redesign.

For the workflow, beyond the demo:

- A SEM running calibration spends time on judgement, not on tool friction.
- The dept lead's cross-team rebalance happens *on the grid*, not in a spreadsheet.
- The unified CSV roundtrip works without human merge-conflict resolution.

## Scope

**In for v0 (per the amended product epics):**

- Calibration session — Epics 1–10 from the original spec, preserved.
- Department session — Epic 11, new: unified-CSV import, in-grid edit, unified-CSV re-export.
- Visual posture — start with the prototype's warm-paper palette; iterate toward LEGO Connect alignment as a separate stream of work.
- Vite + React + TypeScript, Vitest for tests, no backend, no deploy pipeline.

**Explicitly out:**

- Authentication, user accounts, server-side state, multi-user real-time collaboration.
- Direct integration with HR systems (Workday, SAP, etc.).
- LLM features (auto-classification suggestions, summarization).
- Mobile app (responsive web is enough).
- Cross-cycle historical tracking beyond the existing "last cycle" trend flag.

## Vision

If v0 lands well:

- **Phase 2 — Branding and visual polish.** Adopt LEGO Typewell typography, LEGO Connect band palette, brick-stud accents on cells. Already done iteratively during v0; would be tightened with design-team review.
- **Phase 3 — Light-touch automation.** Pre-fill last-cycle classifications from a previous unified CSV; flag cycle-over-cycle outliers automatically.
- **Phase 4 — Possibly a small backend.** Only if the CSV roundtrip becomes a real bottleneck and security/legal sign off on HR data leaving the browser. Strong default position: the CSV roundtrip is fine.

## Open Questions

Carried forward as live questions, not blockers.

1. **LEGO Typewell font license.** The font files ship from `public/fonts/` for local-only v0. Hosting a built `dist/` on any shared surface where users may not have the font system-installed needs license confirmation. Currently sidestepped by `local()` fallback in CSS and not committing the `.otf` files.
2. **Department-session persistence.** Currently session-only by design (the unified CSV is the source of truth). If a dept lead's tab crashes mid-rebalance, work is lost; mitigation is "export early, export often." Whether to add session-only `localStorage` for the dept session is open.
3. **Cell archetype names.** Eight verbatim from the LEGO Connect calibration reference; one (3:3) currently uses "Top Talent" as a working placeholder pending a canonical name.
4. **Audit logging.** None today. Anything more than a single SEM's session would want it. Out of v0 by design; revisit when there's a reason.
