import { BAND_DISPLAY_ORDER } from '../domain/order.ts'
import type { PerSemBreakdown } from '../domain/session.ts'
import { BAND_LABEL_SHORT } from '../domain/types.ts'

interface Props {
  breakdown: PerSemBreakdown[]
}

/**
 * Per-SEM mini-summary table shown only during department sessions
 * (Epic 11 AC). One row per SEM in the import's insertion order, one
 * column per band plus n/a, count cells centered with tabular numerals.
 *
 * Lives below the existing department-totals Summary so the reader sees
 * the whole picture first, then the per-team breakdown.
 */
export function DeptBreakdown({ breakdown }: Props) {
  if (breakdown.length === 0) return null
  return (
    <div className="dept-breakdown">
      <h3>Per-SEM breakdown</h3>
      <table>
        <thead>
          <tr>
            <th>SEM</th>
            {BAND_DISPLAY_ORDER.map((k) => (
              <th key={k}>{BAND_LABEL_SHORT[k]}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.map(({ sem, counts }) => {
            const total = BAND_DISPLAY_ORDER.reduce(
              (sum, k) => sum + (counts[k] ?? 0),
              0,
            )
            return (
              <tr key={sem}>
                <td>{sem}</td>
                {BAND_DISPLAY_ORDER.map((k) => (
                  <td className="num" key={k}>
                    {counts[k] ?? 0}
                  </td>
                ))}
                <td className="num">{total}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
