import type { ReactNode } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'

export function SekretarisNoticeModal({
  title,
  children,
  confirmLabel = 'Mengerti',
  onClose,
  onConfirm,
  loading = false,
}: {
  title: string
  children: ReactNode
  confirmLabel?: string
  onClose: () => void
  onConfirm?: () => void
  loading?: boolean
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--notice"
      hideClose
      footer={
        <Button
          variant="primary"
          onClick={onConfirm ?? onClose}
          loading={loading}
          disabled={loading}
        >
          {confirmLabel}
        </Button>
      }
    >
      <div className="sk-notice-copy">{children}</div>
    </Modal>
  )
}
