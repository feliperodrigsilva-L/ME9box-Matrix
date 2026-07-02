import { describe, expect, it } from 'vitest'
import type { Member } from '../domain/types.ts'
import {
  initialRosterState,
  rosterReducer,
  type RosterState,
} from './rosterReducer.ts'

const stateOf = (members: RosterState['members']): RosterState => ({ members })

describe('rosterReducer', () => {
  it('add: creates a member with trimmed name and starts unplaced', () => {
    const s = rosterReducer(initialRosterState, {
      type: 'add',
      name: '  Amelia  ',
      role: ' EM ',
      lastBand: 'meet',
    })
    expect(s.members).toHaveLength(1)
    expect(s.members[0].name).toBe('Amelia')
    expect(s.members[0].role).toBe('EM')
    expect(s.members[0].lastBand).toBe('meet')
    expect(s.members[0].na).toBe(false)
    expect(s.members[0].r).toBeNull()
    expect(s.members[0].p).toBeNull()
  })

  it('add: empty name is rejected (no-op)', () => {
    const s = rosterReducer(initialRosterState, {
      type: 'add',
      name: '   ',
      role: '',
      lastBand: null,
    })
    expect(s).toBe(initialRosterState)
  })

  it('place: sets scores and clears na', () => {
    const start = stateOf([
      {
        id: 'a',
        name: 'X',
        role: '',
        lastBand: null,
        na: true,
        r: null,
        p: null,
      },
    ])
    const s = rosterReducer(start, { type: 'place', id: 'a', r: 2, p: 3 })
    expect(s.members[0].na).toBe(false)
    expect(s.members[0].r).toBe(2)
    expect(s.members[0].p).toBe(3)
  })

  it('unplace: clears scores and na, refunding points', () => {
    const start = stateOf([
      { id: 'a', name: 'X', role: '', lastBand: null, na: false, r: 3, p: 3 },
    ])
    const s = rosterReducer(start, { type: 'unplace', id: 'a' })
    expect(s.members[0].r).toBeNull()
    expect(s.members[0].p).toBeNull()
    expect(s.members[0].na).toBe(false)
  })

  it('setNa true: clears any prior placement', () => {
    const start = stateOf([
      { id: 'a', name: 'X', role: '', lastBand: null, na: false, r: 2, p: 2 },
    ])
    const s = rosterReducer(start, { type: 'setNa', id: 'a', na: true })
    expect(s.members[0].na).toBe(true)
    expect(s.members[0].r).toBeNull()
    expect(s.members[0].p).toBeNull()
  })

  it('setNa false: returns to bench (does not restore prior scores)', () => {
    const start = stateOf([
      {
        id: 'a',
        name: 'X',
        role: '',
        lastBand: null,
        na: true,
        r: null,
        p: null,
      },
    ])
    const s = rosterReducer(start, { type: 'setNa', id: 'a', na: false })
    expect(s.members[0].na).toBe(false)
    expect(s.members[0].r).toBeNull()
  })

  it('edit: empty name keeps prior name (Epic 1 — name is required)', () => {
    const start = stateOf([
      {
        id: 'a',
        name: 'Original',
        role: 'r',
        lastBand: null,
        na: false,
        r: null,
        p: null,
      },
    ])
    const s = rosterReducer(start, {
      type: 'edit',
      id: 'a',
      patch: { name: '   ', role: 'TL' },
    })
    expect(s.members[0].name).toBe('Original')
    expect(s.members[0].role).toBe('TL')
  })

  it('remove: drops the member', () => {
    const start = stateOf([
      {
        id: 'a',
        name: 'A',
        role: '',
        lastBand: null,
        na: false,
        r: null,
        p: null,
      },
      {
        id: 'b',
        name: 'B',
        role: '',
        lastBand: null,
        na: false,
        r: null,
        p: null,
      },
    ])
    const s = rosterReducer(start, { type: 'remove', id: 'a' })
    expect(s.members.map((m) => m.id)).toEqual(['b'])
  })

  it('clear: empties the roster', () => {
    const start = stateOf([
      {
        id: 'a',
        name: 'A',
        role: '',
        lastBand: null,
        na: false,
        r: null,
        p: null,
      },
    ])
    expect(rosterReducer(start, { type: 'clear' }).members).toEqual([])
  })

  it('replaceAll: swaps the whole roster (used by load-from-storage)', () => {
    const replacement: Member[] = [
      {
        id: 'x',
        name: 'X',
        role: '',
        lastBand: null,
        na: false,
        r: 2,
        p: 2,
      },
    ]
    const s = rosterReducer(initialRosterState, {
      type: 'replaceAll',
      members: replacement,
    })
    expect(s.members).toHaveLength(1)
    expect(s.members[0].id).toBe('x')
  })
})
