# 9-Box Talent Matrix — Documentation

Strategic, architectural, and process documentation for the 9-Box Talent Matrix project. Organized so a reader can walk the BMad workflow end-to-end and see what each phase produced.

## Read in order

1. **`0-initial-input/`** — what Felipe brought. The kickoff prompt, the strategic memo, the engineering spec, the working prototype.
2. **`1-bmad-generated/`** — what the BMad workflows produced. Brief, refactor charter, amended product epics, unification spec, PRD (owed), ADRs (owed).
3. **`decision-log.md`** — the canonical chronological record. Every product decision, every reframing, every reversal across the entire project. The most BMad-distinctive artifact.

## What's here, in detail

```
docs/
├── README.md                                ← this file
├── decision-log.md                          ← chronological audit trail (read this last for the full story)
├── 0-initial-input/
│   ├── README.md
│   ├── initial-briefing.md                  ← the kickoff prompt
│   ├── nine-box-preread.md                  ← the strategic memo
│   ├── nine-box-product-epics.md            ← the engineering spec (original 10 epics)
│   └── prototype.html                       ← the working single-file prototype
└── 1-bmad-generated/
    ├── brief.md                             ← BMad-shape product brief (retroactive)
    ├── refactor-charter.md                  ← engineering charter — invariants, scope, amendments
    ├── product-epics-amended.md             ← canonical epics with all build-time amendments (now 11 epics)
    ├── unification-spreadsheet-spec.md      ← operator guide for the manual CSV merge step
    ├── prd.md                               ← (owed) retroactive PRD synthesizing the above
    └── adrs.md                              ← (owed) retroactive ADRs in a single document
```

## What "owed" means

Two artifacts are not yet written:

- **`1-bmad-generated/prd.md`** — a retroactive PRD following the same shape used for the sibling `epic-to-adr` project (Overview / Goals / Prerequisites / Users / User Flow / FRs / NFRs / Out of Scope / Risks / Vision / Open Questions). Will synthesize the brief, charter, amended epics, and unification spec into a single product spec. Marked retroactive in the document itself, with explicit acknowledgment that the alternatives sections reflect *actually-considered* alternatives from the decision log, not invented hindsight.

- **`1-bmad-generated/adrs.md`** — ten architectural decisions from the build, captured in a single document following the team's ADR template (Status / Context / Chosen approach / Design / Alternatives considered / Consequences / Decisions). Each ADR carries a "recorded retroactively" note in its Status block, with the actual messy alternatives that were on the table at the moment, sourced from the decision log.

Both will land in this folder when written.

## Why the docs live in the same repo as the code

These docs were originally kept in a sibling folder (`~/Dev/9box-matrix-docs/`) for license-separation reasons — the strategic context contains LEGO-internal references that don't belong on a public personal-account GitHub remote. They were moved into the code repo when Felipe decided the demo value of having everything in one place outweighed the publishing concern.

If you are reading this on GitHub and the repo is public, the LEGO internal references are now indexable. If reading this from a clone, no concern. The content has not changed; only the location.

## What this is good for

This artifact set is itself a **BMad demo**. The framework's distinguishing value is not "ceremony for ceremony's sake" — it's that the artifacts *survive change*. A reader six months from now can read the decision log and understand why persistence was added then removed, why the typography went through four iterations, why Epic 11 was reframed three times. That kind of fidelity is rare in any documentation discipline; BMad is one of the few that produces it routinely.

The strongest single thread to walk through with a new BMad reader is **the Epic 11 evolution** in the decision log: mode-toggle → same-view-different-source → read-only → editable-with-rebalance. All three pivots are traceable, dated, and explained.
