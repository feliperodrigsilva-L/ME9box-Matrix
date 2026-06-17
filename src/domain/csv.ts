// CSV serialization (Epic 9) and parsing (Epic 11 — Department mode import).
//
// The same module owns both ends so that the column contract stays in one
// place. Adding a column means changing CSV_COLUMNS and the (de)serializer
// in lockstep, and the type system catches drift.

import { bandFor, costOf, isPlaced } from './band.ts'
import { trendFor } from './trend.ts'
import { BAND_LABEL } from './types.ts'
import type { BandKey, Member, Score } from './types.ts'

/** The column headers the per-SEM Calibration export produces, in order. */
export const PER_SEM_COLUMNS = [
  'Name',
  'Role',
  'Last Cycle',
  'Potential',
  'Performance',
  'Cost',
  'Classification',
  'Change vs Last',
] as const

/**
 * The unified CSV the department lead produces by merging per-SEM exports
 * adds one column at the front identifying the manager. Locked at 'SEM'
 * for v1 — see unification-spreadsheet-spec.md.
 */
export const SEM_COLUMN = 'SEM'

export const UNIFIED_COLUMNS = [SEM_COLUMN, ...PER_SEM_COLUMNS] as const

/** Inverse of BAND_LABEL — used by the import parser. */
const LABEL_TO_BAND: ReadonlyMap<string, BandKey> = new Map(
  (Object.entries(BAND_LABEL) as Array<[BandKey, string]>).map(([k, v]) => [
    v,
    k,
  ]),
)
/** Special classification strings that the export writes for non-band rows. */
const CLASSIFICATION_UNPLACED = 'Unplaced'
const CLASSIFICATION_NA = 'n/a (not eligible)'

// ---------------------------------------------------------------------------
// Serialize
// ---------------------------------------------------------------------------

function quote(cell: unknown): string {
  return `"${String(cell ?? '').replace(/"/g, '""')}"`
}

/**
 * Build one CSV-formatted row (without the SEM prefix) for a member.
 * Shared between the per-SEM exporter (Epic 9) and the unified-CSV
 * re-exporter (Epic 11 amendment): both produce the same eight columns
 * after the optional leading SEM column.
 */
function formatMemberRow(m: Member): string[] {
  const t = trendFor(m)
  const placed = isPlaced(m)
  const classification = m.na
    ? CLASSIFICATION_NA
    : placed
      ? BAND_LABEL[bandFor(m.r, m.p)]
      : CLASSIFICATION_UNPLACED
  return [
    m.name,
    m.role,
    m.lastBand ? BAND_LABEL[m.lastBand] : '',
    m.na ? '' : (m.r ?? ''),
    m.na ? '' : (m.p ?? ''),
    placed ? costOf(m.r, m.p) : '',
    classification,
    t ? t.label : '',
  ].map(String)
}

/**
 * Serialize a roster to per-SEM CSV (Epic 9). Rows include unplaced and n/a
 * members; classifications and scores are blanked appropriately.
 */
export function serializePerSemCsv(members: ReadonlyArray<Member>): string {
  const rows: string[] = [PER_SEM_COLUMNS.map(quote).join(',')]
  for (const m of members) {
    rows.push(formatMemberRow(m).map(quote).join(','))
  }
  return rows.join('\n')
}

/**
 * Re-export a unified CSV after a department-level rebalance (Epic 11
 * amendment). Same columns as the unified-import format — the `SEM`
 * column is preserved so the file round-trips: the re-exported CSV is
 * itself a valid unified import. Members must carry a `sem` string;
 * use the DepartmentMember shape from session.ts.
 */
export function serializeUnifiedCsv(
  members: ReadonlyArray<Member & { sem: string }>,
): string {
  const rows: string[] = [UNIFIED_COLUMNS.map(quote).join(',')]
  for (const m of members) {
    rows.push([m.sem, ...formatMemberRow(m)].map(quote).join(','))
  }
  return rows.join('\n')
}

// ---------------------------------------------------------------------------
// Parse — Department-mode import (Epic 11)
// ---------------------------------------------------------------------------

/**
 * A single row from a successfully imported unified CSV. Mirrors the per-SEM
 * Member shape but adds the SEM identifier and trims fields the importer
 * doesn't need to round-trip.
 *
 * Department mode is read-only, so this is a separate type from Member
 * (which is mutable through Calibration mode interactions).
 */
export interface DepartmentRow {
  sem: string
  name: string
  role: string
  lastBand: BandKey | null
  /** Null when n/a or unplaced. */
  potential: Score | null
  /** Null when n/a or unplaced. */
  performance: Score | null
  /**
   * The classification as imported. Either a BandKey, 'unplaced', or 'na'.
   * Kept distinct from BandKey so the read-only view can distinguish
   * "not placed by this SEM" from "n/a — set aside this cycle".
   */
  classification: BandKey | 'unplaced'
  /**
   * The trend label the per-SEM export wrote, when present. We trust the
   * export rather than recomputing — there's no source of truth in
   * Department mode for last-cycle metadata beyond what the CSV carries.
   */
  changeVsLast: 'Improved' | 'Declined' | 'No change' | null
}

export interface ImportSuccess {
  ok: true
  rows: DepartmentRow[]
  /** Distinct SEMs found in the file, in stable insertion order. */
  sems: string[]
}

export interface ImportFailure {
  ok: false
  error: string
}

export type ImportResult = ImportSuccess | ImportFailure

/**
 * Parse a unified CSV into department rows. Rejects wholesale on any
 * malformed input — Epic 11 explicitly forbids partial / "skip bad rows"
 * behavior.
 */
export function parseUnifiedCsv(text: string): ImportResult {
  const trimmed = text.trim()
  if (trimmed.length === 0) {
    return { ok: false, error: 'The file is empty.' }
  }

  let table: string[][]
  try {
    table = parseCsvTable(trimmed)
  } catch (err) {
    return {
      ok: false,
      error: `Could not parse CSV: ${(err as Error).message}`,
    }
  }
  if (table.length === 0) {
    return { ok: false, error: 'The file is empty.' }
  }

  const [header, ...rows] = table
  const headerIndex = new Map<string, number>()
  header.forEach((name, idx) => headerIndex.set(name.trim(), idx))

  for (const required of UNIFIED_COLUMNS) {
    if (!headerIndex.has(required)) {
      return {
        ok: false,
        error: `Missing required column "${required}". Expected columns: ${UNIFIED_COLUMNS.join(', ')}.`,
      }
    }
  }

  if (rows.length === 0) {
    return { ok: false, error: 'No data rows found after the header.' }
  }

  const out: DepartmentRow[] = []
  const semOrder: string[] = []
  const semSeen = new Set<string>()

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    const rowNum = i + 2 // +1 for header, +1 because users count from 1
    const get = (col: string) => (r[headerIndex.get(col)!] ?? '').trim()

    const sem = get(SEM_COLUMN)
    if (sem === '') {
      return { ok: false, error: `Row ${rowNum}: empty "${SEM_COLUMN}".` }
    }
    const name = get('Name')
    if (name === '') {
      return { ok: false, error: `Row ${rowNum}: empty "Name".` }
    }
    const classificationRaw = get('Classification')
    if (classificationRaw === '') {
      return { ok: false, error: `Row ${rowNum}: empty "Classification".` }
    }

    let classification: DepartmentRow['classification']
    if (classificationRaw === CLASSIFICATION_UNPLACED) {
      classification = 'unplaced'
    } else if (classificationRaw === CLASSIFICATION_NA) {
      classification = 'na'
    } else {
      const band = LABEL_TO_BAND.get(classificationRaw)
      if (!band || band === 'na') {
        return {
          ok: false,
          error: `Row ${rowNum}: unrecognized classification "${classificationRaw}". Expected a band label, "${CLASSIFICATION_UNPLACED}", or "${CLASSIFICATION_NA}".`,
        }
      }
      classification = band
    }

    const potential = parseScoreCell(get('Potential'), rowNum, 'Potential')
    if (potential.error) return { ok: false, error: potential.error }
    const performance = parseScoreCell(get('Performance'), rowNum, 'Performance')
    if (performance.error) return { ok: false, error: performance.error }

    const lastCycleRaw = get('Last Cycle')
    let lastBand: BandKey | null = null
    if (lastCycleRaw !== '') {
      const band = LABEL_TO_BAND.get(lastCycleRaw)
      if (!band) {
        return {
          ok: false,
          error: `Row ${rowNum}: unrecognized "Last Cycle" value "${lastCycleRaw}".`,
        }
      }
      lastBand = band
    }

    const changeRaw = get('Change vs Last')
    let changeVsLast: DepartmentRow['changeVsLast'] = null
    if (changeRaw !== '') {
      if (
        changeRaw !== 'Improved' &&
        changeRaw !== 'Declined' &&
        changeRaw !== 'No change'
      ) {
        return {
          ok: false,
          error: `Row ${rowNum}: unrecognized "Change vs Last" value "${changeRaw}". Expected Improved, Declined, No change, or blank.`,
        }
      }
      changeVsLast = changeRaw
    }

    if (!semSeen.has(sem)) {
      semSeen.add(sem)
      semOrder.push(sem)
    }

    out.push({
      sem,
      name,
      role: get('Role'),
      lastBand,
      potential: potential.value,
      performance: performance.value,
      classification,
      changeVsLast,
    })
  }

  return { ok: true, rows: out, sems: semOrder }
}

function parseScoreCell(
  raw: string,
  rowNum: number,
  column: string,
): { value: Score | null; error?: string } {
  if (raw === '') return { value: null }
  if (raw === '1' || raw === '2' || raw === '3') {
    return { value: Number(raw) as Score }
  }
  return {
    value: null,
    error: `Row ${rowNum}: "${column}" must be 1, 2, 3, or blank (got "${raw}").`,
  }
}

// ---------------------------------------------------------------------------
// Minimal RFC 4180-ish CSV table parser
// ---------------------------------------------------------------------------
// Handles double-quoted fields with escaped quotes ("") and CRLF/LF row
// terminators. Does not handle Windows-style BOM gracefully if combined
// with quoted fields — strip a leading BOM up front. No streaming; the
// whole file is a string. Fine for talent-review-sized CSVs.

function parseCsvTable(text: string): string[][] {
  // Strip leading BOM if present.
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)

  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let i = 0

  while (i < text.length) {
    const c = text[i]

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i++
        continue
      }
      field += c
      i++
      continue
    }

    if (c === '"') {
      inQuotes = true
      i++
      continue
    }
    if (c === ',') {
      row.push(field)
      field = ''
      i++
      continue
    }
    if (c === '\r') {
      // swallow; \n handler will commit the row
      i++
      continue
    }
    if (c === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      i++
      continue
    }
    field += c
    i++
  }

  if (inQuotes) {
    throw new Error('unterminated quoted field')
  }

  // Final row (no trailing newline).
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}
