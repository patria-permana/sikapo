import { useNavigate } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'
import { BarChart } from '../components/BarChart'
import { PageLoader, ErrorState } from '../components/States'
import {
  bulanDariKey,
  rupiah,
  tanggal,
  tanggalPanjang,
} from '../lib/format'
import type { DocMeta } from '../types'

function docBadge(doc: DocMeta | null) {
  if (!doc) {
    return <StatusBadge tone="neutral">Belum Unggah</StatusBadge>
  }
  return (
    <StatusBadge tone={doc.status === 'final' ? 'success' : 'warning'}>
      {doc.status === 'final' ? 'Final' : 'Draft'}
    </StatusBadge>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { data, loading, error, refetch } = useApi(() => api.dashboard(), [])

  if (!data && loading) {
    return <PageLoader label="Memuat ringkasan dashboard…" />
  }

  if (!data && error) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState message={error} onRetry={refetch} />
      </>
    )
  }

  if (!data) return null

  const firstMonth = data.chart[0]?.bulan
  const lastMonth = data.chart[data.chart.length - 1]?.bulan
  const rangeLabel =
    firstMonth && lastMonth
      ? `${bulanDariKey(firstMonth).short}–${bulanDariKey(lastMonth).short} ${bulanDariKey(lastMonth).year}`
      : data.periode.label

  const lengkapCount = data.status_acara.filter((event) =>
    (['proposal', 'notulen', 'lpj'] as const).every(
      (key) => event.dokumen[key]?.status === 'final',
    ),
  ).length

  const arusPositif = data.arus_kas >= 0

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan keuangan, acara, dan kelengkapan arsip."
      />

      <div className="stat-grid dash-stats">
        <StatCard
          label="Total Saldo UKM"
          value={rupiah(data.kas.saldo)}
          accent="brand"
          variant="dashboard"
          note={`Termasuk saldo awal ${rupiah(data.kas.saldo_awal)}`}
          onClick={() => navigate('/keuangan?tab=kas')}
        />
        <StatCard
          label="Arus Kas Berjalan"
          value={`${arusPositif ? '+' : '−'}${rupiah(Math.abs(data.arus_kas))}`}
          accent="amber"
          variant="dashboard"
          note={`Pemasukan ${rupiah(data.kas.pemasukan)} · Pengeluaran ${rupiah(data.kas.pengeluaran)}`}
          onClick={() => navigate('/keuangan?tab=kas')}
        />
        <StatCard
          label="Menunggu Persetujuan"
          value={`${data.menunggu.jumlah} Pengajuan`}
          accent="amber"
          variant="dashboard"
          note={`${rupiah(data.menunggu.nominal)} siap diputuskan${
            data.menunggu_bendahara.jumlah > 0
              ? ` · ${data.menunggu_bendahara.jumlah} menunggu verifikasi Bendahara`
              : ''
          }`}
          onClick={() => navigate('/keuangan?tab=persetujuan&status=menunggu')}
        />
        <StatCard
          label="Acara Berjalan"
          value={`${data.acara_berjalan} Acara`}
          accent="brand"
          variant="dashboard"
          note={`${data.disetujui.kegiatan} kegiatan dengan anggaran disetujui`}
          onClick={() => navigate('/dokumen')}
        />
      </div>

      <section className="panel panel--dash dash-table">
        <div className="panel__head">
          <p className="panel__eyebrow">Tabel Acara</p>
          <button type="button" className="row-link muted" onClick={() => navigate('/dokumen')}>
            Lihat semua
          </button>
        </div>
        <div className="table-wrap">
          <table className="table table--events">
            <thead>
              <tr>
                <th>Acara</th>
                <th>Tanggal</th>
                <th>Status</th>
                <th>Arsip</th>
              </tr>
            </thead>
            <tbody>
              {data.tabel_acara.map((event) => (
                <tr key={event.id}>
                  <td>
                    <button
                      type="button"
                      className="row-link"
                      onClick={() => navigate(`/dokumen?event=${event.kode}`)}
                    >
                      <div className="cell-title">{event.nama}</div>
                      <div className="cell-sub">{event.kode}</div>
                    </button>
                  </td>
                  <td className="muted">{tanggalPanjang(event.tanggal_mulai)}</td>
                  <td>
                    <StatusBadge tone="success">{event.status}</StatusBadge>
                  </td>
                  <td>
                    <span className="archive-count">
                      {event.arsip}/{event.target_arsip} <small>dokumen</small>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="dash-grid">
        <section className="panel panel--dash">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">Grafik Arus Kas &amp; Realisasi Anggaran</h2>
              <p className="panel__sub">{rangeLabel} · dalam juta rupiah</p>
            </div>
          </div>
          <div className="dash-chart-body">
            <BarChart data={data.chart} />
          </div>
        </section>

        <section className="panel panel--dash">
          <div className="panel__head">
            <div>
              <h2 className="panel__title">Status Acara &amp; Kelengkapan Arsip</h2>
              <p className="panel__sub">
                {data.status_acara.length} acara · {lengkapCount} arsip lengkap
              </p>
            </div>
            <button type="button" className="row-link muted" onClick={() => navigate('/dokumen')}>
              Lihat semua
            </button>
          </div>
          <div className="dash-status-body">
            <table className="table table--status">
              <thead>
                <tr>
                  <th>Acara / Status</th>
                  <th>Proposal</th>
                  <th>Notulen</th>
                  <th>LPJ</th>
                </tr>
              </thead>
              <tbody>
                {data.status_acara.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <button
                        type="button"
                        className="row-link"
                        onClick={() => navigate(`/dokumen?event=${event.kode}`)}
                      >
                        <span className="status-event">
                          <strong>{event.nama}</strong>
                          <small>
                            {tanggal(event.tanggal_mulai)} · {event.status}
                          </small>
                        </span>
                      </button>
                    </td>
                    <td>{docBadge(event.dokumen.proposal)}</td>
                    <td>{docBadge(event.dokumen.notulen)}</td>
                    <td>{docBadge(event.dokumen.lpj)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
