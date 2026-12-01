import type { KegiatanItem } from '../../types'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { StatusBadge } from '../StatusBadge'
import { ProgressBar } from '../ProgressBar'
import { useToast } from '../../context/ToastContext'
import { REQUIRED_DOCUMENTS, downloadDocumentCopy, previewFromKegiatanDoc, type PreviewDocument } from '../../lib/documents'
import { persen } from '../../lib/format'

export function RincianBerkasModal({
  event,
  onClose,
  onPreview,
}: {
  event: KegiatanItem
  onClose: () => void
  onPreview: (doc: PreviewDocument) => void
}) {
  const { toast } = useToast()
  const finalCount = REQUIRED_DOCUMENTS.filter(
    (entry) => event.dokumen[entry.key]?.status === 'final',
  ).length
  const percent = Math.round((finalCount / REQUIRED_DOCUMENTS.length) * 100)

  const handleDownload = (doc: PreviewDocument) => {
    downloadDocumentCopy(doc)
    toast(`Salinan ${doc.kode} berhasil diunduh.`, 'success')
  }

  return (
    <Modal title={`Kelengkapan Arsip — ${event.nama}`} onClose={onClose} size="md">
      <p className="rincian-sub">
        {finalCount} dari {REQUIRED_DOCUMENTS.length} dokumen wajib telah berstatus Final.
      </p>

      <div className="rincian-progress">
        <ProgressBar value={percent} tone={finalCount === REQUIRED_DOCUMENTS.length ? 'green' : 'amber'} />
        <span className="muted" style={{ fontSize: 11, fontWeight: 600 }}>
          {persen(percent)}
        </span>
      </div>

      {REQUIRED_DOCUMENTS.map((entry) => {
        const doc = event.dokumen[entry.key]
        if (!doc) {
          return (
            <div className="rincian-card rincian-card--missing" key={entry.key}>
              <div className="rincian-card__head">
                <div>
                  <p className="rincian-card__title">{entry.label}</p>
                  <p className="rincian-card__code">Belum ada berkas terunggah</p>
                </div>
                <StatusBadge tone="neutral">Belum Unggah</StatusBadge>
              </div>
              <p className="rincian-card__missing">
                Unggah dokumen melalui sekretaris untuk melengkapi arsip acara ini.
              </p>
            </div>
          )
        }

        const preview = previewFromKegiatanDoc(doc, entry.key, event)
        return (
          <div className="rincian-card" key={entry.key}>
            <div className="rincian-card__head">
              <div>
                <p className="rincian-card__title">{entry.label}</p>
                <p className="rincian-card__code">
                  {doc.kode} · {doc.halaman} halaman
                </p>
              </div>
              <StatusBadge tone={doc.status === 'final' ? 'success' : 'warning'}>
                {doc.status === 'final' ? 'Final' : 'Draft'}
              </StatusBadge>
            </div>
            <div className="rincian-card__actions">
              <Button variant="outline" onClick={() => onPreview(preview)}>
                Pratinjau
              </Button>
              <Button variant="outline" onClick={() => handleDownload(preview)}>
                Unduh
              </Button>
            </div>
          </div>
        )
      })}

      <div className="rincian-footer">
        <Button variant="primary" block onClick={onClose}>
          Tutup
        </Button>
      </div>
    </Modal>
  )
}
