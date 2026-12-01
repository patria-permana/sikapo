import { Icon } from './Icon'

export function PageLoader({ label = 'Memuat data…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-label={label}>
      <span className="skeleton skeleton--eyebrow" />
      <span className="skeleton skeleton--title" />
      <span className="skeleton skeleton--subtitle" />
      <div className="page-loader__stats">
        {Array.from({ length: 4 }).map((_, index) => (
          <span key={index} className="skeleton skeleton--card" />
        ))}
      </div>
      <span className="skeleton skeleton--panel" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function InlineLoader({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="inline-loader" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
  title = 'Data belum dapat dimuat',
}: {
  message: string
  onRetry?: () => void
  title?: string
}) {
  return (
    <div className="state-panel state-panel--error" role="alert">
      <span className="state-panel__icon">
        <Icon name="alert-circle" size={22} />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
        {onRetry ? (
          <button type="button" className="btn btn--outline btn--sm" onClick={onRetry}>
            Coba lagi
          </button>
        ) : null}
      </div>
    </div>
  )
}

export function EmptyState({
  title,
  description,
  icon = 'folder',
}: {
  title: string
  description?: string
  icon?: 'folder' | 'search' | 'file-text' | 'wallet'
}) {
  return (
    <div className="state-panel state-panel--empty">
      <span className="state-panel__icon">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <h3>{title}</h3>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  )
}

export function FullScreenLoader() {
  return (
    <div className="boot-screen" role="status" aria-label="Memeriksa sesi">
      <div className="boot-screen__mark">
        <span className="boot-screen__logo">S</span>
        <div>
          <strong>SIKAPO</strong>
          <span>Memeriksa sesi…</span>
        </div>
      </div>
      <span className="spinner spinner--brand" aria-hidden="true" />
    </div>
  )
}
