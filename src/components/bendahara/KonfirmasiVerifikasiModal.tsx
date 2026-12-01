import { useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { BendaharaStatus, rabStatusMeta } from '../bendahara/BendaharaStatus'
import { rupiah, tanggal } from '../../lib/format'
import type { RabItem } from '../../data/bendahara'

export function KonfirmasiVerifikasiModal({
  item,
  saldo,
  readOnly = false,
  intent = 'verify',
  onClose,
  onVerify,
  onReject,
  busy = false,
}: {
  item: RabItem
  saldo: number
  readOnly?: boolean
  intent?: 'verify' | 'reject'
  onClose: () => void
  onVerify?: (note: string) => void
  onReject?: (note: string) => void
  busy?: boolean
}) {
  const [note, setNote] = useState(item.catatan ?? '')
  const [error, setError] = useState('')
  const meta = rabStatusMeta(item.status)
  const cukup = item.sisa === 'Mencukupi'

  const handleVerify = () => {
    if (!onVerify) return
    onVerify(note.trim())
  }

  const handleReject = () => {
    if (!onReject) return
    if (note.trim().length < 5) {
      setError('Tuliskan alasan penolakan minimal 5 karakter.')
      return
    }
    setError('')
    onReject(note.trim())
  }

  return (
    <Modal
      title="Konfirmasi Verifikasi RAB"
      subtitle="Periksa rincian sebelum meneruskan ke Ketua Umum."
      onClose={onClose}
      size="sm"
      className="bh-modal bh-modal--confirm"
      closeVariant="text"
    >
      <div className="bh-confirm__meta">
        <span className="bh-confirm__code">
          {item.kode} · {tanggal(item.tanggal)}
        </span>
        <BendaharaStatus tone={meta.tone}>{meta.label}</BendaharaStatus>
      </div>

      <h3 className="bh-confirm__title">{item.kegiatan}</h3>
      <p className="bh-confirm__pos">{item.pos}</p>

      <p className="bh-confirm__label">Jumlah Rencana</p>
      <p className="bh-confirm__amount">{rupiah(item.nominal)}</p>

      <div className={`bh-info-box${cukup ? '' : ' bh-info-box--danger'}`}>
        <span className="bh-info-box__label">
          {cukup ? 'Saldo kas tersedia · mencukupi' : 'Saldo kas tidak mencukupi'}
        </span>
        <span className="bh-info-box__value">{rupiah(saldo)}</span>
      </div>

      {readOnly ? (
        <>
          <div className="bh-confirm__note">
            <span className="bh-label">Catatan Bendahara</span>
            <p>{item.catatan?.trim() || 'Tidak ada catatan tambahan pada pengajuan ini.'}</p>
          </div>
          <div className="bh-modal-actions">
            <Button variant="primary" onClick={onClose} disabled={busy}>
              Tutup
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="bh-field">
            <label className="bh-label" htmlFor="bh-verif-note">
              Catatan Bendahara
            </label>
            <textarea
              id="bh-verif-note"
              className={`bh-textarea${intent === 'reject' ? ' is-reject' : ''}`}
              value={note}
              maxLength={600}
              placeholder={
                intent === 'reject'
                  ? 'Tuliskan alasan penolakan atau bagian yang perlu direvisi…'
                  : 'Tambahkan catatan pemeriksaan (opsional)…'
              }
              onChange={(event) => {
                setNote(event.target.value)
                if (error) setError('')
              }}
            />
            {error ? <p className="bh-field__error">{error}</p> : null}
          </div>

          <div className="bh-modal-actions bh-modal-actions--split">
            <Button variant="danger-outline" onClick={handleReject} disabled={busy}>
              Tolak / Minta Revisi
            </Button>
            <Button className="bh-btn--green" onClick={handleVerify} disabled={busy}>
              {busy ? 'Menyimpan…' : 'Teruskan ke Ketum (Terverifikasi)'}
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
