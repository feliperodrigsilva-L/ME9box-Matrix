// Domain types for the 9-Box Talent Matrix.
//
// This module is React-free and persistence-free; it carries the product's
// invariants in the type system. Any component or storage adapter consumes
// these types but does not redefine them.

/** Score on either axis. Both Potential and Performance use 1..3. */
export type Score = 1 | 2 | 3

/**
 * The five band keys plus 'na'. Order is significant for ranking
 * (used by trend-flag logic): 'below' < 'partial' < 'meet' < 'great' < 'extraordinary'.
 * 'na' is intentionally outside the rank order — see `bandRank`.
 */
export type BandKey =
  | 'extraordinary'
  | 'great'
  | 'meet'
  | 'partial'
  | 'below'
  | 'na'

/** A member on the bench. The shape persisted to localStorage. */
export interface Member {
  /** Stable id assigned at creation; survives across sessions. */
  id: string
  /** Required, non-empty per Epic 1. */
  name: string
  /** Optional. */
  role: string
  /** Last cycle's classification, if recorded. `null` when none recorded. */
  lastBand: BandKey | null
  /** Marked not-eligible for this cycle. When true, `r` and `p` are null. */
  na: boolean
  /** Potential score 1..3, or null when unplaced or n/a. */
  r: Score | null
  /** Performance score 1..3, or null when unplaced or n/a. */
  p: Score | null
}

/** Display labels for each band. Long-form for legend, badges, exports. */
export const BAND_LABEL: Record<BandKey, string> = {
  extraordinary: 'Extraordinary',
  great: 'Great',
  meet: 'On Target Performance',
  partial: 'Partially Meets Expectations',
  below: 'Below Expectations',
  na: 'n/a',
}

/** Short labels for cramped UI surfaces (distribution summary tiles). */
export const BAND_LABEL_SHORT: Record<BandKey, string> = {
  extraordinary: 'Extraordinary',
  great: 'Great',
  meet: 'On Target',
  partial: 'Partially Meets',
  below: 'Below Exp.',
  na: 'n/a',
}

export const BAND_DESC: Record<BandKey, string> = {
  extraordinary: 'Consistently exceeds expectations',
  great: 'Fully meets & occasionally exceeds expectations',
  meet: 'Fully meets expectations',
  partial: 'Development required to fully meet expectations',
  below: 'Does not meet expectations. Needs significant improvement.',
  na: 'Not eligible',
}

/**
 * Rank order for trend comparison. n/a is intentionally absent: a placement
 * with na on either side suppresses the trend flag entirely (Epic 5 AC).
 */
export const BAND_RANK: Record<Exclude<BandKey, 'na'>, number> = {
  below: 1,
  partial: 2,
  meet: 3,
  great: 4,
  extraordinary: 5,
}

/** Plain-language hints shown next to score selectors in the edit modal. */
export const POTENTIAL_HINTS: Record<Score, string> = {
  1: 'Not yet ready',
  2: 'Developing',
  3: 'Ready now',
}

export const PERFORMANCE_HINTS: Record<Score, string> = {
  1: 'Below expectations',
  2: 'Meets expectations',
  3: 'Exceeds expectations',
}
