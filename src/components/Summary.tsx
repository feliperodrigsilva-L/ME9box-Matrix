import type { Distribution } from '../domain/distribution.ts'
import { BAND_DISPLAY_ORDER } from '../domain/order.ts'
import { BAND_LABEL_SHORT } from '../domain/types.ts'

export function Summary({ counts }: { counts: Distribution }) {
  return (
    <div className="summary">
      {BAND_DISPLAY_ORDER.map((k) => (
        <div className={`stat st-${k}`} key={k}>
          <div className="num">{counts[k]}</div>
          <div className="lab">{BAND_LABEL_SHORT[k]}</div>
        </div>
      ))}
    </div>
  )
}
