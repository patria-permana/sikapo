import { Modal } from '../Modal'
import { Button } from '../Button'
import { BendaharaStatus } from './BendaharaStatus'
import { tanggal } from '../../lib/format'
import type { ArsipItem } from '../../data/bendahara'

export function PratinjauDokumenBendaharaModal({
  doc,
  onClose,
  onSimulate,
}: {
  doc: ArsipItem
  onClose: () => void
  onSimulate: () => void
}) {
  return (
    <Modal
      title="Pratinjau dokumen arsip"
      subtitle={`${doc.kode} · ${doc.judul}`}
      onClose={onClose}
      className="bh-modal bh-modal--preview"
      closeVariant="text"
    >
      <div className="bh-doc-top">
        <div className="bh-doc-badges">
          <BendaharaStatus tone="neutral">{doc.kategori}</BendaharaStatus>
          <BendaharaStatus tone={doc.status === 'final' ? 'green' : 'amber'}>
            {doc.status === 'final' ? 'Final' : 'Draft'}
          </BendaharaStatus>
        </div>
        <span className="bh-doc-top__meta">{doc.path} · {doc.ukuran}</span>
      </div>

      <div className="bh-doc-frame">
        <article className="bh-doc-page">
          <p className="bh-doc-page__org">UKM Persatuan Olahraga</p>
          <p className="bh-doc-page__kind">LAPORAN PERTANGGUNGJAWABAN</p>
          <h3>{doc.judul}</h3>
          <span className="bh-doc-page__mock">
            {doc.fileUrl ? 'PRATINJAU METADATA · BERKAS ASLI TERSEDIA' : 'MOCKUP PRATINJAU · BUKAN DOKUMEN ASLI'}
          </span>

          <div className="bh-doc-page__meta">
            <div>
              <span>Kode Arsip</span>
              <strong>{doc.kode}</strong>
            </div>
            <div>
              <span>Kegiatan</span>
              <strong>{doc.kegiatan ?? 'Arsip umum'}</strong>
            </div>
            <div>
              <span>Diunggah</span>
              <strong>{tanggal(doc.tanggal)}</strong>
            </div>
            <div>
              <span>Halaman</span>
              <strong>{doc.halaman} halaman</strong>
            </div>
            <div>
              <span>Ukuran</span>
              <strong>{doc.ukuran}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{doc.status === 'final' ? 'Final' : 'Draft'}</strong>
            </div>
          </div>

          <p className="bh-doc-page__note">
            {doc.fileUrl
              ? 'Pratinjau metadata. Berkas asli tersimpan pada arsip digital SIKAPO.'
              : 'Berkas asli untuk arsip lama ini belum tersedia di server.'}
          </p>
        </article>
      </div>

      <div className="bh-preview-foot">
        <span>{doc.fileUrl ? 'Berkas tersimpan' : 'PDF · simulasi'} · halaman 1 dari {doc.halaman}</span>
        <div className="bh-preview-foot__actions">
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {doc.fileUrl ? (
            <Button
              variant="primary"
              icon="download"
              onClick={() => window.open(doc.fileUrl ?? '', '_blank', 'noopener,noreferrer')}
            >
              Buka Berkas
            </Button>
          ) : (
            <Button variant="primary" icon="download" onClick={onSimulate}>
              Unduh (simulasi)
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}
