import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import { angka } from '../../lib/format'

export function CaborPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <header className="cb-head">
      <div className="cb-head__text">
        <h1 className="cb-head__title">{title}</h1>
        {subtitle ? <p className="cb-head__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="cb-head__actions">{actions}</div> : null}
    </header>
  )
}

export function CaborMoney({
  value,
  prefix = 'Rp',
}: {
  value: number
  prefix?: string
}) {
  return (
    <span className="cb-money">
      <span className="cb-money__prefix">{prefix}</span>
      <span>{angka(value)}</span>
    </span>
  )
}

export function CaborStatCard({
  label,
  value,
  note,
  accent = 'brand',
}: {
  label: string
  value: ReactNode
  note?: ReactNode
  accent?: 'brand' | 'amber' | 'green' | 'red'
}) {
  return (
    <article className="cb-stat">
      <span className="cb-stat__label">{label}</span>
      <span className={`cb-stat__accent cb-stat__accent--${accent}`} aria-hidden="true" />
      <span className="cb-stat__value">{value}</span>
      {note !== undefined ? <span className="cb-stat__note">{note}</span> : null}
    </article>
  )
}

export type CaborTone = 'green' | 'amber' | 'red' | 'slate' | 'brand'

export function CaborBadge({ tone = 'slate', children }: { tone?: CaborTone; children: ReactNode }) {
  return <span className={`cb-badge cb-badge--${tone}`}>{children}</span>
}

export function CaborTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: T; label: string }>
  active: T
  onChange: (id: T) => void
}) {
  return (
    <div className="cb-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={`cb-tab${active === tab.id ? ' is-active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function CaborInfo({ children }: { children: ReactNode }) {
  return (
    <div className="cb-info">
      <Icon name="info" size={16} />
      <span>{children}</span>
    </div>
  )
}

export function CaborEmpty({ children }: { children: ReactNode }) {
  return <div className="cb-empty">{children}</div>
}

export function CaborIconButton({
  icon,
  label,
  onClick,
}: {
  icon: IconName
  label: string
  onClick?: () => void
}) {
  return (
    <button type="button" className="cb-icon-btn" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} size={18} />
    </button>
  )
}

export function CaborInitials({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return <span className="cb-avatar">{parts.map((part) => part[0]?.toUpperCase()).join('')}</span>
}

export function CaborProgress({ value }: { value: number }) {
  return (
    <span className="cb-progress" aria-label={`Kehadiran ${value}%`}>
      <span className="cb-progress__bar" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  )
}
