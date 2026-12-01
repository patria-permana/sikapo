import { useState } from 'react'
import type { AnggaranItem } from '../../types'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { rupiah, rentangTanggal } from '../../lib/format'

interface DetailAnggaranModalProps {
  items: AnggaranItem[]
  saldo: number
  canDecide: boolean
  busy: boolean
  onClose: () => void
  onDecide: (ids: number[], aksi: 'setujui' | 'tolak', catatan: string) => void
}

function siapDiputuskan(item: AnggaranItem): boolean {
  return (
    item.status_key === 'menunggu' &&
    (item.siap_diputuskan ||
      item.status_raw === 'terverifikasi' ||
      Boolean(item.verifikasi.oleh))
  )
}

export function DetailAnggaranModal({
  items,
  saldo,
  canDecide,
  busy,
  onClose,
  onDecide,
}: DetailAnggaranModalProps) {
  const [note, setNote] = useState('')

  if (items.length === 0) return null

  const first = items[0]
  const outstanding = items.filter((item) => item.status_key === 'menunggu')
  const waiting = outstanding.filter(siapDiputuskan)
  const pending = outstanding.filter((item) => !siapDiputuskan(item))
  const listed = waiting.length > 0 ? outstanding : items
  const total = listed.reduce((sum, item) => sum + item.nominal, 0)
  const sisa = saldo - total
  const verifier = items.find((item) => item.verifikasi.oleh)?.verifikasi
  const detail = first.kegiatan_detail

  return (
    <Modal
      title={`Detail Pengajuan Anggaran — ${first.kegiatan}`}
      onClose={onClose}
      size="md"
    >
      <p className="detail-eyebrow">Ringkasan Kegiatan</p>

      <div className="detail-meta">
        <span>
          {rentangTanggal(detail.tanggal_mulai, detail.tanggal_selesai)}
          {detail.lokasi ? ` · ${detail.lokasi}` : ''}
        </span>
        <span>
          Divisi Pengaju: <strong>{first.divisi}</strong>
        </span>
        {verifier?.oleh ? (
          <span>
            Diverifikasi oleh: <strong>{verifier.oleh}</strong>
            {verifier.peran ? ` (${verifier.peran})` : ''}
          </span>
        ) : null}
        {verifier?.tanggal ? <span>Tanggal verifikasi: {verifier.tanggal.slice(0, 10)}</span> : null}
      </div>

      <div className="detail-box">
        <div className="detail-box__row">
          <span>Saldo Kas UKM Saat Ini</span>
          <strong>{rupiah(saldo)}</strong>
        </div>
        <div className="detail-box__row">
          <span>
            Total Pengajuan ({listed.length} Pos
            {waiting.length > 0
              ? ' · Siap Diputuskan'
              : pending.length > 0
                ? ' · Menunggu Bendahara'
                : ' · Diputuskan'}
            )
          </span>
          <strong>{rupiah(total)}</strong>
        </div>
        <div className="detail-box__row detail-box__row--total">
          <span>Estimasi Sisa Saldo Setelah Disetujui</span>
          <strong style={sisa < 0 ? { color: 'var(--red-strong)' } : undefined}>{rupiah(sisa)}</strong>
        </div>
      </div>

      <h3 className="detail-section-title">Rincian Pos Anggaran</h3>
      <div className="detail-rows">
        {listed.map((item) => (
          <div key={item.id} className="detail-row">
            <span>
              {item.kode} · {item.pos}
            </span>
            <strong>{rupiah(item.nominal)}</strong>
          </div>
        ))}
        <div className="detail-total">
          <span>Total</span>
          <span>{rupiah(total)}</span>
        </div>
      </div>

      {waiting.length > 0 ? (
        <>
          <label className="modal-label" htmlFor="detail-note">
            Catatan Pimpinan (Opsional)
          </label>
          <textarea
            id="detail-note"
            className="modal-textarea"
            value={note}
            maxLength={255}
            placeholder="Tambahkan arahan atau alasan keputusan…"
            onChange={(event) => setNote(event.target.value)}
          />

          {canDecide ? (
            <div className="modal-actions">
              <Button
                variant="danger-outline"
                loading={busy}
                onClick={() => onDecide(waiting.map((item) => item.id), 'tolak', note)}
              >
                Tolak Pengajuan
              </Button>
              <Button
                variant="success"
                loading={busy}
                icon="check-circle"
                onClick={() => onDecide(waiting.map((item) => item.id), 'setujui', note)}
              >
                Setujui Seluruh Anggaran
              </Button>
            </div>
          ) : (
            <div className="modal-hint">
              <strong>Akses terbatas.</strong>
              <span>Hanya Ketua Umum atau Wakil Ketua yang dapat menyetujui anggaran ini.</span>
            </div>
          )}

          {pending.length > 0 ? (
            <div className="modal-hint">
              <strong>Sebagian masih menunggu Bendahara.</strong>
              <span>
                {pending.length} pos belum diverifikasi Bendahara dan belum dapat diputuskan.
              </span>
            </div>
          ) : null}
        </>
      ) : pending.length > 0 ? (
        <div className="modal-hint">
          <strong>Menunggu verifikasi Bendahara.</strong>
          <span>
            RAB ini belum dapat diputuskan sebelum Bendahara memverifikasi seluruh posnya.
          </span>
        </div>
      ) : (
        <div className="modal-hint">
          <strong>Sudah diputuskan.</strong>
          <span>
            {first.status === 'Disetujui'
              ? 'Seluruh pos pada acara ini sudah disetujui.'
              : 'Pengajuan pada acara ini sudah ditolak.'}
            {first.keputusan.catatan ? ` Catatan: ${first.keputusan.catatan}` : ''}
          </span>
        </div>
      )}

      {(!canDecide && waiting.length > 0) || (waiting.length === 0 && pending.length > 0) ? (
        <div className="modal-actions">
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : null}
    </Modal>
  )
}
