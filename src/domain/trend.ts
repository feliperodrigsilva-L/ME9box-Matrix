// Cycle-over-cycle trend flag — Epic 5.
//
// Compares the new placement's band to the recorded last-cycle band, ranked
// Below < Partial < Meet < Great < Extraordinary. Suppresses the flag entirely
// when there's no prior rating, when the prior is 'na', or when the current
// member is n/a or unplaced — so a new joiner never reads as a fake improvement.

import { bandFor, isPlaced } from './band.ts'
import { BAND_RANK } from './types.ts'
import type { Member } from './types.ts'

export type TrendDirection = 'up' | 'down' | 'same'

export interface TrendFlag {
  direction: TrendDirection
  /** Glyph for inline display; matches the prototype's symbols. */
  arrow: '↑' | '↓' | '→'
  /** Human label for tooltips, badges, and CSV export. */
  label: 'Improved' | 'Declined' | 'No change'
}

/**
 * Compute the trend flag for a member, or null if no flag should be shown.
 *
 * Returns null when:
 *  - member is n/a or unplaced (no current band to compare)
 *  - lastBand is null (no prior rating recorded)
 *  - lastBand is 'na' (prior was not eligible — comparison is undefined)
 */
export function trendFor(m: Member): TrendFlag | null {
  if (m.na || !isPlaced(m)) return null
  if (!m.lastBand || m.lastBand === 'na') return null

  const currentKey = bandFor(m.r, m.p)
  if (currentKey === 'na') return null

  const cur = BAND_RANK[currentKey]
  const prev = BAND_RANK[m.lastBand]

  if (cur > prev) return { direction: 'up', arrow: '↑', label: 'Improved' }
  if (cur < prev) return { direction: 'down', arrow: '↓', label: 'Declined' }
  return { direction: 'same', arrow: '→', label: 'No change' }
}
