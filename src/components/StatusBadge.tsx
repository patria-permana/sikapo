import type { ReactNode } from 'react'

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'purple'

export function StatusBadge({
  tone = 'neutral',
  children,
  dot = false,
}: {
  tone?: BadgeTone
  children: ReactNode
  dot?: boolean
}) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

export function badgeToneForStatus(status: string): BadgeTone {
  switch (status) {
    case 'final':
    case 'disetujui':
    case 'lengkap':
      return 'success'
    case 'draft':
    case 'menunggu':
    case 'tindak_lanjut':
      return 'warning'
    case 'ditolak':
      return 'danger'
    case 'berjalan':
    case 'berlangsung':
      return 'info'
    case 'terjadwal':
      return 'neutral'
    default:
      return 'neutral'
  }
}
