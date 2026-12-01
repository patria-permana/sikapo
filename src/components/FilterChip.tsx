interface FilterChipProps {
  active: boolean
  label: string
  count?: number
  onClick: () => void
}

export function FilterChip({ active, label, count, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      className={`filter-chip${active ? ' is-active' : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
      {count !== undefined ? <span className="filter-chip__count">({count})</span> : null}
    </button>
  )
}
