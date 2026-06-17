// Display order for legend, distribution summary, etc. Single source of
// truth so a future band reorder propagates without touching components.

import type { BandKey } from './types.ts'

/** Top-down: most desirable to least desirable, with n/a last. */
export const BAND_DISPLAY_ORDER: ReadonlyArray<BandKey> = [
  'extraordinary',
  'great',
  'meet',
  'partial',
  'below',
  'na',
]
