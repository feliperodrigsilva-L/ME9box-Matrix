// Per-cell archetype names. A second taxonomy layered on top of the 5-band
// classification: each of the 9 cells gets a descriptive name that captures
// who lives there, while the band (5 outcomes — Extraordinary, Great,
// On Target, Partially Meets, Below) still drives cost and budget math.
//
// Source: screenshots from the LEGO Connect calibration reference materials.
// Eight names verbatim from those slides; the 3:3 cell ("Rising Star" in the
// reference) was rejected by the product owner — currently using "Top Talent"
// as a working placeholder. Replace when the canonical name is decided.
//
// Display only. The band math (bandFor, costOf) ignores these entirely;
// changing a cell name changes display, not behavior.

import type { Score } from './types.ts'

/** Stable cell coordinate, e.g. '3:3' for top-right Extraordinary. */
type CellKey = `${Score}:${Score}`

const NAMES: Record<CellKey, string> = {
  // r=3 (Ready now) row — top of the grid
  '3:1': 'Potential Gem',
  '3:2': 'High Potential',
  // TODO(felipe): 3:3 name pending. "Rising Star" rejected from the
  // reference slides. "Top Talent" is a working placeholder — change here
  // when the canonical name is decided.
  '3:3': 'Top Talent',

  // r=2 (Developing) row — middle
  '2:1': 'Inconsistent Performer',
  '2:2': 'Key Players',
  '2:3': 'High Performer',

  // r=1 (Not yet ready) row — bottom
  '1:1': 'Under Performer',
  '1:2': 'Effective Performer',
  '1:3': 'Strong Performer',
}

/**
 * Look up the descriptive cell name for a (Potential, Performance) pair.
 * Total function across the 3×3 grid; never returns undefined.
 */
export function cellNameFor(r: Score, p: Score): string {
  return NAMES[`${r}:${p}`]
}
