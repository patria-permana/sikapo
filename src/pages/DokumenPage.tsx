import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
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
import { RincianBerkasModal } from '../components/modals/RincianBerkasModal'
import { PratinjauDokumenModal } from '../components/modals/PratinjauDokumenModal'
import {
  REQUIRED_DOCUMENTS,
  type PreviewDocument,
} from '../lib/documents'
import { downloadCsv } from '../lib/csv'
import { persen, rentangPendek, tanggal } from '../lib/format'
import type { DokumenItem, KegiatanItem } from '../types'

type MonitorFilter = 'semua' | 'lengkap' | 'tindak_lanjut' | 'berjalan'
type RepoStatus = 'semua' | 'final' | 'draft'
type DocTab = 'monitoring' | 'repositori'

function daysSince(value: string): number {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return 0
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.floor((today.getTime() - date.getTime()) / 86_400_000))
}

function auditIndicator(item: KegiatanItem): {
  tone: 'warning' | 'success' | 'info' | 'neutral'
  label: string
  note: string
} {
  if (item.state === 'tindak_lanjut') {
    const draft = REQUIRED_DOCUMENTS.find(
      (entry) => item.dokumen[entry.key]?.status === 'draft',
    )
    const missing = REQUIRED_DOCUMENTS.find((entry) => !item.dokumen[entry.key])
    const label = draft
      ? `${draft.short} belum final`
      : `${missing?.short ?? 'Berkas'} belum diunggah`
    const days = daysSince(item.tanggal_selesai)

    return {
      tone: 'warning',
      label,
      note: days > 30 ? `Lewat H+${days} acara` : 'Menunggu verifikasi sekretaris',
    }
  }

  if (item.state === 'lengkap') {
    return { tone: 'success', label: 'Lengkap', note: 'Seluruh arsip terverifikasi' }
  }

  if (item.status_key === 'terjadwal') {
    return { tone: 'info', label: 'Persiapan', note: 'Menunggu finalisasi proposal' }
  }

  return {
    tone: 'neutral',
    label: 'Berjalan',
    note: 'Menunggu rekapitulasi nota selesai',
  }
}

function docBadge(doc: KegiatanItem['dokumen'][keyof KegiatanItem['dokumen']]) {
  if (!doc) {
    return <StatusBadge tone="neutral">Belum Unggah</StatusBadge>
  }
  return (
    <StatusBadge tone={doc.status === 'final' ? 'success' : 'warning'}>
      {doc.status === 'final' ? 'Final' : 'Draft'}
    </StatusBadge>
  )
}

function toPreview(doc: DokumenItem): PreviewDocument {
  return {
    id: doc.id,
    kode: doc.kode,
    judul: doc.judul,
    jenis: doc.jenis,
    jenis_label: doc.jenis_label,
    status: doc.status,
    path: doc.path,
    halaman: doc.halaman,
    ukuran_bytes: doc.ukuran_bytes,
    tgl_unggah: doc.tgl_unggah,
    pengunggah: doc.pengunggah,
    pengunggah_peran: doc.pengunggah_peran,
    kegiatan: doc.kegiatan,
    konteks: doc.konteks,
  }
}

export function DokumenPage() {
  const { toast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [year, setYear] = useState(2026)
  const [tab, setTab] = useState<DocTab>('monitoring')
  const [monitorFilter, setMonitorFilter] = useState<MonitorFilter>('semua')
  const [monitorSearch, setMonitorSearch] = useState('')
  const [repoStatus, setRepoStatus] = useState<RepoStatus>('semua')
  const [repoJenis, setRepoJenis] = useState('semua')
  const [repoSearch, setRepoSearch] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<KegiatanItem | null>(null)
  const [previewDoc, setPreviewDoc] = useState<PreviewDocument | null>(null)

  const kegiatanQuery = useApi(() => api.kegiatan(year), [year])
  const dokumenQuery = useApi(() => api.dokumen(), [])

  const eventCode = searchParams.get('event')

  useEffect(() => {
    if (!eventCode || !kegiatanQuery.data) return

    const found = kegiatanQuery.data.items.find((item) => item.kode === eventCode)
    if (found) {
      setSelectedEvent(found)
      setTab('monitoring')
    }

    const next = new URLSearchParams(searchParams)
    next.delete('event')
    setSearchParams(next, { replace: true })
  }, [eventCode, kegiatanQuery.data, searchParams, setSearchParams])

  const events = kegiatanQuery.data?.items ?? []
  const kegiatanCounts = kegiatanQuery.data?.counts ?? {
    semua: 0,
    lengkap: 0,
    tindak_lanjut: 0,
    berjalan: 0,
  }
  const documents = dokumenQuery.data?.items ?? []
  const docCounts = dokumenQuery.data?.counts ?? {
    semua: 0,
    final: 0,
    draft: 0,
    final_pct: 0,
  }

  const completedEvents = events.filter((item) => item.status_key === 'selesai')
  const lpjFinal = completedEvents.filter(
    (item) => item.dokumen.lpj?.status === 'final',
  ).length
  const lpjPending = completedEvents.length - lpjFinal
  const draftLpj = documents.filter(
    (doc) => doc.jenis === 'lpj' && doc.status === 'draft',
  ).length
  const kategoriCount = Object.keys(dokumenQuery.data?.jenis_counts ?? {}).length

  const monitorNeedle = monitorSearch.trim().toLowerCase()
  const monitorItems = events.filter((item) => {
    if (monitorFilter !== 'semua' && item.state !== monitorFilter) return false
    if (
      monitorNeedle &&
      !`${item.kode} ${item.nama} ${item.penanggung_jawab} ${item.divisi}`
        .toLowerCase()
        .includes(monitorNeedle)
    ) {
      return false
    }
    return true
  })

  const jenisOptions = useMemo(() => {
    const labels = new Map<string, string>()
    for (const doc of documents) labels.set(doc.jenis, doc.jenis_label)

    return [
      { value: 'semua', label: 'Semua Jenis' },
      ...Array.from(labels.entries())
        .sort((a, b) => a[1].localeCompare(b[1], 'id'))
        .map(([value, label]) => ({ value, label })),
    ]
  }, [documents])

  const repoNeedle = repoSearch.trim().toLowerCase()
  const repoItems = documents.filter((doc) => {
    if (repoStatus !== 'semua' && doc.status !== repoStatus) return false
    if (repoJenis !== 'semua' && doc.jenis !== repoJenis) return false
    if (
      repoNeedle &&
      !`${doc.kode} ${doc.judul} ${doc.jenis_label} ${doc.konteks} ${doc.pengunggah ?? ''}`
        .toLowerCase()
        .includes(repoNeedle)
    ) {
      return false
    }
    return true
  })

  const yearOptions = (kegiatanQuery.data?.tahun_options ?? [2026, 2025]).map((option) => ({
    value: String(option),
    label: `Periode Kepengurusan ${option}`,
  }))

  const handleExport = () => {
    downloadCsv(
      `laporan-arsip-${year}.csv`,
      ['Kode', 'Judul', 'Jenis', 'Terkait', 'Pengunggah', 'Tanggal Unggah', 'Status', 'Lokasi Arsip'],
      repoItems.map((doc) => [
        doc.kode,
        doc.judul,
        doc.jenis_label,
        doc.kegiatan ?? doc.konteks,
        doc.pengunggah ?? '',
        doc.tgl_unggah.slice(0, 10),
        doc.status,
        doc.path,
      ]),
    )
    toast('Laporan arsip berhasil diunduh (CSV, kompatibel Excel).', 'success')
  }

  if (
    (!kegiatanQuery.data && kegiatanQuery.loading) ||
    (!dokumenQuery.data && dokumenQuery.loading)
  ) {
    return <PageLoader label="Memuat arsip dan dokumen…" />
  }

  if (!kegiatanQuery.data && kegiatanQuery.error) {
    return (
      <>
        <PageHeader
          eyebrow="Administrasi Organisasi"
          title="Arsip & Dokumen Organisasi"
        />
        <ErrorState
          message={kegiatanQuery.error}
          onRetry={kegiatanQuery.refetch}
          title="Kelengkapan berkas belum dapat dimuat"
        />
      </>
    )
  }

  if (!dokumenQuery.data && dokumenQuery.error) {
    return (
      <>
        <PageHeader
          eyebrow="Administrasi Organisasi"
          title="Arsip & Dokumen Organisasi"
        />
        <ErrorState
          message={dokumenQuery.error}
          onRetry={dokumenQuery.refetch}
          title="Repositori dokumen belum dapat dimuat"
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Administrasi Organisasi"
        title="Arsip & Dokumen Organisasi"
        subtitle="Pemantauan kelengkapan administrasi kegiatan (Proposal, Notulen, LPJ) dan repositori dokumen UKM."
        toolbar={
          <>
            <SelectField
              label="Periode kepengurusan"
              value={String(year)}
              options={yearOptions}
              onChange={(value) => setYear(Number(value))}
              className="select-field--wide"
            />
            <Button variant="primary" icon="download" onClick={handleExport}>
              Unduh Laporan Arsip (PDF / Excel)
            </Button>
          </>
        }
      />

      <div className="section-heading">
        <h2>Ringkasan arsip</h2>
        <p>Periode Kepengurusan {year}</p>
      </div>

      <div className="stat-grid doc-summary">
        <StatCard
          label="Total Dokumen Terarsip"
          value={`${docCounts.semua} Dokumen`}
          note={`Tersebar dalam ${kategoriCount} kategori arsip`}
        />
        <StatCard
          label="Dokumen Status Final"
          value={`${docCounts.final} Dokumen`}
          note={`${persen(docCounts.final_pct)} dokumen telah disahkan`}
        />
        <StatCard
          label="Dokumen Draft / Revisi"
          value={`${docCounts.draft} Dokumen`}
          note={`Termasuk ${draftLpj} LPJ acara selesai`}
        />
        <StatCard
          label="Kelengkapan LPJ Acara"
          value={
            <span className="metric-pair">
              {lpjFinal} <small>/ {completedEvents.length}</small> <span>Acara</span>
            </span>
          }
          note={
            lpjPending > 0
              ? `${lpjPending} acara selesai menunggu finalisasi LPJ`
              : 'Seluruh LPJ acara selesai sudah final'
          }
        />
      </div>

      <section className="panel doc-panel">
        <Tabs
          items={[
            { id: 'monitoring', label: 'Monitoring Kelengkapan Berkas Acara' },
            { id: 'repositori', label: 'Repositori Semua Arsip Dokumen' },
          ]}
          active={tab}
          onChange={(id) => setTab(id === 'repositori' ? 'repositori' : 'monitoring')}
          ariaLabel="Bagian dokumen"
        />

        {tab === 'monitoring' ? (
          <>
            <div className="panel-toolbar">
              <div className="panel-toolbar__chips">
                {(
                  [
                    ['semua', 'Semua Kegiatan'],
                    ['tindak_lanjut', 'Perlu Tindak Lanjut'],
                    ['lengkap', 'Lengkap'],
                    ['berjalan', 'Sedang Berjalan'],
                  ] as const
                ).map(([value, label]) => (
                  <FilterChip
                    key={value}
                    active={monitorFilter === value}
                    label={label}
                    count={kegiatanCounts[value]}
                    onClick={() => setMonitorFilter(value)}
                  />
                ))}
              </div>
              <div className="panel-toolbar__right">
                <SearchInput
                  value={monitorSearch}
                  onChange={setMonitorSearch}
                  placeholder="Cari nama acara atau penanggung jawab…"
                />
              </div>
            </div>

            <div className="table-wrap">
              <table className="table table--compact monitor-table">
                <thead>
                  <tr>
                    <th>ID Acara</th>
                    <th>Nama Acara</th>
                    <th>Jadwal &amp; Status</th>
                    <th>Proposal</th>
                    <th>Notulen</th>
                    <th>LPJ</th>
                    <th>Indikator Audit</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {monitorItems.length === 0 ? (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-table">
                          Tidak ada acara yang cocok dengan filter aktif.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    monitorItems.map((item) => {
                      const audit = auditIndicator(item)
                      return (
                        <tr
                          key={item.id}
                          className={item.state === 'tindak_lanjut' ? 'row-highlight' : undefined}
                        >
                          <td className="cell-code">{item.kode}</td>
                          <td>
                            <div className="cell-title">{item.nama}</div>
                            <div className="cell-sub">{item.divisi}</div>
                          </td>
                          <td>
                            <div className="cell-title" style={{ fontWeight: 500 }}>
                              {rentangPendek(item.tanggal_mulai, item.tanggal_selesai)}
                            </div>
                            <div className="cell-sub">{item.status}</div>
                          </td>
                          <td>{docBadge(item.dokumen.proposal)}</td>
                          <td>{docBadge(item.dokumen.notulen)}</td>
                          <td>{docBadge(item.dokumen.lpj)}</td>
                          <td>
                            <div className={`audit-indicator audit-indicator--${audit.tone}`}>
                              <strong>{audit.label}</strong>
                              <small>{audit.note}</small>
                            </div>
                          </td>
                          <td>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedEvent(item)}
                            >
                              Lihat Berkas
                            </Button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {tab === 'repositori' ? (
          <>
            <div className="panel-toolbar">
              <div className="panel-toolbar__chips">
                <FilterChip
                  active={repoStatus === 'semua'}
                  label="Semua Arsip"
                  count={docCounts.semua}
                  onClick={() => setRepoStatus('semua')}
                />
                <FilterChip
                  active={repoStatus === 'final'}
                  label="Final"
                  count={docCounts.final}
                  onClick={() => setRepoStatus('final')}
                />
                <FilterChip
                  active={repoStatus === 'draft'}
                  label="Draft"
                  count={docCounts.draft}
                  onClick={() => setRepoStatus('draft')}
                />
              </div>
              <div className="panel-toolbar__right">
                <SelectField
                  label="Filter jenis dokumen"
                  value={repoJenis}
                  options={jenisOptions}
                  onChange={setRepoJenis}
                />
                <SearchInput
                  value={repoSearch}
                  onChange={setRepoSearch}
                  placeholder="Cari judul, kode, kegiatan, atau pengunggah…"
                />
              </div>
            </div>

            <div className="table-wrap">
              <table className="table table--compact repo-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Dokumen</th>
                    <th>Jenis</th>
                    <th>Terkait</th>
                    <th>Pengunggah</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {repoItems.length === 0 ? (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-table">
                          Tidak ada arsip yang cocok dengan filter aktif.
                        </div>
                      </td>
                    </tr>
                  ) : (
                    repoItems.map((doc) => (
                      <tr key={doc.id}>
                        <td className="cell-code">{doc.kode}</td>
                        <td>
                          <div className="repo-title">
                            <div className="cell-title" title={doc.judul}>
                              {doc.judul}
                            </div>
                            <div className="cell-sub">{doc.path}</div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`jenis-badge${
                              doc.jenis === 'lpj'
                                ? ' jenis-badge--lpj'
                                : doc.jenis === 'notulen'
                                  ? ' jenis-badge--notulen'
                                  : doc.jenis === 'bukti_transaksi'
                                    ? ' jenis-badge--bukti'
                                    : ''
                            }`}
                          >
                            {doc.jenis_label}
                          </span>
                        </td>
                        <td>
                          <div className="cell-title" style={{ fontWeight: 500 }}>
                            {doc.kegiatan ??
                              (doc.kode_transaksi ? `Transaksi ${doc.kode_transaksi}` : doc.konteks)}
                          </div>
                          <div className="cell-sub">
                            {doc.kode_kegiatan ?? doc.kode_transaksi ?? 'Arsip umum'}
                          </div>
                        </td>
                        <td>
                          {doc.pengunggah ? (
                            <div className="verify-cell">
                              <span>{doc.pengunggah}</span>
                              <small>{doc.pengunggah_peran ?? 'Pengurus UKM'}</small>
                            </div>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td className="muted" style={{ whiteSpace: 'nowrap' }}>
                          {tanggal(doc.tgl_unggah)}
                        </td>
                        <td>
                          <StatusBadge tone={doc.status === 'final' ? 'success' : 'warning'}>
                            {doc.status === 'final' ? 'Final' : 'Draft'}
                          </StatusBadge>
                        </td>
                        <td>
                          <div className="repo-actions">
                            <Button
                              variant="outline"
                              size="xs"
                              icon="eye"
                              onClick={() => setPreviewDoc(toPreview(doc))}
                            >
                              Pratinjau
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </section>

      {selectedEvent ? (
        <RincianBerkasModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onPreview={setPreviewDoc}
        />
      ) : null}

      {previewDoc ? (
        <PratinjauDokumenModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
      ) : null}
    </>
  )
}
