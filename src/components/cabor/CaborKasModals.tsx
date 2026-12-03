import { useRef, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { apiFileUrl } from '../../lib/api'
import { rupiah, tanggal as formatTanggal } from '../../lib/format'
import type { CaborSetoran } from '../../types'
import { CaborBadge } from './CaborUI'

export interface SetoranDraft {
  tanggal: string
  periode: string
  nominal: number
  keterangan: string
  file: File | null
}

function monthLabel(periode: string): string {
  if (!/^\d{4}-\d{2}$/.test(periode)) return periode
  const [year, month] = periode.split('-')
  const names = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ]
  return `${names[Number(month) - 1] ?? month} ${year}`
}

export function CatatSetoranModal({
  suggestedAmount,
  defaultPeriode,
  onClose,
  onSave,
  busy,
  serverError,
}: {
  suggestedAmount: number
  defaultPeriode: string
  onClose: () => void
  onSave: (draft: SetoranDraft) => void
  busy: boolean
  serverError?: string
}) {
  const today = new Date().toISOString().slice(0, 10)
  const fileRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<SetoranDraft>({
    tanggal: today,
    periode: defaultPeriode,
    nominal: 0,
    keterangan: `Setoran Kas Rutin Cabor (${monthLabel(defaultPeriode)})`,
    file: null,
  })
  const [error, setError] = useState('')

  const submit = () => {
    if (!draft.tanggal) {
      setError('Tanggal setoran wajib diisi.')
      return
    }
    if (draft.nominal <= 0) {
      setError('Nominal setoran harus lebih dari nol.')
      return
    }
    if (draft.keterangan.trim().length < 3) {
      setError('Keterangan minimal 3 karakter.')
      return
    }
    onSave(draft)
  }

  const message = error || serverError || ''

  return (
    <Modal
      title="Catat Setoran Kas Cabor"
      subtitle="Catat setoran kas rutin cabor ke Bendahara Umum beserta bukti transfer atau nota."
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button variant="primary" onClick={submit} loading={busy}>
            Simpan setoran
          </Button>
        </>
      }
    >
      {message ? (
        <div className="cb-alert cb-alert--error" role="alert">
          <Icon name="alert-circle" size={16} />
          <span>{message}</span>
        </div>
      ) : null}

      <div className="cb-form-grid">
        <label className="cb-field">
          <span className="cb-field__label">Tanggal setoran *</span>
          <input
            type="date"
            value={draft.tanggal}
            onChange={(event) => setDraft({ ...draft, tanggal: event.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">Periode *</span>
          <input
            type="month"
            value={draft.periode}
            onChange={(event) => setDraft({ ...draft, periode: event.target.value })}
          />
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Nominal setoran *</span>
          <div className="cb-input-inline">
            <input
              type="number"
              min={1}
              placeholder="Belum dipilih"
              value={draft.nominal || ''}
              onChange={(event) => setDraft({ ...draft, nominal: Number(event.target.value) })}
            />
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setDraft({ ...draft, nominal: suggestedAmount })}
            >
              Gunakan {rupiah(suggestedAmount)}
            </Button>
          </div>
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Keterangan *</span>
          <input
            type="text"
            value={draft.keterangan}
            onChange={(event) => setDraft({ ...draft, keterangan: event.target.value })}
          />
        </label>
        <div className="cb-field cb-field--full">
          <span className="cb-field__label">Bukti transfer / nota</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            hidden
            onChange={(event) => setDraft({ ...draft, file: event.target.files?.[0] ?? null })}
          />
          <button type="button" className="cb-file-picker" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={18} />
            <span>
              {draft.file
                ? draft.file.name
                : 'Pilih berkas JPG, PNG, atau PDF (maksimal 5 MB)'}
            </span>
          </button>
        </div>
      </div>

      <p className="cb-modal-note">
        Setoran akan dicatat pada kas UKM sebagai pemasukan dan diteruskan ke Bendahara Umum untuk
        validasi.
      </p>
    </Modal>
  )
}

export function PratinjauBuktiModal({
  setoran,
  onClose,
}: {
  setoran: CaborSetoran
  onClose: () => void
}) {
  const url = setoran.bukti ? apiFileUrl(setoran.bukti.path) : null
  const isImage = Boolean(url && /\.(jpe?g|png)$/i.test(url))

  return (
    <Modal
      title="Pratinjau Bukti Setoran"
      onClose={onClose}
      size="md"
      className="cb-modal"
      closeVariant="text"
      footer={
        <Button variant="outline" onClick={onClose}>
          Kembali
        </Button>
      }
    >
      <div className="cb-proof">
        <div className="cb-proof__head">
          <p className="cb-proof__eyebrow">BUKTI SETORAN KAS CABOR</p>
          <div className="cb-proof__row">
            <span className="cb-proof__code">{setoran.kode}</span>
            <strong className="cb-proof__amount">{rupiah(setoran.jumlah)}</strong>
          </div>
        </div>

        <div className="cb-proof__preview">
          {url && setoran.bukti?.file_available ? (
            isImage ? (
              <img src={url} alt={`Bukti setoran ${setoran.kode}`} />
            ) : (
              <div className="cb-proof__file">
                <Icon name="file-text" size={36} />
                <span>{setoran.bukti.judul}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
                >
                  Buka berkas
                </Button>
              </div>
            )
          ) : (
            <div className="cb-proof__file">
              <Icon name="file-text" size={36} />
              <span>Sampul representatif — berkas bukti belum tersedia.</span>
            </div>
          )}
        </div>

        <dl className="cb-proof__meta">
          <div>
            <dt>Tanggal</dt>
            <dd>{formatTanggal(setoran.tanggal)}</dd>
          </div>
          <div>
            <dt>Periode</dt>
            <dd>{monthLabel(setoran.periode)}</dd>
          </div>
          <div>
            <dt>Nama berkas</dt>
            <dd>{setoran.bukti?.judul ?? 'Belum ada berkas'}</dd>
          </div>
          <div>
            <dt>Status catatan</dt>
            <dd>
              <CaborBadge tone={setoran.status === 'tervalidasi' ? 'green' : 'amber'}>
                {setoran.status === 'tervalidasi'
                  ? 'Tervalidasi'
                  : setoran.status === 'ditolak'
                    ? 'Ditolak'
                    : 'Menunggu validasi'}
              </CaborBadge>
            </dd>
          </div>
        </dl>
      </div>
    </Modal>
  )
}
