import { useState } from 'react'
import { bandFor, isPlaced } from '../domain/band.ts'
import { cellNameFor } from '../domain/cellNames.ts'
import { trendFor } from '../domain/trend.ts'
import { BAND_LABEL } from '../domain/types.ts'
import type { Member, Score } from '../domain/types.ts'

interface Props {
  members: Member[]
  /** Whether the user can drag people between cells. */
  canPlace?: boolean
  onPlace: (id: string, r: Score, p: Score) => void
  onPick: (id: string) => void
}

const SCORES: ReadonlyArray<Score> = [1, 2, 3]

export function Grid({ members, canPlace = true, onPlace, onPick }: Props) {
  return (
    <>
      <div className="matrix-zone">
        <div className="y-axis">
          Potential &nbsp;·&nbsp; Readiness for next role &nbsp;→
        </div>
        <div className="grid">
          {/* Row order: r=3 at top, r=1 at bottom (Epic 2 AC). */}
          {[...SCORES].reverse().map((r) =>
            SCORES.map((p) => (
              <Cell
                key={`${r}-${p}`}
                r={r}
                p={p}
                canPlace={canPlace}
                members={members.filter(
                  (m) => isPlaced(m) && m.r === r && m.p === p,
                )}
                onPlace={onPlace}
                onPick={onPick}
              />
            )),
          )}
        </div>
      </div>
      <div className="x-axis">
        Performance &nbsp;·&nbsp; Contribution on current role &nbsp;→
      </div>
    </>
  )
}

interface CellProps {
  r: Score
  p: Score
  members: Member[]
  canPlace: boolean
  onPlace: (id: string, r: Score, p: Score) => void
  onPick: (id: string) => void
}

function Cell({ r, p, members, canPlace, onPlace, onPick }: CellProps) {
  const [over, setOver] = useState(false)
  const band = bandFor(r, p)
  const cost = r + p
  const cellName = cellNameFor(r, p)
  return (
    <div
      className={`cell b-${band}${over && canPlace ? ' drag-over' : ''}`}
      title={`${BAND_LABEL[band]} — ${cellName}`}
      onDragOver={
        canPlace
          ? (e) => {
              e.preventDefault()
              setOver(true)
            }
          : undefined
      }
      onDragLeave={canPlace ? () => setOver(false) : undefined}
      onDrop={
        canPlace
          ? (e) => {
              e.preventDefault()
              setOver(false)
              const id = e.dataTransfer.getData('text/plain')
              if (id) onPlace(id, r, p)
            }
          : undefined
      }
    >
      <div className="cell-head">
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="cell-band">{BAND_LABEL[band]}</div>
          <div className="cell-name">{cellName}</div>
        </div>
        <span className="cell-tags">
          <span className="cell-coord">
            R{r}·P{p}
          </span>
          <span className="cell-cost">{cost}p</span>
        </span>
      </div>
      <div className="chips">
        {members.map((m) => (
          <Chip
            key={m.id}
            m={m}
            bandKey={band}
            canPlace={canPlace}
            onPick={onPick}
          />
        ))}
      </div>
      {members.length === 0 && canPlace && (
        <div className="empty-hint">drop here</div>
      )}
    </div>
  )
}

function Chip({
  m,
  bandKey,
  canPlace,
  onPick,
}: {
  m: Member
  bandKey: ReturnType<typeof bandFor>
  canPlace: boolean
  onPick: (id: string) => void
}) {
  const t = trendFor(m)
  return (
    <div
      className={`chip lb-${bandKey}`}
      draggable={canPlace}
      onDragStart={
        canPlace
          ? (e) => e.dataTransfer.setData('text/plain', m.id)
          : undefined
      }
      // Modal is always reachable; the modal respects perms internally.
      onClick={() => onPick(m.id)}
    >
      <div className="chip-name">
        {m.name}
        {t && (
          <span
            className={`chip-trend t-${t.direction}`}
            title={`${t.label} vs last cycle`}
          >
            {t.arrow}
          </span>
        )}
      </div>
      <div className="chip-meta">{m.role || '—'}</div>
    </div>
  )
}
