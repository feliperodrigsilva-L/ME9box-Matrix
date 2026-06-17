import { describe, expect, it } from 'vitest'
import { bandFor, costOf, isPlaced } from './band.ts'
import type { Member } from './types.ts'

describe('bandFor', () => {
  it('top-right (3:3) is Extraordinary', () => {
    expect(bandFor(3, 3)).toBe('extraordinary')
  })

  it('totals of 5 (3:2 and 2:3) are Great', () => {
    expect(bandFor(3, 2)).toBe('great')
    expect(bandFor(2, 3)).toBe('great')
  })

  it('totals of 4 (2:2, 1:3, 3:1) are all On Target — the deliberate corner case', () => {
    expect(bandFor(2, 2)).toBe('meet')
    expect(bandFor(1, 3)).toBe('meet')
    expect(bandFor(3, 1)).toBe('meet')
  })

  it('totals of 3 (1:2 and 2:1) are Partially Meets', () => {
    expect(bandFor(1, 2)).toBe('partial')
    expect(bandFor(2, 1)).toBe('partial')
  })

  it('bottom-left (1:1) is Below Expectations', () => {
    expect(bandFor(1, 1)).toBe('below')
  })
})

describe('isPlaced', () => {
  const base: Member = {
    id: 'm1',
    name: 'Test',
    role: '',
    lastBand: null,
    na: false,
    r: null,
    p: null,
  }

  it('returns false when both scores are null', () => {
    expect(isPlaced(base)).toBe(false)
  })

  it('returns false when only one score is set', () => {
    expect(isPlaced({ ...base, r: 2, p: null })).toBe(false)
    expect(isPlaced({ ...base, r: null, p: 2 })).toBe(false)
  })

  it('returns true when both scores are set and not n/a', () => {
    expect(isPlaced({ ...base, r: 2, p: 2 })).toBe(true)
  })

  it('returns false when n/a, even if scores are present', () => {
    // Defensive: n/a *should* clear scores but isPlaced must not trust the
    // caller to have done that. The product invariant is "n/a beats scores."
    expect(isPlaced({ ...base, na: true, r: 2, p: 2 })).toBe(false)
  })
})

describe('costOf', () => {
  it('matches the score sum across the full grid', () => {
    expect(costOf(1, 1)).toBe(2)
    expect(costOf(2, 2)).toBe(4)
    expect(costOf(3, 3)).toBe(6)
    expect(costOf(1, 3)).toBe(4)
    expect(costOf(3, 1)).toBe(4)
  })
})
