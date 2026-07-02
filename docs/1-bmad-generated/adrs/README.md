# ADRs — 9-Box Talent Matrix

Ten architectural decisions captured retroactively from the build. Each ADR lives in its own file so a partial write loss only affects one decision, not the whole set. Order is roughly chronological by when the decision was *made* during the build, not necessarily when it would have been recorded if ADRs had been written live.

## Index

| # | File | Decision |
|---|---|---|
| 0001 | [`adr-0001-no-backend.md`](adr-0001-no-backend.md) | No backend; CSV is the cross-SEM contract |
| 0002 | [`adr-0002-stack.md`](adr-0002-stack.md) | Vite + React + TypeScript over heavyweight starters |
| 0003 | [`adr-0003-domain-react-separation.md`](adr-0003-domain-react-separation.md) | Domain layer has no React dependency |
| 0004 | [`adr-0004-csv-shared-schema.md`](adr-0004-csv-shared-schema.md) | CSV column shape lives once, shared between exporter and importer |
| 0005 | [`adr-0005-state-tokens.md`](adr-0005-state-tokens.md) | Selective LEGO Connect state-color adoption |
| 0006 | [`adr-0006-typewell.md`](adr-0006-typewell.md) | Full LEGO Typewell typography stack |
| 0007 | [`adr-0007-light-touch-palette-stud.md`](adr-0007-light-touch-palette-stud.md) | Light-touch band-palette swap and brick-stud accent |
| 0008 | [`adr-0008-session-not-mode.md`](adr-0008-session-not-mode.md) | Same view, different session source — no mode toggle |
| 0009 | [`adr-0009-department-editable.md`](adr-0009-department-editable.md) | Department session is editable (not read-only); unified-CSV re-export |
| 0010 | [`adr-0010-no-persistence.md`](adr-0010-no-persistence.md) | Persistence removed; both sessions are session-only |

## Format

Each ADR follows the team's existing template (Status / Context / Chosen approach / Design / Alternatives considered / Consequences / Decisions). Status is set to `PROPOSED — RECORDED RETROACTIVELY 2026-06-17` on every entry to make the retroactive nature explicit. The team uses six lifecycle labels (PROPOSED, ACCEPTED, REJECTED, DEPRECATED, SUPERSEDED, DRAFT); since these were all built rather than discussed-and-decided, none are `ACCEPTED` in the team's review-driven sense. They are recorded for reference, not for review approval.

## Honesty about retroactive ADRs

The known failure mode of retroactive ADRs is sanitization — they end up reading as "we did the right thing because we did it." These were written from the decision log, where alternatives were genuinely deliberated in real time. Each Alternatives considered section sources directly from the conversation history; the trade-offs are real, not hindsight.

Where a decision was reversed during the build (the persistence story has three reversals; the Epic 11 framing has three reframings; the typography went through four iterations), the ADR captures the *current* decision and a Consequences note pointing at the prior reversals in the decision log.
