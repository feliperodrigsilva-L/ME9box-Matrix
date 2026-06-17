import { describe, expect, it } from 'vitest'
import { computeDistribution } from './distribution.ts'
import type { Member } from './types.ts'

const m = (over: Partial<Member> = {}): Member => ({
  id: 'm' + Math.random(),
  name: 'X',
  role: '',
  lastBand: null,
  na: false,
  r: null,
  p: null,
  ...over,
})

describe('computeDistribution', () => {
  it('empty roster: all zeros', () => {
    expect(computeDistribution([])).toEqual({
      extraordinary: 0,
      great: 0,
      meet: 0,
      partial: 0,
      below: 0,
      na: 0,
    })
  })

  it('counts placed members per band', () => {
    const team = [
      m({ r: 3, p: 3 }), // extraordinary
      m({ r: 3, p: 2 }), // great
      m({ r: 2, p: 2 }), // meet
      m({ r: 2, p: 1 }), // partial
      m({ r: 1, p: 1 }), // below
    ]
    expect(computeDistribution(team)).toEqual({
      extraordinary: 1,
      great: 1,
      meet: 1,
      partial: 1,
      below: 1,
      na: 0,
    })
  })

  it('n/a goes to its own counter, not a band', () => {
    const team = [m({ na: true }), m({ na: true }), m({ r: 2, p: 2 })]
    expect(computeDistribution(team)).toEqual({
      extraordinary: 0,
      great: 0,
      meet: 1,
      partial: 0,
      below: 0,
      na: 2,
    })
  })

  it('unplaced members are not counted toward any band', () => {
    const team = [m(), m(), m({ r: 2, p: 2 })]
    expect(computeDistribution(team)).toEqual({
      extraordinary: 0,
      great: 0,
      meet: 1,
      partial: 0,
      below: 0,
      na: 0,
    })
  })

  it('1:3 and 3:1 both count as meet (same as 2:2)', () => {
    const team = [m({ r: 1, p: 3 }), m({ r: 3, p: 1 }), m({ r: 2, p: 2 })]
    const dist = computeDistribution(team)
    expect(dist.meet).toBe(3)
  })
})
