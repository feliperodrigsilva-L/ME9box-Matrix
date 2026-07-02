# ADR-0007 — Light-touch band-palette swap and brick-stud accent

## Status

PROPOSED — recorded retroactively 2026-06-17 from the conversation that took place 2026-06-05.

## Context

The user shared additional LEGO Connect calibration reference materials (band visuals as LEGO bricks, sans-serif typography, white background, a different band palette, named cell archetypes, side-by-side reference table). The question: how much of this should the tool adopt?

Five distinct decisions sat in the materials:

1. Bricks as the cell shape primitive.
2. Sans-serif everywhere.
3. White background.
4. A LEGO Connect-aligned band palette (blue 3:3, dark green Great, light green On Target, amber Partial, red Below).
5. Named cell archetypes per cell ("Rising Star," "Key Players," etc.).

The user's directive was *"inspiration only — light touch."*

## Chosen approach

**Light-touch adoption: palette swap + brick-stud accent only. Keep warm paper background, keep rounded-rectangle cells, no white-background dashboard look.**

Specifically:

- **Band palette** swapped to LEGO Connect colors:
  - Extraordinary (3:3) = bright blue (`support-primary-muted`)
  - Great (3:2, 2:3) = dark green (`support-positive-default`)
  - On Target (3:1, 2:2, 1:3) = light mint (later tweaked twice, see decision log)
  - Partially Meets (2:1, 1:2) = amber (`support-warning-default`)
  - Below (1:1) = strong red (`support-negative-default`)
  - n/a unchanged (stone)
- **Brick-stud accent** on each grid cell: a small `30px × 12px` rounded bump on the top edge via a `::before` pseudo-element, picking up the band color via `currentColor`. The cell body remains a rounded rectangle.
- **Warm paper background preserved** as a calming counterweight to the brighter palette.
- **Cell-archetype names** added as a second taxonomy layer beneath the band label (eight verbatim from the LEGO materials; the 3:3 cell uses "Top Talent" as a working placeholder pending a canonical name).

A **two-reds problem** surfaced: the band Below now uses the same red as `--state-negative` from ADR-0005. To keep the band semantics distinct from error semantics:

- Below band → strong red (`support-negative-default` rgb(221,0,0))
- State negative (over-budget bar, danger buttons) → muted red (`support-negative-muted` rgb(255,85,79))

Two different "bad" with different intensities.

## Design

The brick-stud is a single CSS rule using `currentColor`:

```css
.cell {
  position: relative;
  /* ... */
  margin-top: 10px;       /* room for the stud */
  color: var(--band-color);
}
.cell::before {
  content: '';
  position: absolute;
  top: -10px;
  left: 22px;
  width: 30px;
  height: 12px;
  border-radius: 6px 6px 4px 4px;
  background: currentColor;
  opacity: 0.75;
}
```

Each `.b-{band}` rule sets `color` so the stud automatically picks up the band tone. The legend swatches got matching mini-studs so the legend visually rhymes with the grid.

## Alternatives considered

**Full LEGO redesign.** White background, sans-serif everywhere, bricks as the cell shape, named-cell-as-the-only-label. **Rejected** by the user as too aggressive — *"light touch"* was the directive.

**No visual change at all.** Keep the bespoke palette. **Rejected** because the user's *"palette swap and bricks"* directive was unambiguous.

**Real bricks as cell shape.** Cells are full LEGO-brick silhouettes, not just rectangles with a stud. **Rejected** to avoid the toy-like risk of a calibration tool that looks like a toy. The stud is enough.

**Full design-system token import via npm.** Cleanest but the package was not available; same posture as ADR-0005.

**On Target as warm gold (out of green family).** Tried briefly when the user noted the two greens (Great and On Target) were too close. After the swap to gold, the user said *"keep on the way it was"* and we reverted to the lighter mint. Decision log captures this round-trip.

## Consequences

**Positive:**

- The tool reads as LEGO without losing the prototype's calm posture.
- The stud is a single CSS pseudo-element — adding/removing it is one rule.
- The two-reds resolution keeps band and state semantics visually distinct.

**Negative / trade-offs:**

- The two greens (Great = dark green, On Target = lighter mint) were not always immediately distinguishable on every screen. User pushback led to two iterations, captured in the decision log; final state has visibly different shades but they're still both green.
- Palette is now hardcoded (same as state colors in ADR-0005). Future refresh requires touching values in `global.css`.
- Charter invariant ("bespoke band palette") explicitly retired by Charter Amendment 2026-06-05.

## Decisions

- LEGO Connect-aligned band palette as described above.
- Brick-stud accent on cells (and miniature studs on legend swatches).
- Warm paper background preserved.
- Two-reds resolved via state-negative aliasing to the muted variant.

## Subsequent reversals — see decision log

- On Target shade was tweaked twice (lighter mint → warm gold → back to lighter mint).
- The two-greens-too-close question may resurface; current state is the user's chosen final.
