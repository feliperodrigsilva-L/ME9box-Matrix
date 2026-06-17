import { useMemo, useReducer, useState } from 'react'
import { Banner } from './components/Banner.tsx'
import { Bench } from './components/Bench.tsx'
import { BudgetBar } from './components/BudgetBar.tsx'
import { DeptBreakdown } from './components/DeptBreakdown.tsx'
import { EditModal } from './components/EditModal.tsx'
import { Grid } from './components/Grid.tsx'
import { Legend } from './components/Legend.tsx'
import { SemFilter } from './components/SemFilter.tsx'
import { Summary } from './components/Summary.tsx'
import { Toolbar } from './components/Toolbar.tsx'
import { computeBudget } from './domain/budget.ts'
import {
  parseUnifiedCsv,
  serializePerSemCsv,
  serializeUnifiedCsv,
} from './domain/csv.ts'
import { computeDistribution } from './domain/distribution.ts'
import {
  departmentSession,
  perSemBreakdown,
  visibleMembers,
  type DepartmentMember,
  type DepartmentSession,
  type Session,
} from './domain/session.ts'
import type { BandKey, Member, Score } from './domain/types.ts'
import { downloadText } from './lib/download.ts'
import {
  initialRosterState,
  rosterReducer,
} from './state/rosterReducer.ts'

// Note: the persistence layer at src/persistence/storage.ts is no longer
// imported. Per amendment 2026-06-10, calibration data is session-only —
// the user exports CSV to preserve work across sessions. The storage
// module is kept on disk but unused so any orphaned localStorage keys
// from prior versions remain readable if persistence is ever re-introduced.

export function App() {
  // Calibration roster — session-only, full permissions. No hydration, no
  // save effect — closing the tab discards everything. Users export to keep.
  const [calibration, dispatch] = useReducer(rosterReducer, initialRosterState)

  // Department session — present iff a unified CSV is loaded. Editable
  // (drag/place/move/n-a) but capped at the imported population.
  const [department, setDepartment] = useState<DepartmentSession | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  const session: Session = department ?? {
    kind: 'calibration',
    perms: {
      canPlace: true,
      canSetNa: true,
      canEditMetadata: true,
      canAddRemove: true,
    },
    members: calibration.members,
  }

  const visible = useMemo(() => visibleMembers(session), [session])
  const budget = useMemo(() => computeBudget(visible), [visible])
  const distribution = useMemo(() => computeDistribution(visible), [visible])

  // The modal opens against whichever session owns the id.
  const editing: Member | null = useMemo(() => {
    if (editingId == null) return null
    if (department) {
      return department.members.find((m) => m.id === editingId) ?? null
    }
    return calibration.members.find((m) => m.id === editingId) ?? null
  }, [editingId, department, calibration.members])

  const isDept = department != null

  // ------ Department-session mutation helper ------
  // The calibration reducer doesn't understand department-shaped members
  // (which carry `sem` and `importedUnplaced`). Instead, mutate department
  // state via a small in-place updater that preserves those extra fields.
  function mutateDept(
    fn: (members: DepartmentMember[]) => DepartmentMember[],
  ) {
    setDepartment((prev) => {
      if (!prev) return prev
      return { ...prev, members: fn(prev.members) }
    })
  }

  // ------ Place / unplace / setNa — work in both sessions ------

  function onPlace(id: string, r: Score, p: Score) {
    if (department) {
      mutateDept((members) =>
        members.map((m) =>
          m.id === id ? { ...m, na: false, r, p, importedUnplaced: false } : m,
        ),
      )
      return
    }
    dispatch({ type: 'place', id, r, p })
  }

  function onUnplace(id: string) {
    if (department) {
      mutateDept((members) =>
        members.map((m) =>
          m.id === id ? { ...m, na: false, r: null, p: null } : m,
        ),
      )
      return
    }
    dispatch({ type: 'unplace', id })
  }

  function onSetNa(id: string, na: boolean) {
    if (department) {
      mutateDept((members) =>
        members.map((m) => {
          if (m.id !== id) return m
          return na
            ? { ...m, na: true, r: null, p: null }
            : { ...m, na: false }
        }),
      )
      return
    }
    dispatch({ type: 'setNa', id, na })
  }

  // ------ Calibration-only handlers (no-op or guarded in dept session) ------

  function onAdd(name: string, role: string, lastBand: BandKey | null) {
    if (department) return
    dispatch({ type: 'add', name, role, lastBand })
  }

  function onEditSave(
    id: string,
    patch: { name?: string; role?: string; lastBand?: BandKey | null },
  ) {
    if (department) return // EditModal also guards via canEditMetadata
    dispatch({ type: 'edit', id, patch })
  }

  function onDelete(id: string) {
    if (department) return // EditModal hides Delete in dept sessions
    dispatch({ type: 'remove', id })
  }

  function onExport() {
    if (department) return
    if (calibration.members.length === 0) return
    const csv = serializePerSemCsv(calibration.members)
    downloadText('nine-box-matrix.csv', csv)
  }

  function onClearAll() {
    if (department) return
    if (calibration.members.length === 0) return
    if (!window.confirm('Remove everyone, including the bench?')) return
    dispatch({ type: 'clear' })
  }

  // ------ Department-only handlers ------

  function onExportUnified() {
    if (!department) return
    const csv = serializeUnifiedCsv(department.members)
    const today = new Date().toISOString().slice(0, 10)
    downloadText(`9box-department-${today}-unified.csv`, csv)
  }

  async function onImport(file: File) {
    try {
      const text = await file.text()
      const result = parseUnifiedCsv(text)
      if (!result.ok) {
        setImportError(result.error)
        return
      }
      setImportError(null)
      setEditingId(null)
      setDepartment(departmentSession(result.rows, result.sems))
    } catch (err) {
      setImportError(`Could not read the file: ${(err as Error).message}`)
    }
  }

  function onBackToCalibration() {
    if (
      department &&
      !window.confirm(
        'Return to your calibration session? Any unexported rebalancing in the department session will be lost.',
      )
    ) {
      return
    }
    setDepartment(null)
    setImportError(null)
  }

  function onSemFilterChange(sem: string | null) {
    if (!department) return
    setDepartment({ ...department, filterSem: sem })
  }

  // ------ Render ------

  return (
    <div className="wrap">
      <header>
        <div className="eyebrow">Talent Calibration</div>
        <h1>9-Box Talent Matrix</h1>
        <p className="sub">
          Add everyone to the bench, record their classification from last
          cycle, then drag each person into a quadrant. The cell sets their
          scores, the new classification is written back with a trend flag,
          and every placement draws down a shared budget of 4 points per
          eligible employee.
        </p>
      </header>

      {importError && (
        <Banner tone="error" onDismiss={() => setImportError(null)}>
          <strong>Could not import this file.</strong> {importError}
        </Banner>
      )}

      {isDept && (
        <Banner tone="info">
          <strong>Department session.</strong> Showing{' '}
          {department.members.length} people across {department.sems.length}{' '}
          {department.sems.length === 1 ? 'SEM' : 'SEMs'}. You can rebalance
          placements across teams; the department-wide budget enforces real
          tradeoffs. Click <em>Export unified CSV</em> to save the rebalance,
          or <em>Back to calibration</em> to discard it.
        </Banner>
      )}

      <BudgetBar snapshot={budget} />

      {isDept && (
        <SemFilter
          sems={department.sems}
          value={department.filterSem}
          onChange={onSemFilterChange}
        />
      )}

      <div className="cols">
        <Bench
          /* Show every member (placed, unplaced, n/a). The bench is now a
           * roster view of everyone — placement status is conveyed by the
           * badge on each row, plus the trend flag against last cycle. */
          members={visible}
          canPlace={session.perms.canPlace}
          canAddRemove={session.perms.canAddRemove}
          title={isDept ? 'Imported people' : 'Roster'}
          hint={
            isDept
              ? 'Everyone in the imported CSV. Drag a row into a cell to place or move; drag back here to unplace.'
              : 'Everyone added to this calibration. Each row shows their current placement and trend vs. last cycle.'
          }
          onAdd={onAdd}
          onUnplace={onUnplace}
          onPick={(id) => setEditingId(id)}
        />

        <div>
          <Grid
            members={visible}
            canPlace={session.perms.canPlace}
            onPlace={onPlace}
            onPick={(id) => setEditingId(id)}
          />
          <Legend />
          <Summary counts={distribution} />
          {isDept && (
            <DeptBreakdown breakdown={perSemBreakdown(department)} />
          )}
          <Toolbar
            isDepartmentSession={isDept}
            hasMembers={calibration.members.length > 0}
            onExport={onExport}
            onExportUnified={onExportUnified}
            onClear={onClearAll}
            onImport={onImport}
            onBackToCalibration={onBackToCalibration}
          />
        </div>
      </div>

      <footer>
        {isDept
          ? 'Department-session changes are not saved automatically. Export the unified CSV to keep them.'
          : 'Nothing is saved automatically. Export the CSV to keep your calibration before closing the tab.'}
      </footer>

      <EditModal
        member={editing}
        canEditMetadata={session.perms.canEditMetadata}
        canAddRemove={session.perms.canAddRemove}
        onClose={() => setEditingId(null)}
        onSave={onEditSave}
        onPlace={onPlace}
        onUnplace={onUnplace}
        onSetNa={onSetNa}
        onDelete={onDelete}
      />
    </div>
  )
}
