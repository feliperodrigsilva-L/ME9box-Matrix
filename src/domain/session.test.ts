import { describe, expect, it } from 'vitest'
import {
  calibrationSession,
  departmentSession,
  perSemBreakdown,
  visibleMembers,
} from './session.ts'
import type { DepartmentRow } from './csv.ts'

const row = (over: Partial<DepartmentRow> = {}): DepartmentRow => ({
  sem: 'Amelia',
  name: 'X',
  role: '',
  lastBand: null,
  potential: null,
  performance: null,
  classification: 'unplaced',
  changeVsLast: null,
  ...over,
})

describe('calibrationSession', () => {
  it('wraps a member array as kind=calibration with full permissions', () => {
    const s = calibrationSession([])
    expect(s.kind).toBe('calibration')
    expect(s.perms.canPlace).toBe(true)
    expect(s.perms.canSetNa).toBe(true)
    expect(s.perms.canEditMetadata).toBe(true)
    expect(s.perms.canAddRemove).toBe(true)
  })
})

describe('departmentSession', () => {
  it('synthesizes Member shape from rows; allows place/n-a, blocks add/remove/edit-metadata', () => {
    const s = departmentSession(
      [row({ name: 'A', potential: 3, performance: 2, classification: 'great' })],
      ['Amelia'],
    )
    expect(s.kind).toBe('department')
    expect(s.perms.canPlace).toBe(true)
    expect(s.perms.canSetNa).toBe(true)
    expect(s.perms.canEditMetadata).toBe(false)
    expect(s.perms.canAddRemove).toBe(false)
    expect(s.members).toHaveLength(1)
    expect(s.members[0].name).toBe('A')
    expect(s.members[0].r).toBe(3)
    expect(s.members[0].p).toBe(2)
    expect(s.members[0].na).toBe(false)
    expect(s.members[0].importedUnplaced).toBe(false)
    expect(s.members[0].id).toMatch(/^m\d/)
  })

  it('marks na rows as na with null scores', () => {
    const s = departmentSession([row({ classification: 'na' })], ['Amelia'])
    expect(s.members[0].na).toBe(true)
    expect(s.members[0].r).toBeNull()
    expect(s.members[0].p).toBeNull()
  })

  it('marks unplaced rows as importedUnplaced and clears scores', () => {
    const s = departmentSession(
      [row({ classification: 'unplaced', potential: null, performance: null })],
      ['Amelia'],
    )
    expect(s.members[0].importedUnplaced).toBe(true)
    expect(s.members[0].r).toBeNull()
    expect(s.members[0].p).toBeNull()
  })

  it('preserves SEM list in insertion order', () => {
    const s = departmentSession(
      [
        row({ sem: 'Bo' }),
        row({ sem: 'Amelia' }),
        row({ sem: 'Bo' }),
      ],
      ['Bo', 'Amelia'],
    )
    expect(s.sems).toEqual(['Bo', 'Amelia'])
  })
})

describe('visibleMembers', () => {
  it('returns all members for calibration sessions', () => {
    const s = calibrationSession([])
    expect(visibleMembers(s)).toEqual([])
  })

  it('returns all department members when no filter is set', () => {
    const s = departmentSession(
      [row({ sem: 'Amelia', name: 'A' }), row({ sem: 'Bo', name: 'B' })],
      ['Amelia', 'Bo'],
    )
    expect(visibleMembers(s)).toHaveLength(2)
  })

  it('filters department members by SEM when a filter is set', () => {
    const s = departmentSession(
      [row({ sem: 'Amelia', name: 'A' }), row({ sem: 'Bo', name: 'B' })],
      ['Amelia', 'Bo'],
    )
    s.filterSem = 'Bo'
    expect(visibleMembers(s).map((m) => m.name)).toEqual(['B'])
  })
})

describe('perSemBreakdown', () => {
  it('returns one entry per SEM in insertion order', () => {
    const s = departmentSession(
      [
        row({ sem: 'A', potential: 3, performance: 3, classification: 'extraordinary' }),
        row({ sem: 'B', potential: 2, performance: 2, classification: 'meet' }),
        row({ sem: 'A', classification: 'na' }),
      ],
      ['A', 'B'],
    )
    const result = perSemBreakdown(s)
    expect(result.map((r) => r.sem)).toEqual(['A', 'B'])
    expect(result[0].counts.extraordinary).toBe(1)
    expect(result[0].counts.na).toBe(1)
    expect(result[1].counts.meet).toBe(1)
  })
})
