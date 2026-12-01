import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'

export function SimulasiDokumenModal({
  onClose,
  note,
}: {
  onClose: () => void
  note?: string
}) {
  return (
    <Modal
      title="Simulasi dokumen"
      subtitle="Alur unduh / ekspor siap ditinjau."
      onClose={onClose}
      size="sm"
      className="bh-modal bh-modal--simulasi"
      closeVariant="text"
    >
      <div className="bh-simulasi">
        <span className="bh-simulasi__icon" aria-hidden="true">
          <Icon name="file-text" size={26} />
        </span>
        <p>
          Prototipe ini menggunakan data contoh lokal. Tidak ada berkas yang diunduh dan
          tidak ada dokumen resmi yang diterbitkan.
        </p>
        <p>
          {note ??
            'Pada implementasi, hasil ekspor mengikuti jenis laporan dan rentang tanggal yang dipilih.'}
        </p>
      </div>

      <Button variant="primary" block onClick={onClose}>
        Mengerti
      </Button>
    </Modal>
  )
}
