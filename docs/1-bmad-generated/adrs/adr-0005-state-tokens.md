# ADR-0005 — Selective LEGO Connect state-color adoption

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05.

## Context

The prototype used a bespoke warm palette (mustard for On Target, terracotta for Partial, brick-red for Below, etc.) chosen for a "thoughtful HR tool, not corporate dashboard" feel. The user later shared LEGO Connect / Enterprise design-system color tokens — semantic state palette (`support-negative`, `support-positive`, `support-warning`) and brand colors.

The question was how much of the design system to adopt. Three options surfaced:

- (a) Full adopt — replace warm palette wholesale.
- (b) Selective — state colors only, keep bespoke band palette.
- (c) Reference only — sample colors without importing tokens.

## Chosen approach

**Option (b): selective adoption of state colors only.**

State colors (over-budget bar, healthy under-budget bar, at-zero warning, trend-up "Improved", trend-down "Declined", danger ghost buttons) come from LEGO Connect tokens:

- `--ds-color-support-negative-default` (red) → over-budget, danger
- `--ds-color-support-positive-default` (green) → healthy, improvement
- `--ds-color-support-warning-default` (amber) → at-budget warning

The bespoke band palette and warm paper background were preserved at this point in the build. Charter Amendment 2026-06-05 captured the carve-out: state semantics belong on the org-wide palette every other LEGO tool uses; product semantics (the band a person lives in) stay bespoke.

The design-system tokens are hardcoded RGB values in `src/styles/global.css` until the live `@lego/connect-theme-*` package is available; the values are aliased through `--state-*` variables so a future package swap is one place.

## Design

```css
/* Hardcoded design-system token values */
--ds-color-support-negative-default: rgb(221, 0, 0);
--ds-color-support-positive-default: rgb(0, 132, 57);
--ds-color-support-warning-default: rgb(246, 130, 38);

/* State aliases — components consume these, not the raw tokens */
--state-negative: var(--ds-color-support-negative-muted);  /* see ADR-0007 */
--state-positive: var(--ds-color-support-positive-default);
--state-warning: var(--ds-color-support-warning-default);
```

## Alternatives considered

**(a) Full design-system adoption.** Replace warm paper, replace Fraunces, replace band colors wholesale. **Initially rejected** in favor of the selective approach, but later reconsidered piecewise: typography went full Typewell (ADR-0006); palette went light-touch (ADR-0007). The "selective" stance held for state colors specifically.

**(c) Reference only — no tokens.** Just sample colors that look right. **Rejected** because future palette changes (dark theme, brand refresh) would require manual color hunting; aliased tokens make those changes one-place edits.

**Wait for the live `@lego/connect-theme-*` npm package.** Cleanest. **Rejected** because the package was not available to Felipe at the time and waiting blocked v0.

## Consequences

**Positive:**

- A LEGO user looking at the over-budget bar sees the same red they see in every other LEGO Connect tool's error states. Familiarity reduces cognitive load.
- The `--state-*` aliases mean future package adoption is mechanical.
- Band semantics (which band someone is in) stayed visually distinct from state semantics (is something an error or warning) at this point in the build.

**Negative / trade-offs:**

- Hardcoded RGB values are fragile to design-system updates. Mitigation: aliased through `--state-*`; future package swap is one-place.
- Two reds were going to coexist (band Below and state Negative) once the band palette later moved to LEGO Connect colors too — addressed in ADR-0007.

## Decisions

- State colors come from LEGO Connect support-* tokens.
- Band palette stayed bespoke at this point. (Later changed in ADR-0007.)
- Tokens hardcoded in `src/styles/global.css`; aliased through `--state-*`; package swap deferred.

## Subsequent reversals — see decision log

- This decision was partially superseded by ADR-0007 (band palette also moves to LEGO Connect colors, light-touch).
