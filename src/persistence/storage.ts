// localStorage-backed persistence — Epic 8.
//
// Calibration-mode state only. Department mode is intentionally session-only
// per the amended Epic 8 acceptance criteria.
//
// Versioned key with graceful migration from prior schema versions, so
// changing the data shape doesn't strand existing users. Reads the current
// version first; if absent, walks the prior versions in order, normalizes
// each into the current shape, persists once, and continues.

import { newMemberId } from '../domain/id.ts'
import type { BandKey, Member, Score } from '../domain/types.ts'

/** The active storage key. Bump when the persisted shape changes. */
export const STORE_KEY = 'ninebox-v3'

/**
 * Prior keys, newest-first. The prototype shipped with this same migration
 * chain; preserved so SEMs who used the prototype don't lose their roster
 * when they move to the refactored app.
 */
const PRIOR_KEYS = ['ninebox-v2', 'ninebox-members-v1'] as const

const ALLOWED_BANDS: ReadonlySet<BandKey> = new Set<BandKey>([
  'extraordinary',
  'great',
  'meet',
  'partial',
  'below',
  'na',
])

function isScore(v: unknown): v is Score {
  return v === 1 || v === 2 || v === 3
}

function isBandKey(v: unknown): v is BandKey {
  return typeof v === 'string' && ALLOWED_BANDS.has(v as BandKey)
}

/**
 * Coerce a raw object (parsed from JSON, possibly from an older schema) into
 * a valid Member. Unknown fields are dropped, missing fields default. Any
 * value that can't be interpreted is replaced with a safe fallback rather
 * than throwing — the persistence layer must never crash the session.
 */
function normalizeMember(raw: unknown): Member {
  const o =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const id = typeof o.id === 'string' && o.id.length > 0 ? o.id : newMemberId()
  const name = typeof o.name === 'string' ? o.name : ''
  const role = typeof o.role === 'string' ? o.role : ''
  const lastBand = isBandKey(o.lastBand) ? o.lastBand : null
  const na = o.na === true
  const r = !na && isScore(o.r) ? o.r : null
  const p = !na && isScore(o.p) ? o.p : null
  return { id, name, role, lastBand, na, r, p }
}

function normalizeRoster(raw: unknown): Member[] {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeMember)
}

/**
 * Load the roster from localStorage.
 *
 * Reading order: current key → each prior key in turn. A successful read
 * from a prior key triggers an immediate migration write to the current
 * key, so the next load short-circuits.
 *
 * Any storage / JSON failure is swallowed and treated as "no data" — the
 * session must never refuse to start.
 */
export function loadRoster(storage: Storage = window.localStorage): Member[] {
  // Current schema first.
  try {
    const raw = storage.getItem(STORE_KEY)
    if (raw != null) {
      return normalizeRoster(JSON.parse(raw))
    }
  } catch {
    // fall through to migration attempts
  }

  // Migration chain.
  for (const key of PRIOR_KEYS) {
    try {
      const raw = storage.getItem(key)
      if (raw == null) continue
      const migrated = normalizeRoster(JSON.parse(raw))
      // Persist forward so future loads hit the current key directly.
      saveRoster(migrated, storage)
      return migrated
    } catch {
      // Try the next prior key.
    }
  }

  return []
}

/**
 * Save the roster. Wrapped so a storage failure (quota exceeded, private
 * browsing) is logged but doesn't crash the session.
 */
export function saveRoster(
  members: ReadonlyArray<Member>,
  storage: Storage = window.localStorage,
): void {
  try {
    storage.setItem(STORE_KEY, JSON.stringify(members))
  } catch (err) {
    // Don't surface to the UI; the export CSV is the user's recovery path.
    // eslint-disable-next-line no-console
    console.error('9box: save failed', err)
  }
}

/**
 * Clear the persisted roster. Used by the "Clear all" toolbar action after
 * the user has confirmed.
 */
export function clearRoster(storage: Storage = window.localStorage): void {
  try {
    storage.removeItem(STORE_KEY)
  } catch {
    // best effort
  }
}
