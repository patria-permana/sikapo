import { useState } from 'react'
import type { KasItem, PeriodOption } from '../../types'
import { api } from '../../lib/api'
import { useApi } from '../../hooks/useApi'
import { Button } from '../Button'
import { FilterChip } from '../FilterChip'
import { SearchInput } from '../SearchInput'
import { InlineLoader, ErrorState } from '../States'
import { BuktiTransaksiModal } from '../modals/BuktiTransaksiModal'
import { useToast } from '../../context/ToastContext'
import { downloadCsv } from '../../lib/csv'
import { rupiah, tanggal } from '../../lib/format'

type JenisFilter = 'semua' | 'masuk' | 'keluar'

export function KasPanel({ range }: { range?: PeriodOption }) {
  const { toast } = useToast()
  const { data, loading, error, refetch } = useApi(() => api.kas(), [])
  const [jenis, setJenis] = useState<JenisFilter>('semua')
  const [search, setSearch] = useState('')
  const [receipt, setReceipt] = useState<KasItem | null>(null)

  if (!data && loading) {
    return <InlineLoader label="Memuat buku kas…" />
  }

  if (!data && error) {
    return <ErrorState message={error} onRetry={refetch} title="Buku kas belum dapat dimuat" />
  }

  if (!data) return null

  const inRange = (item: KasItem) =>
    !range || (item.tanggal >= range.mulai && item.tanggal <= range.selesai)

  const rangeItems = data.items.filter(inRange)
  const counts = {
    semua: rangeItems.length,
    masuk: rangeItems.filter((item) => item.jenis === 'masuk').length,
    keluar: rangeItems.filter((item) => item.jenis === 'keluar').length,
  }
  const summary = rangeItems.reduce(
    (accumulator, item) => {
      if (item.jenis === 'masuk') accumulator.masuk += item.nominal
      else accumulator.keluar += item.nominal
      return accumulator
    },
    { masuk: 0, keluar: 0 },
  )

  const needle = search.trim().toLowerCase()
  const filtered = rangeItems.filter((item) => {
    if (jenis !== 'semua' && item.jenis !== jenis) return false
    if (!needle) return true
    return `${item.kode} ${item.kategori} ${item.divisi} ${item.keterangan} ${item.pencatat ?? ''}`
      .toLowerCase()
      .includes(needle)
  })

  const filteredNet = filtered.reduce(
    (sum, item) => sum + (item.jenis === 'masuk' ? item.nominal : -item.nominal),
    0,
  )

  const handleExport = () => {
    downloadCsv(
      `buku-kas-${range?.mulai ?? 'semua'}-${range?.selesai ?? 'periode'}.csv`,
      ['Kode', 'Tanggal', 'Kategori', 'Jenis', 'Divisi', 'Keterangan', 'Nominal', 'Pencatat', 'Bukti'],
      filtered.map((item) => [
        item.kode,
        item.tanggal,
        item.kategori,
        item.jenis,
        item.divisi,
        item.keterangan,
        item.nominal,
        item.pencatat ?? '',
        item.bukti?.kode ?? '',
      ]),
    )
    toast('Buku kas berhasil diunduh (CSV, kompatibel Excel).', 'success')
  }

  return (
    <>
      <div className="kas-summary">
        <div className="mini-stat mini-stat--in">
          <span>Pemasukan Periode</span>
          <strong>{rupiah(summary.masuk)}</strong>
        </div>
        <div className="mini-stat mini-stat--out">
          <span>Pengeluaran Periode</span>
          <strong>{rupiah(summary.keluar)}</strong>
        </div>
        <div className="mini-stat">
          <span>Arus Kas Bersih</span>
          <strong>{`${summary.masuk - summary.keluar >= 0 ? '+' : '−'}${rupiah(Math.abs(summary.masuk - summary.keluar))}`}</strong>
        </div>
      </div>

      <div className="panel-toolbar">
        <div className="panel-toolbar__chips">
          <FilterChip active={jenis === 'semua'} label="Semua" count={counts.semua} onClick={() => setJenis('semua')} />
          <FilterChip active={jenis === 'masuk'} label="Pemasukan" count={counts.masuk} onClick={() => setJenis('masuk')} />
          <FilterChip active={jenis === 'keluar'} label="Pengeluaran" count={counts.keluar} onClick={() => setJenis('keluar')} />
        </div>
        <div className="panel-toolbar__right">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari kode, kategori, atau keterangan…"
          />
          <Button variant="outline" size="sm" icon="download" onClick={handleExport}>
            Unduh Buku Kas
          </Button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table table--compact kas-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Tanggal</th>
              <th>Kategori</th>
              <th>Divisi</th>
              <th>Keterangan</th>
              <th>Nominal</th>
              <th>Bukti Nota</th>
              <th>Pencatat</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="empty-table">Tidak ada transaksi pada filter ini.</div>
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id}>
                  <td className="cell-code">{item.kode}</td>
                  <td className="muted" style={{ whiteSpace: 'nowrap' }}>
                    {tanggal(item.tanggal)}
                  </td>
                  <td>
                    <div className="cell-title">{item.kategori}</div>
                    <span className={`kas-type ${item.jenis === 'masuk' ? 'kas-type--in' : 'kas-type--out'}`}>
                      {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                    </span>
                  </td>
                  <td className="muted">{item.divisi}</td>
                  <td>
                    <div className="cell-sub" style={{ marginTop: 0, maxWidth: 260 }}>
                      {item.keterangan}
                    </div>
                  </td>
                  <td>
                    <span className={`cell-money ${item.jenis === 'masuk' ? 'cash-in' : 'cash-out'}`}>
                      {item.jenis === 'masuk' ? '+' : '−'}
                      {rupiah(item.nominal)}
                    </span>
                  </td>
                  <td>
                    <Button variant="outline" size="xs" icon="eye" onClick={() => setReceipt(item)}>
                      Lihat Nota
                    </Button>
                  </td>
                  <td className="muted">{item.pencatat ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="panel__foot">
        <div className="foot-block">
          <span>
            Menampilkan {filtered.length} dari {rangeItems.length} transaksi
          </span>
          <span className="foot-note">Bukti nota digital dapat dilihat dan diunduh per transaksi.</span>
        </div>
        <div className="foot-block foot-block--right">
          <span className="foot-total">
            Arus kas terfilter: {`${filteredNet >= 0 ? '+' : '−'}${rupiah(Math.abs(filteredNet))}`}
          </span>
          <span className="foot-note">
            {range ? `Periode ${range.label}` : 'Seluruh periode tercatat'}
          </span>
        </div>
      </div>

      {receipt ? <BuktiTransaksiModal item={receipt} onClose={() => setReceipt(null)} /> : null}
    </>
  )
}
