import { useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { BendaharaStatus } from './BendaharaStatus'
import { rupiah, tanggal } from '../../lib/format'
import type { KasItem } from '../../data/bendahara'

const SAMPLE_NOTE = 'Diverifikasi dengan bukti setoran bank dan telah dicocokkan dengan saldo kas.'

export function EditCatatanModal({
  item,
  onClose,
  onSave,
  busy = false,
}: {
  item: KasItem
  onClose: () => void
  onSave: (note: string) => void
  busy?: boolean
}) {
  const [note, setNote] = useState(item.catatan ?? '')
  const [error, setError] = useState('')

  const handleSave = () => {
    const trimmed = note.trim()
    if (trimmed.length < 3) {
      setError('Catatan minimal 3 karakter.')
      return
    }
    onSave(trimmed)
  }

  return (
    <Modal
      title="Edit catatan transaksi"
      subtitle="Perbarui catatan internal tanpa mengubah nominal atau bukti."
      onClose={onClose}
      className="bh-modal bh-modal--edit"
      closeVariant="text"
    >
      <div className="bh-summary-card">
        <div className="bh-summary-card__head">
          <span>{item.kode} · {tanggal(item.tanggal)}</span>
          <BendaharaStatus tone={item.jenis === 'masuk' ? 'green' : 'red'} small>
            {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
          </BendaharaStatus>
        </div>
        <p className="bh-summary-card__title">{item.keterangan}</p>
        <p className="bh-summary-card__amount">{rupiah(item.nominal)}</p>
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-edit-note">
          Catatan transaksi
        </label>
        <textarea
          id="bh-edit-note"
          className="bh-textarea"
          value={note}
          maxLength={600}
          placeholder="Tuliskan catatan pemeriksaan transaksi…"
          onChange={(event) => {
            setNote(event.target.value)
            if (error) setError('')
          }}
        />
        {error ? <p className="bh-field__error">{error}</p> : null}
      </div>

      <p className="bh-modal-note">
        Catatan disimpan ke basis data SIKAPO. Nominal, tanggal, dan bukti tidak ikut
        berubah.
      </p>

      <div className="bh-modal-actions bh-modal-actions--split">
        <Button variant="outline" onClick={() => setNote(SAMPLE_NOTE)} disabled={busy}>
          Gunakan catatan contoh
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan catatan'}
        </Button>
      </div>
    </Modal>
  )
}
