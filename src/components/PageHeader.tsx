import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow?: string
  title: string
  subtitle?: string
  toolbar?: ReactNode
  size?: 'lg' | 'md'
}

export function PageHeader({ eyebrow, title, subtitle, toolbar, size = 'md' }: PageHeaderProps) {
  return (
    <header className="page-head">
      {eyebrow ? <p className="page-head__eyebrow">{eyebrow}</p> : null}
      <h1 className={`page-head__title${size === 'lg' ? ' page-head__title--lg' : ''}`}>{title}</h1>
      {subtitle ? <p className="page-head__subtitle">{subtitle}</p> : null}
      {toolbar ? <div style={{marginBottom: "20px"}} className="page-head__toolbar">{toolbar}</div> : null}
    </header>
  )
}
