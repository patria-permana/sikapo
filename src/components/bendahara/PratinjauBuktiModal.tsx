import { Modal } from '../Modal'
import { Button } from '../Button'
import { rupiah, tanggal } from '../../lib/format'
import type { KasItem } from '../../data/bendahara'

export function PratinjauBuktiModal({
  item,
  onClose,
  onSimulate,
}: {
  item: KasItem
  onClose: () => void
  onSimulate: () => void
}) {
  return (
    <Modal
      title="Pratinjau bukti transaksi"
      subtitle="Lihat dokumen sumber sebelum mengubah catatan."
      onClose={onClose}
      className="bh-modal bh-modal--bukti"
      closeVariant="text"
    >
      <div className="bh-receipt-wrap">
        <div className="bh-receipt">
          <p className="bh-receipt__brand">SIKAPO</p>
          <p className="bh-receipt__kind">BUKTI TRANSAKSI KAS</p>
          <p className="bh-receipt__code">{item.kode}</p>
          <p className="bh-receipt__date">{tanggal(item.tanggal)}</p>
          <div className="bh-receipt__rule" />
          <p className="bh-receipt__desc">{item.keterangan}</p>
          <p className="bh-receipt__amount">{rupiah(item.nominal)}</p>
          <p className="bh-receipt__file">{item.bukti}</p>
          <p className="bh-receipt__note">Telah dicatat pada buku kas organisasi.</p>
        </div>
      </div>

      <p className="bh-modal-note">
        {item.buktiUrl
          ? 'Berkas bukti tersimpan pada arsip digital SIKAPO.'
          : 'Bukti transaksi ini belum memiliki berkas terunggah.'}
      </p>

      <div className="bh-preview-foot">
        <span>Bukti transaksi · {item.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}</span>
        {item.buktiUrl ? (
          <Button
            variant="primary"
            icon="download"
            onClick={() => window.open(item.buktiUrl ?? '', '_blank', 'noopener,noreferrer')}
          >
            Buka Berkas
          </Button>
        ) : (
          <Button variant="primary" icon="download" onClick={onSimulate}>
            Unduh (simulasi)
          </Button>
        )}
      </div>
    </Modal>
  )
}
