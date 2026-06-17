// Roster state machine.
//
// Keeps mutation logic out of components. Every action is a small,
// total function from previous state to next state — easy to test
// and easy to wire to localStorage via a single useEffect in App.

import { newMemberId } from '../domain/id.ts'
import type { BandKey, Member, Score } from '../domain/types.ts'

export interface RosterState {
  members: Member[]
}

export type RosterAction =
  | {
      type: 'add'
      name: string
      role: string
      lastBand: BandKey | null
    }
  | { type: 'place'; id: string; r: Score; p: Score }
  | { type: 'unplace'; id: string }
  | { type: 'setNa'; id: string; na: boolean }
  | {
      type: 'edit'
      id: string
      patch: { name?: string; role?: string; lastBand?: BandKey | null }
    }
  | { type: 'remove'; id: string }
  | { type: 'clear' }
  | { type: 'replaceAll'; members: Member[] }

export function rosterReducer(
  state: RosterState,
  action: RosterAction,
): RosterState {
  switch (action.type) {
    case 'add': {
      const m: Member = {
        id: newMemberId(),
        name: action.name.trim(),
        role: action.role.trim(),
        lastBand: action.lastBand,
        na: false,
        r: null,
        p: null,
      }
      if (m.name === '') return state // guard: Epic 1 requires a name
      return { members: [...state.members, m] }
    }

    case 'place': {
      const next = state.members.map((m) =>
        m.id === action.id
          ? { ...m, na: false, r: action.r, p: action.p }
          : m,
      )
      return next === state.members ? state : { members: next }
    }

    case 'unplace': {
      const next = state.members.map((m) =>
        m.id === action.id ? { ...m, na: false, r: null, p: null } : m,
      )
      return { members: next }
    }

    case 'setNa': {
      const next = state.members.map((m) => {
        if (m.id !== action.id) return m
        return action.na
          ? { ...m, na: true, r: null, p: null }
          : { ...m, na: false }
      })
      return { members: next }
    }

    case 'edit': {
      const next = state.members.map((m) => {
        if (m.id !== action.id) return m
        return {
          ...m,
          name:
            action.patch.name !== undefined
              ? action.patch.name.trim() || m.name
              : m.name,
          role:
            action.patch.role !== undefined
              ? action.patch.role.trim()
              : m.role,
          lastBand:
            action.patch.lastBand !== undefined
              ? action.patch.lastBand
              : m.lastBand,
        }
      })
      return { members: next }
    }

    case 'remove': {
      return { members: state.members.filter((m) => m.id !== action.id) }
    }

    case 'clear': {
      return { members: [] }
    }

    case 'replaceAll': {
      return { members: action.members }
    }
  }
}

export const initialRosterState: RosterState = { members: [] }
