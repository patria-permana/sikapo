export interface TabItem {
  id: string
  label: string
  count?: number
  tone?: 'default' | 'danger' | 'warning'
}

interface TabsProps {
  items: TabItem[]
  active: string
  onChange: (id: string) => void
  ariaLabel?: string
}

export function Tabs({ items, active, onChange, ariaLabel = 'Tab halaman' }: TabsProps) {
  return (
    <div className="tabs" role="tablist" aria-label={ariaLabel}>
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span className={`tab__badge tab__badge--${item.tone ?? 'default'}`}>{item.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
