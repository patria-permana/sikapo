import { useMemo, useState } from 'react'
import { BendaharaPageHeader } from '../../components/bendahara/BendaharaPageHeader'
import { BendaharaStatCard, Money } from '../../components/bendahara/BendaharaStatCard'
import { BendaharaStatus, rabStatusMeta } from '../../components/bendahara/BendaharaStatus'
import { KonfirmasiVerifikasiModal } from '../../components/bendahara/KonfirmasiVerifikasiModal'
import {
  CatatTransaksiModal,
  type TransaksiDraft,
} from '../../components/bendahara/CatatTransaksiModal'
import { SimulasiDokumenModal } from '../../components/bendahara/SimulasiDokumenModal'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { toCaborItem, toPosOptions, toRabItem } from '../../lib/bendahara'
import { useToast } from '../../context/ToastContext'
import { angka, rupiah, tanggal } from '../../lib/format'
import type { RabItem } from '../../data/bendahara'

const CHART_MAX = 6_000_000

export function BendaharaOverviewPage() {
  const { toast } = useToast()
  const query = useApi(() => api.bendaharaOverview(), [])
  const [selected, setSelected] = useState<RabItem | null>(null)
  const [intent, setIntent] = useState<'verify' | 'reject'>('verify')
  const [transaksiOpen, setTransaksiOpen] = useState(false)
  const [simulasiOpen, setSimulasiOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)

  const rabItems = useMemo(
    () => query.data?.queue.map((item) => toRabItem(item, true)) ?? [],
    [query.data],
  )
  const caborItems = useMemo(
    () => query.data?.cabor.rows.map(toCaborItem) ?? [],
    [query.data],
  )
  const chartMonths = useMemo(
    () =>
      query.data?.chart.map((month) => ({
        label: month.label,
        masuk: month.pemasukan,
        keluar: month.pengeluaran,
      })) ?? [],
    [query.data],
  )
  const posOptions = useMemo(
    () => toPosOptions(query.data?.pos_options ?? []),
    [query.data],
  )

  const perluCount = query.data?.perlu_verifikasi ?? 0
  const tunggakan = query.data?.tunggakan.total ?? 0
  const tunggakanCount = query.data?.tunggakan.jumlah ?? 0
  const saldo = query.data?.saldo ?? 0
  const pemasukan = query.data?.pemasukan ?? 0
  const pengeluaran = query.data?.pengeluaran ?? 0

  const openVerifikasi = (item: RabItem, nextIntent: 'verify' | 'reject' = 'verify') => {
    setSelected(item)
    setIntent(nextIntent)
  }

  const handleVerify = async (note: string) => {
    if (!selected) return
    setBusy(true)
    try {
      await api.verifikasiRab(selected.id, 'verifikasi', note)
      toast(`${selected.kode} diteruskan ke Ketua Umum.`, 'success')
      setSelected(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Verifikasi belum dapat disimpan.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleReject = async (note: string) => {
    if (!selected) return
    setBusy(true)
    try {
      await api.verifikasiRab(selected.id, 'tolak', note)
      toast(`${selected.kode} dikembalikan untuk revisi.`, 'info')
      setSelected(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Penolakan belum dapat disimpan.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleSaveTransaksi = async (draft: TransaksiDraft) => {
    setSaving(true)
    try {
      await api.createKas(
        {
          jenis: draft.jenis,
          tanggal: draft.tanggal,
          keterangan: draft.keterangan,
          nominal: draft.nominal,
          id_pengajuan: draft.pos_id ?? null,
          catatan: draft.catatan,
        },
        draft.file,
      )
      setTransaksiOpen(false)
      toast('Transaksi baru tersimpan pada buku kas.', 'success')
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Transaksi belum dapat disimpan.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  if (!query.data && query.loading) {
    return (
      <div className="bh-page">
        <PageLoader label="Memuat dashboard Bendahara…" />
      </div>
    )
  }

  if (!query.data && query.error) {
    return (
      <div className="bh-page">
        <BendaharaPageHeader
          title="Dashboard"
          subtitle="Ringkasan operasional kas UKM, antrean verifikasi RAB, dan setoran rutin cabang olahraga."
        />
        <ErrorState message={query.error} onRetry={query.refetch} />
      </div>
    )
  }

  return (
    <div className="bh-page">
      <BendaharaPageHeader
        title="Dashboard"
        subtitle="Ringkasan operasional kas UKM, antrean verifikasi RAB, dan setoran rutin cabang olahraga."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setTransaksiOpen(true)}>
              Catat Transaksi
            </Button>
            <Button variant="outline" icon="download" onClick={() => setSimulasiOpen(true)}>
              Unduh Laporan
            </Button>
          </>
        }
      />

      <div className="bh-stat-grid">
        <BendaharaStatCard
          label="Total Kas UKM"
          value={<Money value={saldo} />}
          note="Saldo aktif · 100% berbukti nota"
          accent="brand"
        />
        <BendaharaStatCard
          label="Arus Kas Berjalan"
          value={<Money value={pemasukan - pengeluaran} prefix="+Rp" />}
          note={`Surplus bulan ${query.data?.periode.label ?? 'November 2026'}`}
          accent="brand"
        />
        <BendaharaStatCard
          label="Perlu Verifikasi"
          value={perluCount}
          note="Pengajuan RAB baru dari divisi"
          accent="amber"
        />
        <BendaharaStatCard
          label="Tunggakan Kas Cabor"
          value={`${tunggakanCount} Cabor`}
          note={`Total ${rupiah(tunggakan)} belum setor`}
          accent="amber"
        />
      </div>

      <section className="bh-panel bh-panel--queue">
        <div className="bh-queue__head">
          <div>
            <h2 className="bh-queue__title">Antrean Verifikasi Anggaran (RAB)</h2>
            <p className="bh-queue__sub">
              Pemeriksaan Bendahara sebelum persetujuan akhir Ketua Umum.
            </p>
          </div>
          <span className={`bh-queue__badge${perluCount === 0 ? ' bh-queue__badge--done' : ''}`}>
            {perluCount > 0 ? `${perluCount} perlu verifikasi` : 'Semua terverifikasi'}
          </span>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table bh-table--queue">
            <colgroup>
              <col style={{ width: '25%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '14%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Pengajuan &amp; Acara</th>
                <th>Divisi Pengaju</th>
                <th>Pos Anggaran</th>
                <th>Nominal</th>
                <th>Status</th>
                <th>Aksi Cepat</th>
              </tr>
            </thead>
            <tbody>
              {rabItems.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="bh-empty">Tidak ada antrean verifikasi RAB saat ini.</div>
                  </td>
                </tr>
              ) : (
                rabItems.map((item) => {
                  const meta = rabStatusMeta(item.status)
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="bh-cell-title">{item.kegiatan}</div>
                        <div className="bh-cell-sub">{tanggal(item.tanggal)}</div>
                      </td>
                      <td>{item.divisi}</td>
                      <td>{item.pos}</td>
                      <td className="bh-cell-strong">{rupiah(item.nominal)}</td>
                      <td>
                        <BendaharaStatus tone={meta.tone}>{meta.label}</BendaharaStatus>
                      </td>
                      <td className="bh-queue__action">
                        {item.status === 'perlu' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            block
                            onClick={() => openVerifikasi(item)}
                          >
                            Periksa &amp; Verifikasi
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            block
                            onClick={() => openVerifikasi(item)}
                          >
                            Lihat Detail
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="bh-overview-grid">
        <section className="bh-panel bh-panel--chart">
          <div className="bh-chart__head">
            <div>
              <h2 className="bh-panel__title">Grafik Arus Kas &amp; Realisasi Anggaran</h2>
              <p className="bh-panel__sub">Pemasukan vs pengeluaran enam bulan terakhir</p>
            </div>
            <div className="bh-legend">
              <span className="bh-legend__item">
                <i className="bh-legend__swatch" /> Pemasukan
              </span>
              <span className="bh-legend__item">
                <i className="bh-legend__swatch bh-legend__swatch--out" /> Pengeluaran
              </span>
            </div>
          </div>

          <div className="bh-chart__body">
            <div className="bh-chart__y" aria-hidden="true">
              {['6 jt', '4,5 jt', '3 jt', '1,5 jt', '0'].map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
            <div
              className="bh-chart__plot"
              role="img"
              aria-label="Grafik pemasukan dan pengeluaran kas enam bulan terakhir"
            >
              <div className="bh-chart__grid" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((line) => (
                  <span key={line} />
                ))}
              </div>
              <div className="bh-chart__groups">
                {chartMonths.map((month) => (
                  <div className="bh-chart__group" key={month.label}>
                    <span
                      className="bh-chart__bar"
                      title={`Pemasukan ${month.label}: ${rupiah(month.masuk)}`}
                      style={{ height: `${Math.min(100, (month.masuk / CHART_MAX) * 100)}%` }}
                    />
                    <span
                      className="bh-chart__bar bh-chart__bar--out"
                      title={`Pengeluaran ${month.label}: ${rupiah(month.keluar)}`}
                      style={{ height: `${Math.min(100, (month.keluar / CHART_MAX) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bh-chart__x" aria-hidden="true">
            {chartMonths.map((month) => (
              <span key={month.label}>{month.label}</span>
            ))}
          </div>

          <div className="bh-chart__foot">
            <span>
              <i className="bh-legend__swatch" /> Total masuk{' '}
              <strong>{rupiah(query.data?.chart_totals.pemasukan ?? 0)}</strong>
            </span>
            <span>
              <i className="bh-legend__swatch bh-legend__swatch--out" /> Total keluar{' '}
              <strong>{rupiah(query.data?.chart_totals.pengeluaran ?? 0)}</strong>
            </span>
          </div>
        </section>

        <section className="bh-panel bh-panel--cabor">
          <div className="bh-cabor__head">
            <h2 className="bh-panel__title">Status Kas Rutin Cabang Olahraga</h2>
            <p className="bh-panel__sub">
              Setoran bulan {query.data?.periode.label ?? 'November 2026'}
            </p>
          </div>
          <div className="bh-table-wrap">
            <table className="bh-table bh-cabor__table">
              <colgroup>
                <col style={{ width: '26%' }} />
                <col style={{ width: '48%' }} />
                <col style={{ width: '26%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Cabor / Koordinator</th>
                  <th>Terkumpul</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {caborItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="bh-cabor__name">Cabor {item.cabor}</div>
                      <div className="bh-cell-sub">{item.koordinator}</div>
                    </td>
                    <td className="bh-cabor__amount">{rupiah(item.terkumpul)}</td>
                    <td>
                      <BendaharaStatus tone={item.status === 'lunas' ? 'green' : 'amber'}>
                        {item.status === 'lunas'
                          ? 'Lunas'
                          : `Kurang Rp ${angka(item.kurang / 1000)}rb`}
                      </BendaharaStatus>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bh-cabor__foot">
            <span>Total tunggakan kas cabor</span>
            <strong>{rupiah(tunggakan)}</strong>
          </div>
        </section>
      </div>

      {selected ? (
        <KonfirmasiVerifikasiModal
          item={selected}
          saldo={saldo}
          intent={intent}
          readOnly={selected.status !== 'perlu'}
          busy={busy}
          onClose={() => {
            if (!busy) setSelected(null)
          }}
          onVerify={handleVerify}
          onReject={handleReject}
        />
      ) : null}

      {transaksiOpen ? (
        <CatatTransaksiModal
          onClose={() => {
            if (!saving) setTransaksiOpen(false)
          }}
          onSave={handleSaveTransaksi}
          posOptions={posOptions}
          busy={saving}
        />
      ) : null}

      {simulasiOpen ? <SimulasiDokumenModal onClose={() => setSimulasiOpen(false)} /> : null}
    </div>
  )
}
