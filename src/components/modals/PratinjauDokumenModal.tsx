import { useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { StatusBadge } from '../StatusBadge'
import { Icon } from '../Icon'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { fileSize, tanggal } from '../../lib/format'
import {
  documentKind,
  downloadDocumentCopy,
  type PreviewDocument,
} from '../../lib/documents'

function jenisTone(jenis: string): 'purple' | 'info' | 'neutral' {
  if (jenis === 'lpj') return 'purple'
  if (jenis === 'notulen') return 'info'
  return 'neutral'
}

export function PratinjauDokumenModal({
  doc,
  onClose,
}: {
  doc: PreviewDocument
  onClose: () => void
}) {
  const { toast } = useToast()
  const [page, setPage] = useState(1)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const totalPages = Math.max(1, doc.halaman || 1)
  const statusLabel = doc.status === 'final' ? 'Final' : 'Draft'

  const handleDownload = () => {
    downloadDocumentCopy(doc)
    toast(`Salinan ${doc.kode} berhasil diunduh.`, 'success')
  }

  const handleSendNote = async () => {
    const trimmed = note.trim()
    if (trimmed.length < 3) {
      toast('Catatan minimal 3 karakter.', 'error')
      return
    }

    setBusy(true)
    try {
      await api.saveCatatan(doc.id, trimmed)
      toast('Catatan pimpinan berhasil disimpan.', 'success')
      setNote('')
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Catatan gagal dikirim.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={doc.judul} onClose={onClose} size="md">
      <div className="preview-badges">
        <StatusBadge tone={jenisTone(doc.jenis)}>{doc.jenis_label}</StatusBadge>
        <StatusBadge tone={doc.status === 'final' ? 'success' : 'warning'}>{statusLabel}</StatusBadge>
        <span className="preview-code">{doc.kode}</span>
      </div>

      <p className="preview-path">
        {doc.path} · {fileSize(doc.ukuran_bytes)}
      </p>
      <p className="preview-context">
        {doc.kegiatan ?? doc.konteks ?? 'Arsip umum'}
      </p>
      <p className="preview-uploader">
        {doc.pengunggah ?? 'Pengurus UKM'}
        {doc.pengunggah_peran ? ` (${doc.pengunggah_peran})` : ''} · {tanggal(doc.tgl_unggah)}
      </p>

      <div className="preview-frame">
        <div className="preview-page">
          <p className="preview-page__org">UKM Persatuan Olahraga</p>
          <div className="preview-page__rule" />
          <p className="preview-page__kind">{documentKind(doc.jenis)}</p>
          <p className="preview-page__title">{doc.judul}</p>
          <p
            className="preview-page__status"
            style={doc.status === 'final' ? { color: 'var(--green-dark)' } : undefined}
          >
            {statusLabel}
          </p>
          <p className="preview-page__sample">
            Pratinjau sampel · halaman {page}
            <br />
            Data arsip SIKAPO
          </p>
        </div>
      </div>

      <div className="preview-toolbar">
        <span>
          Halaman {page} dari {totalPages}
        </span>
        <div className="preview-pager">
          <button
            type="button"
            aria-label="Halaman sebelumnya"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <Icon name="minus" size={14} />
          </button>
          <button
            type="button"
            aria-label="Halaman berikutnya"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            <Icon name="plus" size={14} />
          </button>
        </div>
      </div>

      <div className="preview-note">
        <label className="modal-label" htmlFor="preview-note">
          Catatan Pimpinan (Opsional)
        </label>
        <div className="preview-note__row">
          <textarea
            id="preview-note"
            className="modal-textarea"
            value={note}
            maxLength={1000}
            placeholder="Tulis catatan untuk pengunggah dokumen…"
            onChange={(event) => setNote(event.target.value)}
          />
          <Button variant="outline" loading={busy} onClick={handleSendNote}>
            Kirim Catatan
          </Button>
        </div>
      </div>

      <div className="preview-footer">
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
        <Button variant="primary" icon="download" onClick={handleDownload}>
          Unduh Dokumen
        </Button>
      </div>
    </Modal>
  )
}
