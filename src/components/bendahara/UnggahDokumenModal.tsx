import { useRef, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { fileSize } from '../../lib/format'
import type { ArsipKategori, ArsipStatus } from '../../data/bendahara'

export interface UnggahDokumenPayload {
  judul: string
  kategori: ArsipKategori
  status: ArsipStatus
  file: File
  periode: string
  halaman: number
}

function samplePdf(): File {
  const body = [
    '%PDF-1.4',
    '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj',
    '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj',
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj',
    'trailer<</Root 1 0 R>>',
    '%%EOF',
  ].join('\n')

  return new File([body], 'lpj_contoh_bendahara.pdf', { type: 'application/pdf' })
}

export function UnggahDokumenModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (payload: UnggahDokumenPayload) => Promise<void>
}) {
  const [nama, setNama] = useState('')
  const [kategori, setKategori] = useState<ArsipKategori>('LPJ')
  const [status, setStatus] = useState<ArsipStatus>('draft')
  const [berkas, setBerkas] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'application/pdf']
    if (!allowed.includes(file.type)) {
      setError('Berkas harus JPG, PNG, atau PDF.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran berkas maksimal 5 MB.')
      return
    }
    setError('')
    setBerkas(file)
  }

  const useSample = () => {
    setBerkas(samplePdf())
    setNama((current) => current || 'LPJ Turnamen Futsal')
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSave = async () => {
    if (nama.trim().length < 3) {
      setError('Nama dokumen minimal 3 karakter.')
      return
    }
    if (!berkas) {
      setError('Pilih berkas atau gunakan PDF contoh.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        judul: nama.trim(),
        kategori,
        status,
        file: berkas,
        periode: '2026',
        halaman: 1,
      })
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Dokumen belum dapat disimpan. Coba lagi.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="Unggah dokumen keuangan"
      subtitle="Tambahkan LPJ atau laporan keuangan ke arsip digital."
      onClose={onClose}
      className="bh-modal bh-modal--upload"
      closeVariant="text"
    >
      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-nama-dokumen">
          Nama dokumen
        </label>
        <input
          id="bh-nama-dokumen"
          className="bh-input"
          value={nama}
          placeholder="Contoh: LPJ Turnamen Futsal"
          onChange={(event) => {
            setNama(event.target.value)
            if (error) setError('')
          }}
          disabled={saving}
        />
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-kategori">
          Kategori dokumen
        </label>
        <span className="bh-select-wrap">
          <select
            id="bh-kategori"
            className="bh-select"
            value={kategori}
            onChange={(event) => setKategori(event.target.value as ArsipKategori)}
            disabled={saving}
          >
            <option value="LPJ">LPJ</option>
            <option value="Laporan Keuangan">Laporan Keuangan</option>
          </select>
          <Icon name="chevron-down" size={16} />
        </span>
        <div className="bh-quick-toggles">
          {(['LPJ', 'Laporan Keuangan'] as ArsipKategori[]).map((option) => (
            <button
              key={option}
              type="button"
              className={`bh-quick-toggle${kategori === option ? ' is-active' : ''}`}
              onClick={() => setKategori(option)}
              disabled={saving}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-status">
          Status dokumen
        </label>
        <span className="bh-select-wrap">
          <select
            id="bh-status"
            className="bh-select"
            value={status}
            onChange={(event) => setStatus(event.target.value as ArsipStatus)}
            disabled={saving}
          >
            <option value="draft">Draft</option>
            <option value="final">Final</option>
          </select>
          <Icon name="chevron-down" size={16} />
        </span>
        <div className="bh-quick-toggles">
          {(
            [
              ['draft', 'Draft'],
              ['final', 'Final'],
            ] as [ArsipStatus, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`bh-quick-toggle${status === value ? ' is-active' : ''}`}
              onClick={() => setStatus(value)}
              disabled={saving}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="bh-field">
        <span className="bh-label">Berkas dokumen</span>
        <label className="bh-dropzone">
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
            disabled={saving}
          />
          <Icon name="upload" size={22} className="bh-dropzone__icon" />
          {berkas ? (
            <>
              <strong>{berkas.name}</strong>
              <small>{fileSize(berkas.size)} · klik untuk mengganti</small>
            </>
          ) : (
            <>
              <strong>Pilih JPG, PNG, PDF · maksimal 5 MB</strong>
              <small>Seret berkas ke area ini atau klik untuk memilih.</small>
            </>
          )}
        </label>
        <button
          type="button"
          className="bh-link-button"
          onClick={useSample}
          disabled={saving}
        >
          Gunakan PDF contoh
        </button>
      </div>

      <p className="bh-modal-note">
        Dokumen baru akan muncul di arsip keuangan. Berkas diunggah ke server SIKAPO.
      </p>

      {error ? <p className="bh-field__error">{error}</p> : null}

      <div className="bh-modal-actions">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Batal
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Mengunggah…' : 'Simpan Dokumen'}
        </Button>
      </div>
    </Modal>
  )
}
