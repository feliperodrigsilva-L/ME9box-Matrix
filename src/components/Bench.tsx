import { useState, type FormEvent } from 'react'
import { bandFor, costOf, isPlaced } from '../domain/band.ts'
import { trendFor } from '../domain/trend.ts'
import { BAND_DISPLAY_ORDER } from '../domain/order.ts'
import { BAND_LABEL } from '../domain/types.ts'
import type { BandKey, Member } from '../domain/types.ts'

interface Props {
  members: Member[]
  /** Whether the user can drag items to/from the bench. */
  canPlace?: boolean
  /** Whether the user can add new people via the form. */
  canAddRemove?: boolean
  /**
   * Optional title override. Defaults to "The bench" / its hint. Department
   * sessions pass a different label so it's clear what's being viewed.
   */
  title?: string
  hint?: string
  onAdd: (name: string, role: string, lastBand: BandKey | null) => void
  onUnplace: (id: string) => void
  onPick: (id: string) => void
}

export function Bench({
  members,
  canPlace = true,
  canAddRemove = true,
  title = 'The bench',
  hint = 'Add the whole team here first.',
  onAdd,
  onUnplace,
  onPick,
}: Props) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [last, setLast] = useState<BandKey | ''>('')
  const [dragOver, setDragOver] = useState(false)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!canAddRemove) return
    if (!name.trim()) return
    onAdd(name, role, last === '' ? null : last)
    setName('')
    setRole('')
    setLast('')
  }

  function onDrop(e: React.DragEvent) {
    if (!canPlace) return
    e.preventDefault()
    setDragOver(false)
    const id = e.dataTransfer.getData('text/plain')
    if (id) onUnplace(id)
  }

  return (
    <div className="panel">
      <h2>{title}</h2>
      <p className="hint">{hint}</p>

      {canAddRemove && (
        <form onSubmit={submit}>
          <label htmlFor="f-name">Name</label>
          <input
            id="f-name"
            type="text"
            placeholder="e.g. James M."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label htmlFor="f-role">Role</label>
          <input
            id="f-role"
            type="text"
            placeholder="e.g. Senior Eng. Manager"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <label htmlFor="f-last">Classification last cycle</label>
          <select
            id="f-last"
            value={last}
            onChange={(e) => setLast(e.target.value as BandKey | '')}
          >
            <option value="">— None recorded —</option>
            {BAND_DISPLAY_ORDER.map((k) => (
              <option key={k} value={k}>
                {k === 'na' ? 'n/a — Not eligible' : BAND_LABEL[k]}
              </option>
            ))}
          </select>
          <button className="add-btn" type="submit">
            Add to bench
          </button>
        </form>
      )}

      <div
        className={`roster${dragOver && canPlace ? ' drag-over' : ''}`}
        onDragOver={(e) => {
          if (!canPlace) return
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <div className="roster-label">
          <span>{canAddRemove ? 'Roster' : 'Imported'}</span>
          <span>{members.length ? `${members.length} people` : ''}</span>
        </div>
        {members.length === 0 ? (
          <div className="empty-roster">
            {!canAddRemove ? (
              'No imported members match the current filter.'
            ) : (
              <>
                No one on the bench yet.
                <br />
                Add your team above.
              </>
            )}
          </div>
        ) : (
          <div>
            {members.map((m) => (
              <RosterItem
                key={m.id}
                m={m}
                canPlace={canPlace}
                onPick={onPick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function RosterItem({
  m,
  canPlace,
  onPick,
}: {
  m: Member
  canPlace: boolean
  onPick: (id: string) => void
}) {
  const placed = isPlaced(m)
  const band = placed ? bandFor(m.r, m.p) : null
  const t = trendFor(m)
  const lastTitle = m.lastBand
    ? `Last cycle: ${BAND_LABEL[m.lastBand]}`
    : undefined

  return (
    <div
      className={`r-item${m.na ? ' na' : ''}`}
      draggable={canPlace}
      title={lastTitle}
      onDragStart={
        canPlace
          ? (e) => e.dataTransfer.setData('text/plain', m.id)
          : undefined
      }
      // The modal is the only way to toggle n/a or open scores from the
      // bench; we always allow it (the modal itself respects perms).
      onClick={() => onPick(m.id)}
    >
      <div className="r-main">
        <div className="r-name">{m.name}</div>
        <div className="r-meta">{m.role || '—'}</div>
      </div>
      <div className="r-badges">
        {m.na ? (
          <span className="r-badge na">n/a · Not eligible</span>
        ) : placed && band ? (
          <span className={`r-badge bg-${band}`}>
            {BAND_LABEL[band]} · {costOf(m.r, m.p)}p
          </span>
        ) : (
          <span className="r-badge unplaced">Unplaced</span>
        )}
        {t && (
          <span className={`r-change chg-${t.direction}`}>
            {t.arrow} {t.label}
          </span>
        )}
      </div>
    </div>
  )
}
