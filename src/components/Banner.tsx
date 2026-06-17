import type { ReactNode } from 'react'

type Tone = 'info' | 'error'

interface Props {
  tone: Tone
  children: ReactNode
  onDismiss?: () => void
}

/**
 * Small horizontal banner. Two tones cover the v0 surfaces:
 *  - 'info'  — for the "Imported session — read-only" indicator that sits
 *              above the toolbar during a department session.
 *  - 'error' — for the wholesale CSV import rejection (Epic 11 AC: a
 *              malformed file produces a clear single error and no partial
 *              render). Shown above the toolbar; dismissable.
 */
export function Banner({ tone, children, onDismiss }: Props) {
  return (
    <div className={`banner banner-${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <span>{children}</span>
      {onDismiss && (
        <button
          type="button"
          className="banner-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  )
}
