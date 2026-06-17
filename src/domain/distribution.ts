// Distribution summary — Epic 7.
// Counts placed members per band, plus a separate n/a counter.
// Unplaced members are excluded from band totals (Epic 7 AC).

import { bandFor, isPlaced } from './band.ts'
import type { BandKey, Member } from './types.ts'

export type Distribution = Record<BandKey, number>

const EMPTY: Distribution = {
  extraordinary: 0,
  great: 0,
  meet: 0,
  partial: 0,
  below: 0,
  na: 0,
}

export function computeDistribution(
  members: ReadonlyArray<Member>,
): Distribution {
  const counts: Distribution = { ...EMPTY }
  for (const m of members) {
    if (m.na) {
      counts.na++
      continue
    }
    if (isPlaced(m)) {
      counts[bandFor(m.r, m.p)]++
    }
    // Unplaced (no na, no scores) contributes to nothing.
  }
  return counts
}
