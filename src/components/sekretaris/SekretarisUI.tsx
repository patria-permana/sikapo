import type { ComponentProps, ReactNode } from 'react'
import { Icon } from '../Icon'
import { BendaharaStatCard } from '../bendahara/BendaharaStatCard'
import { BendaharaStatus, type BendaharaTone } from '../bendahara/BendaharaStatus'
import { BendaharaTabs } from '../bendahara/BendaharaTabs'

export function SekretarisPage({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`bh-page sk-page ${className}`.trim()}>{children}</div>
}

export function SekretarisHeader({
  title,
  subtitle,
  actions,
  actionsPlacement = 'right',
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  actionsPlacement?: 'right' | 'below'
}) {
  if (actionsPlacement === 'below') {
    return (
      <header className="sk-head sk-head--stacked">
        <div className="sk-head__main">
          <h1 className="sk-head__title">{title}</h1>
          {subtitle ? <p className="sk-head__sub">{subtitle}</p> : null}
        </div>
        {actions ? <div className="sk-head__below">{actions}</div> : null}
      </header>
    )
  }

  return (
    <header className="sk-head">
      <div className="sk-head__main">
        <h1 className="sk-head__title">{title}</h1>
        {subtitle ? <p className="sk-head__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="sk-head__actions">{actions}</div> : null}
    </header>
  )
}

export function SekretarisStat(props: ComponentProps<typeof BendaharaStatCard>) {
  return <BendaharaStatCard compact {...props} />
}

export function SekretarisStatus({
  tone,
  children,
  small = false,
}: {
  tone: BendaharaTone
  children: ReactNode
  small?: boolean
}) {
  return (
    <BendaharaStatus tone={tone} small={small}>
      {children}
    </BendaharaStatus>
  )
}

export function statusTone(status: string): BendaharaTone {
  switch (status.toLowerCase()) {
    case 'final':
    case 'selesai':
    case 'aktif':
    case 'hadir':
      return 'green'
    case 'draft':
    case 'berjalan':
    case 'izin':
      return 'amber'
    case 'sakit':
    case 'alpa':
      return 'red'
    case 'terjadwal':
    case 'nonaktif':
      return 'neutral'
    default:
      return 'blue'
  }
}

export function SekretarisTabs({
  items,
  active,
  onChange,
  label = 'Bagian halaman',
}: {
  items: Array<{ id: string; label: string; count?: number }>
  active: string
  onChange: (id: string) => void
  label?: string
}) {
  return (
    <BendaharaTabs
      items={items}
      active={active}
      onChange={onChange}
      ariaLabel={label}
      className="sk-tabs"
    />
  )
}

export function SekretarisPanelHead({
  title,
  subtitle,
  trailing,
}: {
  title: ReactNode
  subtitle?: ReactNode
  trailing?: ReactNode
}) {
  return (
    <div className="sk-panel__head">
      <div>
        <h2 className="sk-panel__title">{title}</h2>
        {subtitle ? <p className="sk-panel__sub">{subtitle}</p> : null}
      </div>
      {trailing ? <div className="sk-panel__trailing">{trailing}</div> : null}
    </div>
  )
}

export function SekretarisNote({ children }: { children: ReactNode }) {
  return <div className="sk-panel__foot">{children}</div>
}

export function SekretarisPagination({
  page,
  pageCount,
  onChange,
}: {
  page: number
  pageCount: number
  onChange: (page: number) => void
}) {
  return (
    <div className="sk-table-nav">
      <button
        type="button"
        className="btn btn--outline btn--sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
      >
        Ke akhir tabel
      </button>
      <button
        type="button"
        className="btn btn--outline btn--sm"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
      >
        Ke awal tabel
      </button>
      <span className="sk-table-nav__page">
        Halaman {page} dari {Math.max(1, pageCount)}
      </span>
    </div>
  )
}

export function SekretarisToolbarButton({
  icon,
  label,
  value,
  active = false,
  onClick,
}: {
  icon?: 'search' | 'folder' | 'calendar' | 'chevron-down'
  label?: string
  value: ReactNode
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`sk-toolbar-btn${active ? ' is-active' : ''}`}
      onClick={onClick}
    >
      {icon ? <Icon name={icon} size={16} /> : null}
      <span className="sk-toolbar-btn__text">
        {label ? <small>{label}</small> : null}
        <strong>{value}</strong>
      </span>
      <Icon name="chevron-down" size={15} className="sk-toolbar-btn__chevron" />
    </button>
  )
}

export function SekretarisEmpty({ children }: { children: ReactNode }) {
  return <div className="bh-empty sk-empty">{children}</div>
}
