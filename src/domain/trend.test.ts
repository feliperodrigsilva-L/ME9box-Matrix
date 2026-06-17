import { describe, expect, it } from 'vitest'
import { trendFor } from './trend.ts'
import type { Member } from './types.ts'

const m = (over: Partial<Member> = {}): Member => ({
  id: 'm1',
  name: 'X',
  role: '',
  lastBand: null,
  na: false,
  r: null,
  p: null,
  ...over,
})

describe('trendFor', () => {
  it('returns null when unplaced', () => {
    expect(trendFor(m({ lastBand: 'meet' }))).toBeNull()
  })

  it('returns null when n/a', () => {
    expect(trendFor(m({ na: true, lastBand: 'meet' }))).toBeNull()
  })

  it('returns null when no prior rating recorded — new joiner does not read as fake improvement', () => {
    expect(trendFor(m({ r: 3, p: 3 }))).toBeNull()
  })

  it('returns null when prior rating is n/a', () => {
    expect(trendFor(m({ r: 3, p: 3, lastBand: 'na' }))).toBeNull()
  })

  it('improvement: prior partial → current great', () => {
    const flag = trendFor(m({ r: 3, p: 2, lastBand: 'partial' }))
    expect(flag).toEqual({ direction: 'up', arrow: '↑', label: 'Improved' })
  })

  it('decline: prior extraordinary → current meet', () => {
    const flag = trendFor(m({ r: 2, p: 2, lastBand: 'extraordinary' }))
    expect(flag).toEqual({ direction: 'down', arrow: '↓', label: 'Declined' })
  })

  it('no change: same band on both sides', () => {
    const flag = trendFor(m({ r: 2, p: 2, lastBand: 'meet' }))
    expect(flag).toEqual({ direction: 'same', arrow: '→', label: 'No change' })
  })

  it('across-corner On Target preservation: prior meet → current 1:3 (still meet)', () => {
    // 1:3 sums to 4 → 'meet'. Same rank as last cycle → no change.
    const flag = trendFor(m({ r: 1, p: 3, lastBand: 'meet' }))
    expect(flag?.direction).toBe('same')
  })
})
