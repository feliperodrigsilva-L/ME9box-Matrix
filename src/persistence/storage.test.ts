import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORE_KEY, clearRoster, loadRoster, saveRoster } from './storage.ts'

class MemoryStorage implements Storage {
  private map = new Map<string, string>()
  get length() {
    return this.map.size
  }
  clear(): void {
    this.map.clear()
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null
  }
  key(i: number): string | null {
    return Array.from(this.map.keys())[i] ?? null
  }
  removeItem(key: string): void {
    this.map.delete(key)
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value)
  }
}

let s: MemoryStorage
beforeEach(() => {
  s = new MemoryStorage()
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('loadRoster', () => {
  it('returns [] when nothing persisted', () => {
    expect(loadRoster(s)).toEqual([])
  })

  it('loads the current-key roster', () => {
    const members = [
      { id: 'a', name: 'A', role: 'r', lastBand: null, na: false, r: 2, p: 2 },
    ]
    s.setItem(STORE_KEY, JSON.stringify(members))
    expect(loadRoster(s)).toEqual(members)
  })

  it('migrates from the v2 key when current is empty', () => {
    const members = [
      { id: 'a', name: 'A', role: '', lastBand: null, na: false, r: null, p: null },
    ]
    s.setItem('ninebox-v2', JSON.stringify(members))
    const loaded = loadRoster(s)
    expect(loaded).toEqual(members)
    // And the current key now holds the migrated copy.
    expect(s.getItem(STORE_KEY)).toBe(JSON.stringify(members))
  })

  it('migrates from the original v1 key when v2 is also empty', () => {
    const members = [
      { id: 'b', name: 'B', role: '', lastBand: 'meet', na: false, r: 2, p: 2 },
    ]
    s.setItem('ninebox-members-v1', JSON.stringify(members))
    const loaded = loadRoster(s)
    expect(loaded).toEqual(members)
    expect(s.getItem(STORE_KEY)).toBe(JSON.stringify(members))
  })

  it('coerces unknown fields and missing ids into a valid Member', () => {
    s.setItem(STORE_KEY, JSON.stringify([{ name: 'Stub' }]))
    const [m] = loadRoster(s)
    expect(m.name).toBe('Stub')
    expect(m.role).toBe('')
    expect(m.lastBand).toBeNull()
    expect(m.na).toBe(false)
    expect(m.r).toBeNull()
    expect(m.p).toBeNull()
    expect(m.id).toMatch(/^m\d+/)
  })

  it('drops invalid scores instead of crashing', () => {
    s.setItem(
      STORE_KEY,
      JSON.stringify([
        { id: 'a', name: 'A', role: '', lastBand: null, na: false, r: 99, p: 'x' },
      ]),
    )
    const [m] = loadRoster(s)
    expect(m.r).toBeNull()
    expect(m.p).toBeNull()
  })

  it('na=true clears scores even if scores were persisted', () => {
    s.setItem(
      STORE_KEY,
      JSON.stringify([
        { id: 'a', name: 'A', role: '', lastBand: null, na: true, r: 2, p: 2 },
      ]),
    )
    const [m] = loadRoster(s)
    expect(m.na).toBe(true)
    expect(m.r).toBeNull()
    expect(m.p).toBeNull()
  })

  it('returns [] for malformed JSON without throwing', () => {
    s.setItem(STORE_KEY, '{ not valid json')
    expect(loadRoster(s)).toEqual([])
  })
})

describe('saveRoster', () => {
  it('serializes members under the current key', () => {
    const members = [
      { id: 'a', name: 'A', role: '', lastBand: null, na: false, r: null, p: null },
    ]
    saveRoster(members, s)
    expect(s.getItem(STORE_KEY)).toBe(JSON.stringify(members))
  })

  it('does not throw when storage rejects writes (quota, private mode)', () => {
    // Build a Storage-shaped mock explicitly rather than spreading `s`
    // (spread doesn't pick up prototype methods, so TS can't verify the
    // shape). Only `setItem` needs to throw; the other methods delegate.
    const failing: Storage = {
      get length() {
        return s.length
      },
      clear: () => s.clear(),
      getItem: (key: string) => s.getItem(key),
      key: (i: number) => s.key(i),
      removeItem: (key: string) => s.removeItem(key),
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => saveRoster([], failing)).not.toThrow()
    expect(consoleSpy).toHaveBeenCalled()
  })
})

describe('clearRoster', () => {
  it('removes the current key', () => {
    s.setItem(STORE_KEY, '[]')
    clearRoster(s)
    expect(s.getItem(STORE_KEY)).toBeNull()
  })
})
