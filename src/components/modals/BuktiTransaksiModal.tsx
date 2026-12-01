import { useState } from 'react'
import type { KasItem } from '../../types'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { StatusBadge } from '../StatusBadge'
import { useToast } from '../../context/ToastContext'
import { downloadHtml } from '../../lib/csv'
import { fileSize, rupiah, slugify, tanggal, tanggalPanjang } from '../../lib/format'

function receiptLines(item: KasItem): { label: string; amount: number }[] {
  if (item.kode === 'KAS-046') {
    return [
      { label: '4 Bola Futsal', amount: 400_000 },
      { label: '3 Bola Basket', amount: 750_000 },
    ]
  }

  return [{ label: item.keterangan || item.kategori, amount: item.nominal }]
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function BuktiTransaksiModal({ item, onClose }: { item: KasItem; onClose: () => void }) {
  const { toast } = useToast()
  const [zoomed, setZoomed] = useState(false)
  const lines = receiptLines(item)

  const handleDownload = () => {
    const rows = lines
      .map(
        (line) =>
          `<tr><td>${escapeHtml(line.label)}</td><td style="text-align:right;white-space:nowrap">${rupiah(line.amount)}</td></tr>`,
      )
      .join('')

    const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8" /><title>Nota ${escapeHtml(item.kode)}</title>
<style>
  body{font-family:Inter,Arial,sans-serif;background:#eef1f5;padding:48px;color:#111827}
  .paper{max-width:420px;margin:0 auto;background:#fff;padding:40px 36px;box-shadow:0 20px 50px rgba(15,23,42,.15)}
  .brand{font-size:20px;font-weight:800;text-align:center;letter-spacing:.06em}
  .sub{font-size:11px;color:#6b7280;text-align:center;letter-spacing:.08em;margin-top:4px}
  .date{font-size:11px;color:#9ca3af;text-align:center;margin:14px 0}
  table{width:100%;border-collapse:collapse;font-size:12px;margin:12px 0}
  td{padding:5px 0}
  .rule{border-top:1px dashed #cbd5e1;margin:12px 0}
  .total{display:flex;justify-content:space-between;font-size:14px;font-weight:800}
  .lunas{text-align:center;font-size:22px;font-weight:800;letter-spacing:.12em;margin-top:22px}
  .meta{margin-top:28px;border-top:1px solid #e5e7eb;padding-top:16px;font-size:11px;color:#64748b;line-height:1.8}
</style></head><body>
<div class="paper">
  <p class="brand">TOKO OLAHRAGA</p>
  <p class="sub">NOTA PEMBELIAN</p>
  <p class="date">${tanggalPanjang(item.tanggal)}</p>
  <div class="rule"></div>
  <table>${rows}</table>
  <div class="rule"></div>
  <div class="total"><span>TOTAL</span><span>${rupiah(item.nominal)}</span></div>
  <p class="lunas">LUNAS</p>
  <div class="meta">
    Kode transaksi: ${escapeHtml(item.kode)}<br />
    Kategori: ${escapeHtml(item.kategori)}<br />
    Divisi: ${escapeHtml(item.divisi)}<br />
    Dicatat oleh: ${escapeHtml(item.pencatat ?? 'Bendahara UKM')}
  </div>
</div>
</body></html>`

    downloadHtml(`nota-${item.kode}-${slugify(item.kategori)}.html`, html)
    toast(`Nota ${item.kode} berhasil diunduh.`, 'success')
  }

  return (
    <Modal title={`Bukti Transaksi — ${item.kode}`} onClose={onClose} size="md">
      <div className={`receipt-view${zoomed ? ' is-zoomed' : ''}`}>
        <div className="receipt-paper">
          <p className="receipt-paper__brand">TOKO OLAHRAGA</p>
          <p className="receipt-paper__sub">NOTA PEMBELIAN</p>
          <p className="receipt-paper__date">{tanggalPanjang(item.tanggal)}</p>
          <div className="receipt-paper__rule" />
          {lines.map((line, index) => (
            <div className="receipt-line" key={`${line.label}-${index}`}>
              <span>{line.label}</span>
              <strong>{rupiah(line.amount)}</strong>
            </div>
          ))}
          <div className="receipt-paper__rule" />
          <div className="receipt-total">
            <span>TOTAL</span>
            <span>{rupiah(item.nominal)}</span>
          </div>
          <p className="receipt-lunas">LUNAS</p>
        </div>
      </div>

      <div className="receipt-actions">
        <Button variant="outline" size="sm" icon="eye" onClick={() => setZoomed((value) => !value)}>
          {zoomed ? 'Perkecil' : 'Perbesar'}
        </Button>
        <Button variant="outline" size="sm" icon="download" onClick={handleDownload}>
          Unduh Nota
        </Button>
      </div>

      <div className="receipt-details">
        <div className="receipt-detail">
          <span>Tanggal Transaksi</span>
          <strong>{tanggal(item.tanggal)}</strong>
        </div>
        <div className="receipt-detail">
          <span>Nominal</span>
          <div className="receipt-amount">
            <strong>{rupiah(item.nominal)}</strong>
            <StatusBadge tone={item.jenis === 'masuk' ? 'success' : 'danger'}>
              {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
            </StatusBadge>
          </div>
        </div>
        <div className="receipt-detail receipt-detail--wide">
          <span>Pos Anggaran Terkait</span>
          <strong>
            {item.pos_anggaran
              ? `${item.pos_anggaran.kode} — ${item.pos_anggaran.nama}`
              : 'Tidak terkait pos anggaran'}
          </strong>
        </div>
        <div className="receipt-detail">
          <span>Diunggah Oleh</span>
          <strong>{item.pencatat ?? 'Bendahara UKM'}</strong>
        </div>
        <div className="receipt-detail">
          <span>Kode Nota</span>
          <strong>
            {item.bukti?.kode ?? item.kode} · {fileSize(item.bukti?.ukuran_bytes ?? 0)}
          </strong>
        </div>
      </div>

      <Button variant="primary" block onClick={onClose}>
        Tutup
      </Button>
    </Modal>
  )
}
