# ADR-0003 — Domain layer has no React dependency

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place during the build, 2026-06-05 to 2026-06-10.

## Context

The 9-Box tool has real domain logic that is independent of how it is rendered: band determination from a (Potential, Performance) coordinate pair, budget calculation, trend-flag derivation, distribution counting, CSV serialization and parsing, session-permission rules.

If those rules live inside React components, they're hard to test in isolation, hard to reason about, and they bind the *what* of the product to the *how* of one specific UI framework.

## Chosen approach

`src/domain/` is pure functions. **No React imports anywhere in `src/domain/`.** No JSX, no hooks, no React state. Just typed inputs, typed outputs, pure logic. Same posture for `src/persistence/`.

Components import from `domain/`. `domain/` never imports from `components/`. The dependency arrow points one way.

```
domain/types.ts          → BandKey, Member, Score, BAND_LABEL, BAND_RANK
domain/band.ts           → bandFor, costOf, isPlaced
domain/budget.ts         → POINTS_PER_EMPLOYEE, computeBudget
domain/trend.ts          → trendFor (with all the suppression rules)
domain/distribution.ts   → computeDistribution
domain/csv.ts            → serializePerSemCsv, parseUnifiedCsv, serializeUnifiedCsv
domain/session.ts        → CalibrationSession, DepartmentSession, SessionPermissions
domain/cellNames.ts      → cellNameFor
domain/order.ts          → BAND_DISPLAY_ORDER
domain/id.ts             → newMemberId
```

Each file has a `.test.ts` sibling exercising it in isolation. The full domain is testable without mounting a single React component.

## Design

- Types are exported from `domain/types.ts`; everything else imports from there.
- Pure functions are total where possible (e.g., `bandFor(r, p)` is total over the 3×3 grid; `cellNameFor` is total over the 3×3 grid).
- Where a function returns null for "no result" (e.g., `trendFor` returns `null` when no flag should be shown), the null is the signal — components branch on it.
- Discriminated unions encode the session model so TypeScript catches missing cases at compile time.

## Alternatives considered

**Inline domain logic in components.** What the prototype does. **Rejected** because it conflates rendering with rules, makes testing the rules require DOM, and forces every reader to read JSX to understand the math.

**Object-oriented domain — classes for Member, Cell, Session.** Possible. **Rejected** because pure-functions-on-typed-records is a smaller surface, easier to serialize (the `Member` type is trivially JSON-able), and avoids the question of `this` binding in render paths.

**Redux Toolkit for state + selectors as the domain.** RTK's selector model is exactly the "compute X from state" pattern this ADR describes. **Rejected** because RTK is a bigger commitment than the tool needs — a small reducer in `src/state/` plus pure functions in `src/domain/` covers the same ground without the framework.

## Consequences

**Positive:**

- Every product rule is testable in isolation. Vitest covers band math, budget math, trend-flag suppression, CSV round-trip, session-permission gating without touching React.
- Components stay thin: they consume domain functions and render the result.
- The product's rules port cleanly off React if a future UI question demands a different framework.
- Reasoning about a bug starts by asking which layer it's in. "Wrong band on the badge" → check `bandFor`; "wrong styling on the badge" → check the component.

**Negative / trade-offs:**

- More files. A reader has to follow imports to see how a calibration ends up rendered.
- Components must be careful not to re-derive domain values inconsistently. (Mitigated: every component imports the same `bandFor`, `costOf`, `trendFor` — no parallel implementations.)

## Decisions

- The dependency arrow is one-way: components → domain.
- New rules land in `src/domain/` first, with tests, before anything renders them.
- The persistence layer (`src/persistence/`) follows the same rule — no React imports — even though it's now unimported (see ADR-0010).
