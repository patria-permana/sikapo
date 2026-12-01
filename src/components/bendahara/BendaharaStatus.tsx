import type { ReactNode } from 'react'
import type { RabStatus } from '../../data/bendahara'

export type BendaharaTone = 'amber' | 'green' | 'blue' | 'red' | 'neutral' | 'purple'

export function BendaharaStatus({
  tone,
  children,
  small = false,
}: {
  tone: BendaharaTone
  children: ReactNode
  small?: boolean
}) {
  return (
    <span className={`bh-status bh-status--${tone}${small ? ' bh-status--small' : ''}`}>
      {children}
    </span>
  )
}

export function rabStatusMeta(status: RabStatus): {
  label: string
  tone: BendaharaTone
} {
  switch (status) {
    case 'perlu':
      return { label: 'Perlu Verifikasi', tone: 'amber' }
    case 'menunggu':
      return { label: 'Menunggu Ketum', tone: 'blue' }
    case 'disetujui':
      return { label: 'Disetujui Ketum', tone: 'green' }
    case 'ditolak':
      return { label: 'Ditolak / Revisi', tone: 'red' }
    case 'terverifikasi':
      return { label: 'Terverifikasi', tone: 'green' }
  }
}
