// Session model.
//
// The view (App + components) renders ONE session at a time. The session has
// a kind that determines where the data came from (calibration = localStorage;
// department = imported CSV) and a `permissions` block that determines what
// the user can do with it. Department sessions ARE editable — drag/place/move
// and n/a toggle are allowed so the dept lead can rebalance everyone in front
// of them. Add/Remove are blocked because the population is locked to the
// imported CSV.
//
// There is no "mode" UI. Same view, different session source — see Epic 11
// amendment in nine-box-product-epics.amended.md.

import { bandFor, isPlaced } from './band.ts'
import type { DepartmentRow } from './csv.ts'
import { newMemberId } from './id.ts'
import type { Member } from './types.ts'

export interface SessionPermissions {
  /** Can drag people between cells / to and from the bench. */
  canPlace: boolean
  /** Can toggle n/a (eligibility). */
  canSetNa: boolean
  /** Can edit name/role/lastBand metadata. False during a department session
   *  because the unified CSV is the source of truth for those fields. */
  canEditMetadata: boolean
  /** Can add new people / delete existing ones / clear the roster. False
   *  during a department session because the population is locked to the
   *  imported CSV. */
  canAddRemove: boolean
}

const CALIBRATION_PERMS: SessionPermissions = {
  canPlace: true,
  canSetNa: true,
  canEditMetadata: true,
  canAddRemove: true,
}

const DEPARTMENT_PERMS: SessionPermissions = {
  canPlace: true,
  canSetNa: true,
  canEditMetadata: false,
  canAddRemove: false,
}

/** A calibration session — one SEM's own roster, persisted in localStorage. */
export interface CalibrationSession {
  kind: 'calibration'
  perms: SessionPermissions
  members: Member[]
}

/**
 * A department session — a unified CSV imported for cross-team rebalance.
 * Carries the SEM identifier on each member so the per-SEM filter can
 * narrow the view; the distinct SEM list is pre-computed in insertion order.
 */
export interface DepartmentSession {
  kind: 'department'
  perms: SessionPermissions
  members: DepartmentMember[]
  sems: string[]
  /** Currently selected filter, or null for "All SEMs". */
  filterSem: string | null
}

/**
 * A member as it lives in a department session. The `Member` shape from
 * Calibration is reused for compatibility with the view components, but
 * with two extras: which SEM owns this row, and a flag distinguishing
 * "Unplaced by this SEM" from a placed-but-low-band reading.
 */
export interface DepartmentMember extends Member {
  sem: string
  /** True when the source CSV row was Unplaced. Held separately because
   * the Member shape encodes Unplaced via null scores, but the view may
   * want to distinguish this in the bench panel. */
  importedUnplaced: boolean
}

export type Session = CalibrationSession | DepartmentSession

/** Build a calibration session from an existing roster (used at app boot). */
export function calibrationSession(members: Member[]): CalibrationSession {
  return { kind: 'calibration', perms: CALIBRATION_PERMS, members }
}

/**
 * Build a department session from parsed CSV rows. The Member shape needs
 * fields the CSV doesn't carry (id, lastBand may be null) — synthesize them
 * here so the view doesn't have to special-case department members.
 */
export function departmentSession(
  rows: ReadonlyArray<DepartmentRow>,
  sems: ReadonlyArray<string>,
): DepartmentSession {
  const members: DepartmentMember[] = rows.map((row) => {
    const isNa = row.classification === 'na'
    const importedUnplaced = row.classification === 'unplaced'
    return {
      id: newMemberId(),
      name: row.name,
      role: row.role,
      lastBand: row.lastBand,
      na: isNa,
      r: !isNa && !importedUnplaced ? row.potential : null,
      p: !isNa && !importedUnplaced ? row.performance : null,
      sem: row.sem,
      importedUnplaced,
    }
  })
  return {
    kind: 'department',
    perms: DEPARTMENT_PERMS,
    members,
    sems: [...sems],
    filterSem: null,
  }
}

/**
 * Apply the current SEM filter to a department session, returning the
 * subset of members visible. Returns all members when no filter is set.
 */
export function visibleMembers(session: Session): Member[] {
  if (session.kind === 'calibration') return session.members
  if (session.filterSem == null) return session.members
  return session.members.filter((m) => m.sem === session.filterSem)
}

/**
 * Compute per-SEM band breakdown for an expanded department-session
 * distribution summary. Returns one entry per SEM (in insertion order)
 * with each band's count plus n/a.
 */
export interface PerSemBreakdown {
  sem: string
  counts: Record<string, number>
}

export function perSemBreakdown(
  session: DepartmentSession,
): PerSemBreakdown[] {
  const buckets = new Map<string, Record<string, number>>()
  for (const sem of session.sems) {
    buckets.set(sem, {
      extraordinary: 0,
      great: 0,
      meet: 0,
      partial: 0,
      below: 0,
      na: 0,
    })
  }
  for (const m of session.members) {
    const bucket = buckets.get(m.sem)
    if (!bucket) continue
    if (m.na) {
      bucket.na++
      continue
    }
    if (isPlaced(m)) {
      bucket[bandFor(m.r, m.p)]++
    }
  }
  return session.sems.map((sem) => ({
    sem,
    counts: buckets.get(sem)!,
  }))
}
