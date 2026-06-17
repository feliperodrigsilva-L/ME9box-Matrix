import { BAND_DISPLAY_ORDER } from '../domain/order.ts'
import { BAND_DESC, BAND_LABEL } from '../domain/types.ts'

export function Legend() {
  return (
    <div className="legend">
      <h3>Rating scale</h3>
      <div className="leg-grid">
        {BAND_DISPLAY_ORDER.map((k) => (
          <div className="leg-item" key={k}>
            <span className={`swatch sw-${k}`} />
            <div>
              <b>{BAND_LABEL[k]}</b>
              <span>{BAND_DESC[k]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
