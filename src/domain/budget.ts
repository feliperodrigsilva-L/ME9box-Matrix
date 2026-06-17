// Points-budget calculation — Epic 4.
//
// Budget = POINTS_PER_EMPLOYEE × eligible headcount (everyone except n/a).
// At 4 points per head, the average affordable placement is exactly On Target
// (a 2:2 costs 4). Rating anyone above On Target requires offsetting them
// with someone below it. The constant lives here as a single source of truth.

import { isPlaced } from './band.ts'
import type { Member } from './types.ts'

/**
 * Points granted per eligible employee.
 *
 * Design rationale (worth preserving): at 4, the average affordable placement
 * is exactly On Target. Changing this constant shifts the balance point and
 * defeats the product's central mechanic. Keep at 4 unless the product's
 * grading philosophy itself changes.
 */
export const POINTS_PER_EMPLOYEE = 4

export interface BudgetSnapshot {
  /** Total points available — POINTS_PER_EMPLOYEE × eligible count. */
  budget: number
  /** Sum of (r + p) across placed members. */
  spent: number
  /** budget − spent. May be negative (over budget is allowed, not blocked). */
  remaining: number
  /** True iff remaining < 0. */
  over: boolean
  /** Number of members not marked n/a (the budget multiplier). */
  eligibleCount: number
  /** Number of members marked n/a (separate counter for the summary). */
  naCount: number
}

/** Compute the budget snapshot for a roster. */
export function computeBudget(members: ReadonlyArray<Member>): BudgetSnapshot {
  let eligibleCount = 0
  let naCount = 0
  let spent = 0
  for (const m of members) {
    if (m.na) {
      naCount++
      continue
    }
    eligibleCount++
    if (isPlaced(m)) {
      spent += m.r + m.p
    }
  }
  const budget = eligibleCount * POINTS_PER_EMPLOYEE
  const remaining = budget - spent
  return {
    budget,
    spent,
    remaining,
    over: remaining < 0,
    eligibleCount,
    naCount,
  }
}
