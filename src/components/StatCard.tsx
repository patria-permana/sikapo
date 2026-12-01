import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: ReactNode
  note?: ReactNode
  accent?: 'brand' | 'amber' | 'green' | 'red' | 'none'
  variant?: 'dashboard' | 'default'
  onClick?: () => void
  className?: string
}

export function StatCard({
  label,
  value,
  note,
  accent = 'none',
  variant = 'default',
  onClick,
  className = '',
}: StatCardProps) {
  const classes = [
    'stat-card',
    variant === 'dashboard' ? 'stat-card--dashboard' : '',
    onClick ? 'stat-card--clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {accent !== 'none' ? <span className={`stat-card__accent stat-card__accent--${accent}`} /> : null}
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      {note !== undefined ? <span className="stat-card__note">{note}</span> : null}
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    )
  }

  return <article className={classes}>{content}</article>
}
