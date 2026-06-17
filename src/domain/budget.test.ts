import { describe, expect, it } from 'vitest'
import { POINTS_PER_EMPLOYEE, computeBudget } from './budget.ts'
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

describe('computeBudget', () => {
  it('empty roster: zero on every counter', () => {
    expect(computeBudget([])).toEqual({
      budget: 0,
      spent: 0,
      remaining: 0,
      over: false,
      eligibleCount: 0,
      naCount: 0,
    })
  })

  it('budget = 4 × eligible headcount', () => {
    const snap = computeBudget([m(), m(), m(), m(), m()])
    expect(snap.eligibleCount).toBe(5)
    expect(snap.budget).toBe(5 * POINTS_PER_EMPLOYEE)
  })

  it('a team of all On Target spends to exactly zero — the design balance point', () => {
    const team = [
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
    ]
    const snap = computeBudget(team)
    expect(snap.budget).toBe(16)
    expect(snap.spent).toBe(16)
    expect(snap.remaining).toBe(0)
    expect(snap.over).toBe(false)
  })

  it('an Extraordinary placement requires offset elsewhere', () => {
    // 4 people, budget 16. One Extraordinary (cost 6), three On Target (cost 4 each = 12).
    // Total spent 18, over by 2.
    const team = [
      m({ r: 3, p: 3 }),
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
    ]
    const snap = computeBudget(team)
    expect(snap.spent).toBe(18)
    expect(snap.remaining).toBe(-2)
    expect(snap.over).toBe(true)
  })

  it('n/a does not count toward budget or spent', () => {
    const team = [
      m({ na: true, r: null, p: null }),
      m({ r: 2, p: 2 }),
      m({ r: 2, p: 2 }),
    ]
    const snap = computeBudget(team)
    expect(snap.eligibleCount).toBe(2)
    expect(snap.naCount).toBe(1)
    expect(snap.budget).toBe(8)
    expect(snap.spent).toBe(8)
    expect(snap.remaining).toBe(0)
  })

  it('unplaced members add to budget but not spent', () => {
    const team = [m(), m({ r: 2, p: 2 })]
    const snap = computeBudget(team)
    expect(snap.budget).toBe(8)
    expect(snap.spent).toBe(4)
    expect(snap.remaining).toBe(4)
  })

  it('over-budget is reported, not blocked', () => {
    // Two people, budget 8. Both Extraordinary (cost 6 each = 12).
    const team = [m({ r: 3, p: 3 }), m({ r: 3, p: 3 })]
    const snap = computeBudget(team)
    expect(snap.over).toBe(true)
    expect(snap.remaining).toBe(-4)
    // computeBudget itself never throws or rejects — over is allowed.
  })
})
