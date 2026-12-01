import type { ReactNode } from 'react'

export function BendaharaPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <header className="bh-head">
      <div className="bh-head__text">
        <h1 className="bh-head__title">{title}</h1>
        {subtitle ? <p className="bh-head__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="bh-head__actions">{actions}</div> : null}
    </header>
  )
}
