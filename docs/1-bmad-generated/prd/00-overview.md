---
title: "PRD: 9-Box Talent Matrix — Overview"
status: retroactive
created: 2026-06-17
owner: Felipe
---

# PRD: 9-Box Talent Matrix

## 1. Overview

LEGO M&E managers need a calibration tool that operationalizes LEGO's existing 5-band classification scheme on a 9-box grid, with a points-budget mechanism that mathematically prevents grade inflation. A working single-file HTML prototype already exists; this project refactors it into a maintainable React + TypeScript codebase and adds the missing capability that lets the M&E department lead view and rebalance every team's calibration on the same grid via a unified-CSV roundtrip.

The product's central idea is **the budget as the constraint**. A plain 9-box grid lets a manager rate everyone above On Target. This one does not — every placement spends from a fixed pool (4 points × eligible headcount), so promoting one person above On Target requires offsetting someone below. That mechanism is the product. Everything else is supporting structure.

**This PRD is retroactive.** The build is finished. The PRD is captured here from the conversation history, the refactor charter, the amended product epics, the unification spec, and the decision log so the BMad artifact set is complete. The shape mirrors the sibling `epic-to-adr` PRD (Overview / Goals / Prerequisites / Users / User Flow / FRs / NFRs / Out of Scope / Risks / Vision / Open Questions). Where the original BMad-PRD pattern would surface alternatives, those alternatives are sourced from the decision log — what was actually considered at the moment, not invented hindsight.

Companion artifacts:

- `../brief.md` — strategic framing, the audience-vs-user distinction, the original problem statement.
- `refactor-charter.md` — invariants, scope boundaries, every product-shape amendment captured during the build.
- `product-epics-amended.md` — the canonical 11-epic spec with all build-time amendments.
- `unification-spreadsheet-spec.md` — the operator guide for the manual CSV merge step.
- `../../decision-log.md` — chronological audit trail.
