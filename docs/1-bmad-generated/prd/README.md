# PRD: 9-Box Talent Matrix

Retroactive PRD, split into small files. Read in numeric order. Each file is a section of what would normally be a single document; the split was done at write time because the conversation environment was unstable and small files survive better than large ones.

To read as a single document, concatenate in order:

```bash
cat 00-overview.md \
    01-goals.md \
    02-prerequisites.md \
    03-users.md \
    04-user-flow.md \
    05-frs-roster.md \
    06-frs-grid-budget.md \
    07-frs-placement-trend.md \
    08-frs-csv.md \
    09-nfrs.md \
    10-out-of-scope.md \
    11-risks.md \
    12-vision-open-questions.md \
    > prd.md
```

## Order

| # | File | Section |
|---|---|---|
| 00 | `00-overview.md` | §1 Overview |
| 01 | `01-goals.md` | §2 Goals (incl. Definition of Done) |
| 02 | `02-prerequisites.md` | §3 Prerequisites |
| 03 | `03-users.md` | §4 Users |
| 04 | `04-user-flow.md` | §5 User Flow |
| 05 | `05-frs-roster.md` | §6.1 Roster FRs |
| 06 | `06-frs-grid-budget.md` | §6.2 Grid + Budget FRs |
| 07 | `07-frs-placement-trend.md` | §6.3 Placement, Trend, n/a FRs |
| 08 | `08-frs-csv.md` | §6.4 CSV FRs |
| 09 | `09-nfrs.md` | §7 NFRs |
| 10 | `10-out-of-scope.md` | §8 Out of Scope |
| 11 | `11-risks.md` | §9–10 Risks |
| 12 | `12-vision-open-questions.md` | §11 Vision + §12 Open Questions |

## Provenance

This PRD is **retroactive**. The build is finished. The PRD is captured here from the conversation history, the refactor charter, the amended product epics, the unification spec, and the decision log. The Risks section in particular is sourced from real risk surfaces flagged during the build — not invented hindsight.

Same shape as the sibling `epic-to-adr` PRD: Overview / Goals / Prerequisites / Users / User Flow / FRs / NFRs / Out of Scope / Risks / Vision / Open Questions.
