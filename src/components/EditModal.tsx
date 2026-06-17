import { useEffect, useState } from 'react'
import {
  BAND_LABEL,
  PERFORMANCE_HINTS,
  POTENTIAL_HINTS,
} from '../domain/types.ts'
import { BAND_DISPLAY_ORDER } from '../domain/order.ts'
import type { BandKey, Member, Score } from '../domain/types.ts'

const SCORES: ReadonlyArray<Score> = [1, 2, 3]

interface Props {
  member: Member | null
  /** Permission flags from the active session — narrow to the modal's needs. */
  canEditMetadata?: boolean
  canAddRemove?: boolean
  onClose: () => void
  onSave: (
    id: string,
    patch: {
      name?: string
      role?: string
      lastBand?: BandKey | null
    },
  ) => void
  onPlace: (id: string, r: Score, p: Score) => void
  onUnplace: (id: string) => void
  onSetNa: (id: string, na: boolean) => void
  onDelete: (id: string) => void
}

export function EditModal({
  member,
  canEditMetadata = true,
  canAddRemove = true,
  onClose,
  onSave,
  onPlace,
  onUnplace,
  onSetNa,
  onDelete,
}: Props) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [last, setLast] = useState<BandKey | ''>('')
  const [na, setNa] = useState(false)
  const [r, setR] = useState<Score | null>(null)
  const [p, setP] = useState<Score | null>(null)

  // Sync local form state to the member being edited.
  useEffect(() => {
    if (!member) return
    setName(member.name)
    setRole(member.role)
    setLast(member.lastBand ?? '')
    setNa(member.na)
    setR(member.r)
    setP(member.p)
  }, [member])

  if (!member) return null

  function save() {
    if (!member) return
    // Persist the metadata patch only when the session allows editing
    // metadata. Department sessions lock name/role/lastBand to the imported
    // CSV — only score and n/a changes are applied.
    if (canEditMetadata) {
      onSave(member.id, {
        name,
        role,
        lastBand: last === '' ? null : last,
      })
    }
    if (na) {
      onSetNa(member.id, true)
    } else {
      // If both scores are set, place; if neither, ensure not-na (already
      // the case if the user just toggled off na with no scores).
      onSetNa(member.id, false)
      if (r != null && p != null) {
        onPlace(member.id, r, p)
      }
    }
    onClose()
  }

  return (
    <div
      className="scrim show"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="m-title">
        <h3 id="m-title">{member.name}</h3>
        <p className="msub">
          {canEditMetadata
            ? 'Set scores here, or drag the card on the grid.'
            : 'Imported member — scores and eligibility editable; identity locked to the unified CSV.'}
        </p>

        <div className="row">
          <label htmlFor="e-name">Name</label>
          <input
            id="e-name"
            type="text"
            value={name}
            disabled={!canEditMetadata}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="row">
          <label htmlFor="e-role">Role</label>
          <input
            id="e-role"
            type="text"
            value={role}
            disabled={!canEditMetadata}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div className="row">
          <label htmlFor="e-last">Classification last cycle</label>
          <select
            id="e-last"
            value={last}
            disabled={!canEditMetadata}
            onChange={(e) => setLast(e.target.value as BandKey | '')}
          >
            <option value="">— None recorded —</option>
            {BAND_DISPLAY_ORDER.map((k) => (
              <option key={k} value={k}>
                {k === 'na' ? 'n/a — Not eligible' : BAND_LABEL[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="row">
          <label>Eligibility this cycle</label>
          <button
            type="button"
            className={`na-toggle${na ? ' on' : ''}`}
            onClick={() => setNa((v) => !v)}
          >
            {na
              ? 'Not eligible (n/a) — click to undo'
              : 'Mark as n/a (not eligible)'}
          </button>
        </div>

        <div className="row">
          <label>Potential — Readiness for next role</label>
          <Segmented
            disabled={na}
            value={r}
            onChange={(v) => setR(v)}
          />
          <div className="seg-hint">
            {r ? POTENTIAL_HINTS[r] : 'Not placed yet'}
          </div>
        </div>

        <div className="row">
          <label>Performance — Contribution on current role</label>
          <Segmented
            disabled={na}
            value={p}
            onChange={(v) => setP(v)}
          />
          <div className="seg-hint">
            {p ? PERFORMANCE_HINTS[p] : 'Not placed yet'}
          </div>
        </div>

        <div className="modal-actions">
          <div className="left">
            {/* Delete is hidden in department sessions — the imported
              * population is locked to the unified CSV. */}
            {canAddRemove && (
              <button
                className="ghost danger"
                type="button"
                onClick={() => {
                  onDelete(member.id)
                  onClose()
                }}
              >
                Delete
              </button>
            )}
            <button
              className="ghost"
              type="button"
              onClick={() => {
                onUnplace(member.id)
                onClose()
              }}
            >
              Send to bench
            </button>
          </div>
          <div className="right">
            <button className="ghost" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="add-btn"
              style={{ width: 'auto', padding: '9px 20px' }}
              type="button"
              onClick={save}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

interface SegProps {
  value: Score | null
  onChange: (v: Score) => void
  disabled: boolean
}

function Segmented({ value, onChange, disabled }: SegProps) {
  return (
    <div className={`seg${disabled ? ' disabled' : ''}`}>
      {SCORES.map((v) => (
        <button
          key={v}
          type="button"
          className={value === v ? 'on' : ''}
          onClick={() => onChange(v)}
          disabled={disabled}
        >
          {v}
        </button>
      ))}
    </div>
  )
}
