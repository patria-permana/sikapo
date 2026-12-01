import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { Tabs } from '../components/Tabs'
import { FilterChip } from '../components/FilterChip'
import { SelectField } from '../components/SelectField'
import { SearchInput } from '../components/SearchInput'
import { Button } from '../components/Button'
import { StatusBadge } from '../components/StatusBadge'
import { PageLoader, ErrorState } from '../components/States'
import { KasPanel } from '../components/keuangan/KasPanel'
import { CaborPanel } from '../components/keuangan/CaborPanel'
import { DetailAnggaranModal } from '../components/modals/DetailAnggaranModal'
import { ReasonModal } from '../components/modals/ReasonModal'
import { downloadCsv } from '../lib/csv'
import { persen, rupiah, tanggal } from '../lib/format'
import type { AnggaranItem } from '../types'

type StatusFilter = 'semua' | 'menunggu' | 'disetujui' | 'ditolak'
type TabId = 'persetujuan' | 'kas' | 'cabor'

const EMPTY_ITEMS: AnggaranItem[] = []

function siapDiputuskan(item: AnggaranItem): boolean {
  return (
    item.status_key === 'menunggu' &&
    (item.siap_diputuskan ||
      item.status_raw === 'terverifikasi' ||
      Boolean(item.verifikasi.oleh))
  )
}

function menungguBendahara(item: AnggaranItem): boolean {
  return item.status_key === 'menunggu' && !siapDiputuskan(item)
}

function parseStatus(value: string | null): StatusFilter {
  if (value === 'semua' || value === 'disetujui' || value === 'ditolak' || value === 'menunggu') {
    return value
  }
  return 'menunggu'
}

export function KeuanganPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawTab = searchParams.get('tab')
  const activeTab: TabId = rawTab === 'kas' || rawTab === 'cabor' ? rawTab : 'persetujuan'

  const [periodId, setPeriodId] = useState('full')
  const periodQuery = useApi(() => api.periode(), [])
  const selectedPeriod = periodQuery.data?.options.find((option) => option.id === periodId)
  const range = selectedPeriod

  const dash = useApi(
    () => api.dashboard(range?.mulai, range?.selesai),
    [range?.mulai, range?.selesai],
  )
  const anggaran = useApi(() => api.anggaran(), [])

  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
    parseStatus(searchParams.get('status')),
  )
  const [kegiatanFilter, setKegiatanFilter] = useState('semua')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [detailItems, setDetailItems] = useState<AnggaranItem[] | null>(null)
  const [rejectItem, setRejectItem] = useState<AnggaranItem | null>(null)

  const canDecide = user?.peran === 'ketua' || user?.peran === 'wakil_ketua'

  const allItems = anggaran.data?.items ?? EMPTY_ITEMS
  const rangeStart = range?.mulai
  const rangeEnd = range?.selesai

  const rangedItems = useMemo(
    () =>
      allItems.filter(
        (item) => !rangeStart || !rangeEnd || (item.tanggal >= rangeStart && item.tanggal <= rangeEnd),
      ),
    [allItems, rangeStart, rangeEnd],
  )

  const summary = useMemo(() => {
    const counts = { semua: rangedItems.length, menunggu: 0, disetujui: 0, ditolak: 0 }
    let siap = 0
    let totalSiap = 0
    let menungguVerifikasi = 0

    for (const item of rangedItems) {
      counts[item.status_key] += 1

      if (siapDiputuskan(item)) {
        siap += 1
        totalSiap += item.nominal
      } else if (menungguBendahara(item)) {
        menungguVerifikasi += 1
      }
    }

    return { counts, siap, totalSiap, menungguVerifikasi }
  }, [rangedItems])

  const kegiatanOptions = useMemo(() => {
    const map = new Map<number, { nama: string; divisi: string }>()
    for (const item of rangedItems) {
      if (!map.has(item.id_kegiatan)) {
        map.set(item.id_kegiatan, { nama: item.kegiatan, divisi: item.divisi })
      }
    }

    return [
      { value: 'semua', label: 'Semua Kegiatan' },
      ...Array.from(map.entries())
        .sort((a, b) => a[1].nama.localeCompare(b[1].nama, 'id'))
        .map(([id, value]) => ({ value: String(id), label: `${value.nama} · ${value.divisi}` })),
    ]
  }, [rangedItems])

  const needle = search.trim().toLowerCase()
  const filteredItems = useMemo(
    () =>
      rangedItems.filter((item) => {
        if (statusFilter === 'menunggu' && !siapDiputuskan(item)) return false
        if (statusFilter !== 'semua' && statusFilter !== 'menunggu' && item.status_key !== statusFilter) {
          return false
        }
        if (kegiatanFilter !== 'semua' && String(item.id_kegiatan) !== kegiatanFilter) return false
        if (
          needle &&
          !`${item.kode} ${item.kegiatan} ${item.divisi} ${item.pos}`.toLowerCase().includes(needle)
        ) {
          return false
        }
        return true
      }),
    [rangedItems, statusFilter, kegiatanFilter, needle],
  )

  const periodOptions =
    periodQuery.data?.options.map((option) => ({
      value: option.id,
      label:
        option.id === 'full'
          ? `Periode Kepengurusan · ${option.label}`
          : `${option.keterangan} · ${option.label}`,
    })) ?? [{ value: 'full', label: 'Periode Kepengurusan' }]

  const handleTabChange = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', id)
    setSearchParams(next, { replace: true })
  }

  const handleDecide = async (ids: number[], aksi: 'setujui' | 'tolak', catatan: string) => {
    if (!canDecide) {
      toast('Hanya Ketua Umum atau Wakil Ketua yang dapat memutuskan anggaran.', 'error')
      return
    }

    setBusy(true)
    try {
      const result = await api.decideAnggaran(ids, aksi, catatan.trim())
      toast(
        `${result.updated} pengajuan ${aksi === 'setujui' ? 'disetujui' : 'ditolak'}.`,
        'success',
      )
      setDetailItems(null)
      setRejectItem(null)
      anggaran.refetch()
      dash.refetch()
    } catch (caught) {
      toast(caught instanceof Error ? caught.message : 'Keputusan gagal disimpan.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleExport = () => {
    downloadCsv(
      `laporan-anggaran-${range?.mulai ?? 'semua'}-${range?.selesai ?? 'periode'}.csv`,
      [
        'Kode',
        'Kegiatan',
        'Divisi',
        'Pos Anggaran',
        'Nominal Rencana',
        'Status',
        'Verifikator',
        'Tanggal Pengajuan',
      ],
      filteredItems.map((item) => [
        item.kode,
        item.kegiatan,
        item.divisi,
        item.pos,
        item.nominal,
        item.status,
        item.verifikasi.oleh ?? '',
        item.tanggal,
      ]),
    )
    toast('Laporan anggaran berhasil diunduh (CSV, kompatibel Excel).', 'success')
  }

  if ((!anggaran.data && anggaran.loading) || (!dash.data && dash.loading)) {
    return <PageLoader label="Memuat data keuangan…" />
  }

  if (!anggaran.data && anggaran.error) {
    return (
      <>
        <PageHeader eyebrow="Keuangan Organisasi" title="Keuangan & Persetujuan Anggaran" />
        <ErrorState message={anggaran.error} onRetry={anggaran.refetch} />
      </>
    )
  }

  const saldo = dash.data?.kas.saldo ?? 0
  const pemasukan = dash.data?.kas.pemasukan ?? 0
  const pengeluaran = dash.data?.kas.pengeluaran ?? 0
  const arus = dash.data?.arus_kas ?? 0
  const disetujui = dash.data?.disetujui ?? { nominal: 0, kegiatan: 0 }
  const menunggu = dash.data?.menunggu ?? { jumlah: 0, nominal: 0 }
  const arusPositif = arus >= 0

  return (
    <>
      <PageHeader
        title="Keuangan & Persetujuan Anggaran"
        subtitle="Pemantauan arus kas organisasi, audit bukti transaksi, dan persetujuan RAB kegiatan."
        toolbar={
          <>
            <SelectField
              label="Periode laporan"
              value={periodId}
              options={periodOptions}
              onChange={setPeriodId}
              className="select-field--wide"
            />
            <Button variant="primary" icon="download" onClick={handleExport}>
              Unduh Laporan (PDF / Excel)
            </Button>
          </>
        }
      />

      <div className="section-heading">
        <h2>Ringkasan keuangan</h2>
        <p>{range ? `Periode ${range.label}` : 'Periode kepengurusan aktif'}</p>
      </div>

      <div className="stat-grid finance-summary">
        <StatCard
          label="Saldo Kas Bersih"
          value={dash.data ? rupiah(saldo) : '—'}
          note={
            dash.data
              ? `Termasuk saldo awal ${rupiah(dash.data.kas.saldo_awal)}`
              : 'Ringkasan belum tersedia'
          }
        />
        <StatCard
          label="Total Pemasukan"
          value={dash.data ? rupiah(pemasukan) : '—'}
          note={
            dash.data ? (
              <>
                <span className={`trend-chip${arusPositif ? '' : ' trend-chip--danger'}`}>
                  {arusPositif ? '+' : '−'}
                  {rupiah(Math.abs(arus))}
                </span>
                arus kas bersih
              </>
            ) : (
              'Ringkasan belum tersedia'
            )
          }
        />
        <StatCard
          label="Total Pengeluaran"
          value={dash.data ? rupiah(pengeluaran) : '—'}
          note={dash.data ? 'Realisasi pengeluaran periode ini' : 'Ringkasan belum tersedia'}
        />
        <StatCard
          label="Anggaran Disetujui"
          value={dash.data ? rupiah(disetujui.nominal) : '—'}
          note={
            dash.data ? (
              <>
                <span>{disetujui.kegiatan} kegiatan disetujui</span>
                <span className="trend-chip trend-chip--danger">{rupiah(menunggu.nominal)} menunggu</span>
              </>
            ) : (
              'Ringkasan belum tersedia'
            )
          }
        />
      </div>

      <section className="panel finance-panel">
        <Tabs
          items={[
            {
              id: 'persetujuan',
              label: 'Persetujuan Anggaran',
              count: summary.siap,
              tone: 'danger',
            },
            { id: 'kas', label: 'Buku Kas & Audit Nota' },
            { id: 'cabor', label: 'Rekap Kas Cabor' },
          ]}
          active={activeTab}
          onChange={handleTabChange}
          ariaLabel="Bagian keuangan"
        />

        {activeTab === 'persetujuan' ? (
          <>
            <div className="panel-toolbar">
              <div className="panel-toolbar__chips">
                {(
                  [
                    ['menunggu', 'Menunggu Persetujuan'],
                    ['disetujui', 'Disetujui'],
                    ['ditolak', 'Ditolak'],
                    ['semua', 'Semua'],
                  ] as const
                ).map(([value, label]) => (
                  <FilterChip
                    key={value}
                    active={statusFilter === value}
                    label={label}
                    count={value === 'menunggu' ? summary.siap : summary.counts[value]}
                    onClick={() => setStatusFilter(value)}
                  />
                ))}
              </div>
              <div className="panel-toolbar__right">
                <SelectField
                  label="Filter kegiatan"
                  value={kegiatanFilter}
                  options={kegiatanOptions}
                  onChange={setKegiatanFilter}
                />
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Cari pos anggaran atau nama kegiatan…"
                />
              </div>
            </div>

            <div className="table-wrap">
              <table className="table table--compact approval-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Kegiatan / Divisi</th>
                    <th>Pos Anggaran</th>
                    <th>Nominal Rencana</th>
                    <th>Verifikasi Bendahara</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-table">
                          Tidak ada pengajuan yang cocok dengan filter aktif.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => {
                      const ready = siapDiputuskan(item)
                      const waiting = menungguBendahara(item)

                      return (
                        <tr key={item.id}>
                          <td className="cell-code">{item.kode}</td>
                          <td>
                            <div className="cell-title">{item.kegiatan}</div>
                            <div className="cell-sub">{item.divisi}</div>
                          </td>
                          <td>
                            <div className="cell-title" style={{ fontWeight: 500 }}>
                              {item.pos}
                            </div>
                            <div className="cell-sub">Diajukan {tanggal(item.tanggal)}</div>
                          </td>
                          <td>
                            <span className="cell-money">{rupiah(item.nominal)}</span>
                          </td>
                          <td>
                            {waiting ? (
                              <span className="muted">Belum diverifikasi</span>
                            ) : item.verifikasi.oleh ? (
                              <div className="verify-cell">
                                <span>
                                  {item.status_key === 'menunggu' ? 'Terverifikasi' : 'Diverifikasi'}
                                </span>
                                <small>
                                  {item.verifikasi.oleh}
                                  {item.verifikasi.peran ? ` · ${item.verifikasi.peran}` : ''}
                                </small>
                              </div>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td>
                            <StatusBadge
                              tone={
                                item.status_key === 'menunggu'
                                  ? 'warning'
                                  : item.status_key === 'disetujui'
                                    ? 'success'
                                    : 'danger'
                              }
                            >
                              {ready
                                ? 'Siap Diputuskan'
                                : waiting
                                  ? 'Menunggu Bendahara'
                                  : item.status}
                            </StatusBadge>
                          </td>
                          <td>
                            <div className="cell-actions">
                              {ready ? (
                                <>
                                  <Button
                                    variant="success"
                                    size="xs"
                                    disabled={busy || !canDecide}
                                    title={
                                      canDecide
                                        ? `Setujui ${item.kode}`
                                        : 'Hanya Ketua Umum atau Wakil Ketua yang dapat menyetujui'
                                    }
                                    onClick={() => void handleDecide([item.id], 'setujui', '')}
                                  >
                                    Setujui
                                  </Button>
                                  <Button
                                    variant="danger-outline"
                                    size="xs"
                                    disabled={busy || !canDecide}
                                    title={
                                      canDecide
                                        ? `Tolak ${item.kode}`
                                        : 'Hanya Ketua Umum atau Wakil Ketua yang dapat menolak'
                                    }
                                    onClick={() => setRejectItem(item)}
                                  >
                                    Tolak
                                  </Button>
                                </>
                              ) : waiting ? (
                                <span className="cell-sub">Menunggu verifikasi Bendahara</span>
                              ) : null}
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  setDetailItems(
                                    allItems.filter(
                                      (entry) => entry.id_kegiatan === item.id_kegiatan,
                                    ),
                                  )
                                }
                              >
                                Detail
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="panel__foot">
              <div className="foot-block">
                <span>
                  Menunggu keputusan: {summary.siap} pengajuan
                  {summary.menungguVerifikasi > 0
                    ? ` · ${summary.menungguVerifikasi} menunggu verifikasi Bendahara`
                    : ''}
                </span>
                <span className="foot-note">
                  Angka mengikuti periode dan filter aktif ({persen(
                    summary.counts.semua === 0
                      ? 0
                      : (summary.siap / summary.counts.semua) * 100,
                  )} dari total pengajuan).
                </span>
              </div>
              <div className="foot-block foot-block--right">
                <span className="foot-total">
                  Total siap diputuskan: {rupiah(summary.totalSiap)}
                </span>
                <span className="foot-note">Keputusan langsung tersimpan ke basis data.</span>
              </div>
            </div>
          </>
        ) : null}

        {activeTab === 'kas' ? <KasPanel range={range} /> : null}
        {activeTab === 'cabor' ? <CaborPanel /> : null}
      </section>

      {detailItems ? (
        <DetailAnggaranModal
          items={detailItems}
          saldo={saldo}
          canDecide={canDecide}
          busy={busy}
          onClose={() => setDetailItems(null)}
          onDecide={handleDecide}
        />
      ) : null}

      {rejectItem ? (
        <ReasonModal
          item={rejectItem}
          busy={busy}
          onClose={() => setRejectItem(null)}
          onSubmit={(note) => void handleDecide([rejectItem.id], 'tolak', note)}
        />
      ) : null}
    </>
  )
}
