export interface BendaharaTabItem {
  id: string
  label: string
  count?: number
}

export function BendaharaTabs({
  items,
  active,
  onChange,
  variant = 'solid',
  ariaLabel = 'Tab halaman',
  className = '',
}: {
  items: BendaharaTabItem[]
  active: string
  onChange: (id: string) => void
  variant?: 'solid' | 'soft' | 'bar' | 'underline'
  ariaLabel?: string
  className?: string
}) {
  const isBar = variant === 'bar' || variant === 'underline'
  return (
    <div
      className={`bh-tabs${isBar ? ' bh-tabs--bar' : ''} bh-tabs--${variant} ${className}`.trim()}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`bh-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span>
              {item.label}
              {isBar && item.count !== undefined ? ` (${item.count})` : ''}
            </span>
            {!isBar && item.count !== undefined ? (
              <span className="bh-tab__count">{item.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
