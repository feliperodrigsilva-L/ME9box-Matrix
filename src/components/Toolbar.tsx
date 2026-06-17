import { useRef } from 'react'

interface Props {
  /** True when the current session is the imported (editable) department CSV. */
  isDepartmentSession: boolean
  /** Whether anything is currently loaded — disables Export when false. */
  hasMembers: boolean
  onExport: () => void
  /** Department-session export — re-emits the unified CSV with the rebalanced placements. */
  onExportUnified: () => void
  onClear: () => void
  /** Called when the user picks a CSV file. The component handles the file picker. */
  onImport: (file: File) => void
  /** Only shown during a department session — returns to the calibration roster. */
  onBackToCalibration: () => void
}

export function Toolbar({
  isDepartmentSession,
  hasMembers,
  onExport,
  onExportUnified,
  onClear,
  onImport,
  onBackToCalibration,
}: Props) {
  const fileInput = useRef<HTMLInputElement>(null)

  function pickFile() {
    fileInput.current?.click()
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onImport(file)
    // Reset so the same filename can be re-imported later.
    e.target.value = ''
  }

  return (
    <div className="toolbar">
      {/* Import is always available — switching to a department session is the
        * gesture that ends a calibration session and starts a department one. */}
      <button type="button" className="ghost" onClick={pickFile}>
        Import unified CSV
      </button>
      <input
        ref={fileInput}
        type="file"
        accept=".csv,text/csv"
        style={{ display: 'none' }}
        onChange={onFileChange}
      />

      {/* Export shape switches by session: per-SEM CSV during calibration,
        * unified CSV (with the SEM column) during a department rebalance.
        * Both produce the same shape they consume — round-trippable. */}
      {isDepartmentSession ? (
        <button type="button" className="ghost" onClick={onExportUnified}>
          Export unified CSV
        </button>
      ) : (
        <button
          type="button"
          className="ghost"
          onClick={onExport}
          disabled={!hasMembers}
        >
          Export CSV
        </button>
      )}

      {/* Clear is calibration-only — clearing department data is a no-op
        * since it isn't persisted. "Back to calibration" replaces Clear
        * during a department session. */}
      {isDepartmentSession ? (
        <button
          type="button"
          className="ghost"
          onClick={onBackToCalibration}
        >
          Back to calibration
        </button>
      ) : (
        <button type="button" className="ghost danger" onClick={onClear}>
          Clear all
        </button>
      )}
    </div>
  )
}
