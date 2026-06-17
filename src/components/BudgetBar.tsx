import type { BudgetSnapshot } from '../domain/budget.ts'

interface Props {
  snapshot: BudgetSnapshot
}

export function BudgetBar({ snapshot }: Props) {
  const { budget, spent, remaining, over } = snapshot
  const fillPct =
    budget > 0 ? Math.min(100, (spent / budget) * 100) : 0
  const fillClass = over
    ? 'bar-fill over'
    : remaining === 0 && budget > 0
      ? 'bar-fill warn'
      : 'bar-fill'

  return (
    <div className="budget">
      <div className="nums">
        <Counter label="Budget" value={budget} />
        <Counter label="Spent" value={spent} />
        <Counter label="Remaining" value={remaining} variant="remaining" over={over} />
      </div>
      <div className="bar-wrap">
        <div className="bar-track">
          <div className={fillClass} style={{ width: `${fillPct}%` }} />
        </div>
        <div className="bar-note">
          {over ? (
            <>
              <span className="over-msg">
                Over budget by {-remaining} point{remaining === -1 ? '' : 's'}.
              </span>{' '}
              Rebalance placements to get back to zero or above.
            </>
          ) : (
            '4 points per eligible employee. Each placement costs Potential + Performance.'
          )}
        </div>
      </div>
    </div>
  )
}

interface CounterProps {
  label: string
  value: number
  variant?: 'remaining'
  over?: boolean
}

function Counter({ label, value, variant, over }: CounterProps) {
  const cls =
    variant === 'remaining'
      ? `bnum remaining${over ? ' over' : ''}`
      : 'bnum'
  return (
    <div className={cls}>
      <div className="v">{value}</div>
      <div className="l">{label}</div>
    </div>
  )
}
