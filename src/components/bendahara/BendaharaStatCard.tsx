import type { ReactNode } from 'react'
import { angka } from '../../lib/format'

export function Money({
  value,
  prefix = 'Rp',
  className = '',
}: {
  value: number
  prefix?: string
  className?: string
}) {
  return (
    <span className={`bh-money ${className}`.trim()}>
      <span className="bh-money__prefix">{prefix}</span>
      <span>{angka(value)}</span>
    </span>
  )
}

export function BendaharaStatCard({
  label,
  value,
  note,
  accent = 'brand',
  compact = false,
  plain = false,
}: {
  label: string
  value: ReactNode
  note?: ReactNode
  accent?: 'brand' | 'amber' | 'green' | 'red'
  compact?: boolean
  plain?: boolean
}) {
  return (
    <article
      className={`bh-stat${compact ? ' bh-stat--compact' : ''}${plain ? ' bh-stat--plain' : ''}`}
    >
      {plain ? null : (
        <span className={`bh-stat__accent bh-stat__accent--${accent}`} aria-hidden="true" />
      )}
      <span className="bh-stat__label">{label}</span>
      <span className="bh-stat__value">{value}</span>
      {!plain && note !== undefined ? <span className="bh-stat__note">{note}</span> : null}
    </article>
  )
}
