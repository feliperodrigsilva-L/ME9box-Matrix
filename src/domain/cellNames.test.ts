import { describe, expect, it } from 'vitest'
import { cellNameFor } from './cellNames.ts'
import type { Score } from './types.ts'

describe('cellNameFor', () => {
  it('returns a non-empty name for every cell on the 3×3 grid', () => {
    const scores: Score[] = [1, 2, 3]
    for (const r of scores) {
      for (const p of scores) {
        const name = cellNameFor(r, p)
        expect(name).toBeTruthy()
        expect(name.length).toBeGreaterThan(0)
      }
    }
  })

  it('matches the screenshots: 8 verbatim names', () => {
    expect(cellNameFor(3, 1)).toBe('Potential Gem')
    expect(cellNameFor(3, 2)).toBe('High Potential')
    expect(cellNameFor(2, 1)).toBe('Inconsistent Performer')
    expect(cellNameFor(2, 2)).toBe('Key Players')
    expect(cellNameFor(2, 3)).toBe('High Performer')
    expect(cellNameFor(1, 1)).toBe('Under Performer')
    expect(cellNameFor(1, 2)).toBe('Effective Performer')
    expect(cellNameFor(1, 3)).toBe('Strong Performer')
  })

  it('3:3 currently uses the placeholder "Top Talent"', () => {
    // When the canonical name is decided, update both the implementation
    // and this test in lockstep.
    expect(cellNameFor(3, 3)).toBe('Top Talent')
  })
})
