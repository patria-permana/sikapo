import { useState } from 'react'
import type { AnggaranItem } from '../../types'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { rupiah } from '../../lib/format'

export function ReasonModal({
  item,
  busy,
  onClose,
  onSubmit,
}: {
  item: AnggaranItem
  busy: boolean
  onClose: () => void
  onSubmit: (note: string) => void
}) {
  const [note, setNote] = useState('')

  return (
    <Modal title="Tolak Pengajuan" onClose={onClose} size="sm">
      <p className="reason-copy">
        Anda akan menolak <strong>{item.kode}</strong> — {item.pos} senilai{' '}
        <strong>{rupiah(item.nominal)}</strong>. Catatan alasan akan tersimpan pada riwayat pengajuan.
      </p>

      <label className="modal-label" htmlFor="reject-note">
        Alasan Penolakan (Opsional)
      </label>
      <textarea
        id="reject-note"
        className="modal-textarea"
        value={note}
        maxLength={255}
        placeholder="Contoh: Gunakan dokumentasi internal agar hemat anggaran."
        onChange={(event) => setNote(event.target.value)}
      />

      <div className="modal-actions">
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button variant="danger-outline" loading={busy} icon="x-circle" onClick={() => onSubmit(note)}>
          Tolak Pengajuan
        </Button>
      </div>
    </Modal>
  )
}
