// Band determination — the scoring logic Epic 2 owns.
// Pure functions. No React, no storage.

import type { BandKey, Member, Score } from './types.ts'

/**
 * Map a (Potential, Performance) coordinate pair to its band.
 * Total 6 → Extraordinary, 5 → Great, 4 → On Target, 3 → Partially Meets, 2 → Below.
 *
 * Note that 1:3 and 3:1 both sum to 4 and therefore classify as On Target,
 * the same as 2:2. That is intentional and follows directly from the sum rule
 * (Epic 2 acceptance criteria).
 */
export function bandFor(r: Score, p: Score): BandKey {
  const total = r + p
  switch (total) {
    case 6:
      return 'extraordinary'
    case 5:
      return 'great'
    case 4:
      return 'meet'
    case 3:
      return 'partial'
    case 2:
      return 'below'
    /* c8 ignore next 2 — unreachable with Score typed 1|2|3 */
    default:
      throw new Error(`Unreachable: invalid score sum ${total}`)
  }
}

/** A member is "placed" when not n/a and both scores are set. */
export function isPlaced(m: Member): m is Member & { r: Score; p: Score } {
  return !m.na && m.r != null && m.p != null
}

/** The cost of a placement. Equal to r + p, range 2..6. */
export function costOf(r: Score, p: Score): number {
  return r + p
}
