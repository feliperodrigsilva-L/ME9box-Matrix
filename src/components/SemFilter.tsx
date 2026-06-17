interface Props {
  sems: ReadonlyArray<string>
  /** null = "All SEMs" */
  value: string | null
  onChange: (sem: string | null) => void
}

/**
 * Filter dropdown shown only during a department session — narrows the
 * grid + bench to a single SEM's contributions to the imported CSV.
 * "All SEMs" is the default.
 */
export function SemFilter({ sems, value, onChange }: Props) {
  return (
    <div className="sem-filter">
      <label htmlFor="sem-filter-select">View</label>
      <select
        id="sem-filter-select"
        value={value ?? ''}
        onChange={(e) => {
          const v = e.target.value
          onChange(v === '' ? null : v)
        }}
      >
        <option value="">All SEMs ({sems.length})</option>
        {sems.map((sem) => (
          <option key={sem} value={sem}>
            {sem}
          </option>
        ))}
      </select>
    </div>
  )
}
