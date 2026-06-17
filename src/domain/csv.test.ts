import { describe, expect, it } from 'vitest'
import {
  PER_SEM_COLUMNS,
  SEM_COLUMN,
  UNIFIED_COLUMNS,
  parseUnifiedCsv,
  serializePerSemCsv,
  serializeUnifiedCsv,
} from './csv.ts'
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

describe('serializePerSemCsv', () => {
  it('writes the canonical header', () => {
    const csv = serializePerSemCsv([])
    const [header] = csv.split('\n')
    expect(header).toBe(PER_SEM_COLUMNS.map((c) => `"${c}"`).join(','))
  })

  it('placed members get scores, cost, band label, and trend', () => {
    const csv = serializePerSemCsv([
      m({ name: 'Amelia', role: 'EM', r: 3, p: 2, lastBand: 'meet' }),
    ])
    const [, row] = csv.split('\n')
    expect(row).toContain('"Amelia"')
    expect(row).toContain('"EM"')
    expect(row).toContain('"On Target Performance"') // last cycle
    expect(row).toContain('"3"')
    expect(row).toContain('"2"')
    expect(row).toContain('"5"') // cost
    expect(row).toContain('"Great"')
    expect(row).toContain('"Improved"')
  })

  it('unplaced members carry "Unplaced" with blank scores', () => {
    const csv = serializePerSemCsv([m({ name: 'Bee' })])
    const [, row] = csv.split('\n')
    expect(row).toContain('"Bee"')
    expect(row).toContain('"Unplaced"')
    expect(row).toMatch(/,"",""/) // empty potential, performance
  })

  it('n/a members carry "n/a (not eligible)" with blank scores', () => {
    const csv = serializePerSemCsv([m({ name: 'Cee', na: true })])
    const [, row] = csv.split('\n')
    expect(row).toContain('"n/a (not eligible)"')
  })

  it('quotes commas inside names safely', () => {
    const csv = serializePerSemCsv([m({ name: 'Smith, Jane' })])
    const [, row] = csv.split('\n')
    expect(row.startsWith('"Smith, Jane",')).toBe(true)
  })

  it('escapes embedded double-quotes by doubling them', () => {
    const csv = serializePerSemCsv([m({ name: 'A"B' })])
    const [, row] = csv.split('\n')
    expect(row.startsWith('"A""B",')).toBe(true)
  })
})

describe('serializeUnifiedCsv', () => {
  const sm = (sem: string, over: Partial<Member> = {}) => ({
    ...m(over),
    sem,
  })

  it('writes the unified header (SEM + the per-SEM columns)', () => {
    const csv = serializeUnifiedCsv([])
    const [header] = csv.split('\n')
    expect(header).toBe(UNIFIED_COLUMNS.map((c) => `"${c}"`).join(','))
  })

  it('places SEM as the first column on every row', () => {
    const csv = serializeUnifiedCsv([
      sm('Amelia', { name: 'A', r: 2, p: 2 }),
      sm('Bo', { name: 'B', r: 3, p: 3, lastBand: 'meet' }),
    ])
    const [, rowA, rowB] = csv.split('\n')
    expect(rowA.startsWith('"Amelia",')).toBe(true)
    expect(rowB.startsWith('"Bo",')).toBe(true)
    expect(rowA).toContain('"On Target Performance"')
    expect(rowB).toContain('"Extraordinary"')
    expect(rowB).toContain('"Improved"')
  })

  it('round-trips: parse a unified CSV → modify a placement → re-export → parse again', () => {
    // Start from a well-formed unified CSV with two SEMs.
    const original = [
      `${SEM_COLUMN},${PER_SEM_COLUMNS.join(',')}`,
      `Amelia,Anna,EM,,2,2,4,On Target Performance,`,
      `Bo,Brendan,TL,,3,3,6,Extraordinary,`,
    ].join('\n')

    const parsed = parseUnifiedCsv(original)
    if (!parsed.ok) throw new Error(parsed.error)

    // Synthesize editable members from the parsed rows. (App does this via
    // departmentSession; the test mirrors the relevant fields.)
    const editable = parsed.rows.map((r, i) => ({
      id: `m${i}`,
      name: r.name,
      role: r.role,
      lastBand: r.lastBand,
      na: r.classification === 'na',
      r: r.classification === 'unplaced' || r.classification === 'na' ? null : r.potential,
      p: r.classification === 'unplaced' || r.classification === 'na' ? null : r.performance,
      sem: r.sem,
    }))

    // Demote Brendan from 3:3 → 2:2 (department-level rebalance).
    editable[1].r = 2
    editable[1].p = 2

    const reExported = serializeUnifiedCsv(editable)

    const reParsed = parseUnifiedCsv(reExported)
    if (!reParsed.ok) throw new Error(reParsed.error)
    const brendan = reParsed.rows.find((r) => r.name === 'Brendan')!
    expect(brendan.classification).toBe('meet')
    expect(brendan.potential).toBe(2)
    expect(brendan.performance).toBe(2)
    expect(brendan.sem).toBe('Bo')
  })
})

// ---------------------------------------------------------------------------

const goodHeader = `${SEM_COLUMN},${PER_SEM_COLUMNS.join(',')}`

describe('parseUnifiedCsv — happy paths', () => {
  it('parses a single-row file with all columns populated', () => {
    const csv = [
      goodHeader,
      `Amelia,Smith Jane,EM,On Target Performance,3,2,5,Great,Improved`,
    ].join('\n')
    const r = parseUnifiedCsv(csv)
    if (!r.ok) throw new Error(`expected ok, got ${r.error}`)
    expect(r.rows).toHaveLength(1)
    const [row] = r.rows
    expect(row.sem).toBe('Amelia')
    expect(row.name).toBe('Smith Jane')
    expect(row.role).toBe('EM')
    expect(row.lastBand).toBe('meet')
    expect(row.potential).toBe(3)
    expect(row.performance).toBe(2)
    expect(row.classification).toBe('great')
    expect(row.changeVsLast).toBe('Improved')
    expect(r.sems).toEqual(['Amelia'])
  })

  it('handles unplaced rows', () => {
    const csv = [goodHeader, `Amelia,Bee,EM,,,,,Unplaced,`].join('\n')
    const r = parseUnifiedCsv(csv)
    if (!r.ok) throw new Error(`expected ok, got ${r.error}`)
    expect(r.rows[0].classification).toBe('unplaced')
    expect(r.rows[0].potential).toBeNull()
    expect(r.rows[0].performance).toBeNull()
  })

  it('handles n/a rows', () => {
    const csv = [
      goodHeader,
      `Amelia,Cee,EM,,,,,"n/a (not eligible)",`,
    ].join('\n')
    const r = parseUnifiedCsv(csv)
    if (!r.ok) throw new Error(`expected ok, got ${r.error}`)
    expect(r.rows[0].classification).toBe('na')
  })

  it('preserves SEM insertion order across many rows', () => {
    const csv = [
      goodHeader,
      `Bo,Bee,,,,,,Unplaced,`,
      `Amelia,Cee,,,,,,Unplaced,`,
      `Bo,Dee,,,,,,Unplaced,`,
    ].join('\n')
    const r = parseUnifiedCsv(csv)
    if (!r.ok) throw new Error(`expected ok, got ${r.error}`)
    expect(r.sems).toEqual(['Bo', 'Amelia'])
  })

  it('handles names with commas via quoted fields', () => {
    const csv = [goodHeader, `Amelia,"Smith, Jane",EM,,,,,Unplaced,`].join('\n')
    const r = parseUnifiedCsv(csv)
    if (!r.ok) throw new Error(`expected ok, got ${r.error}`)
    expect(r.rows[0].name).toBe('Smith, Jane')
  })

  it('round-trips: serialize → unify-by-prepending-SEM → parse', () => {
    const members: Member[] = [
      m({ name: 'A', role: 'EM', r: 2, p: 2, lastBand: 'partial' }),
      m({ name: 'B', role: 'TL', na: true }),
      m({ name: 'C' }),
    ]
    const perSem = serializePerSemCsv(members)
    // Simulate the manual unification: prepend "SEM" header column and a value.
    const lines = perSem.split('\n')
    const unified = [
      `${SEM_COLUMN},${lines[0]}`,
      ...lines.slice(1).map((line) => `Amelia,${line}`),
    ].join('\n')
    const r = parseUnifiedCsv(unified)
    if (!r.ok) throw new Error(r.error)
    expect(r.rows).toHaveLength(3)
    expect(r.rows.map((x) => x.sem)).toEqual(['Amelia', 'Amelia', 'Amelia'])
    expect(r.rows[0].classification).toBe('meet')
    expect(r.rows[0].changeVsLast).toBe('Improved')
    expect(r.rows[1].classification).toBe('na')
    expect(r.rows[2].classification).toBe('unplaced')
  })
})

describe('parseUnifiedCsv — error paths', () => {
  it('rejects empty input', () => {
    const r = parseUnifiedCsv('')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/empty/i)
  })

  it('rejects whitespace-only input', () => {
    const r = parseUnifiedCsv('   \n  \t  \n')
    expect(r.ok).toBe(false)
  })

  it('rejects file with header only', () => {
    const r = parseUnifiedCsv(goodHeader)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/no data rows/i)
  })

  it('rejects missing SEM column', () => {
    const csv = [PER_SEM_COLUMNS.join(','), `A,,,,,,,Unplaced,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/SEM/)
  })

  it('rejects missing required column other than SEM', () => {
    const csv = [
      `${SEM_COLUMN},Name,Role,Last Cycle,Potential,Performance,Cost,Classification`,
      `Amelia,A,,,,,,Unplaced`,
    ].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/Change vs Last/)
  })

  it('rejects empty SEM in a data row', () => {
    const csv = [goodHeader, `,A,,,,,,Unplaced,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/Row 2.*SEM/i)
  })

  it('rejects empty Name', () => {
    const csv = [goodHeader, `Amelia,,,,,,,Unplaced,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/Name/)
  })

  it('rejects unknown classification', () => {
    const csv = [goodHeader, `Amelia,A,,,,,,Mediocre,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/unrecognized classification/i)
  })

  it('rejects non-1..3 potential', () => {
    const csv = [goodHeader, `Amelia,A,,,5,2,7,Great,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/Potential/)
  })

  it('rejects unknown trend value', () => {
    const csv = [goodHeader, `Amelia,A,,,2,2,4,On Target Performance,Tubular`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/Change vs Last/)
  })

  it('rejects translated band labels (no localization at v1)', () => {
    const csv = [goodHeader, `Amelia,A,,,3,3,6,Excepcional,`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
  })

  it('rejects unterminated quoted field', () => {
    const csv = [goodHeader, `Amelia,"A`].join('\n')
    const r = parseUnifiedCsv(csv)
    expect(r.ok).toBe(false)
  })
})
