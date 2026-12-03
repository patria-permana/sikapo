import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { tanggal } from '../../lib/format'

export function SekretarisOverviewPage() {
  const query = useApi(() => api.sekretarisOverview(), [])
  const { data, loading, error, refetch } = query

  if (loading && !data) return <PageLoader label="Memuat ringkasan sekretaris…" />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { stats, recent_activities } = data

  return (
    <div className="page-sekretaris">
      <PageHeader
        eyebrow="Sekretaris Umum"
        title="Dashboard Sekretaris Umum"
        subtitle="Ringkasan aktivitas keanggotaan, kegiatan, dan pengarsipan dokumen."
      />

      <div className="bh-stat-grid" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Anggota" value={stats.total_anggota} accent="brand" note="Anggota aktif" />
        <StatCard label="Kegiatan" value={stats.total_kegiatan} accent="green" note="Seluruh agenda" />
        <StatCard label="Sesi Latihan" value={stats.total_sesi} accent="amber" note={`${stats.total_absensi} catatan absensi`} />
        <StatCard label="Arsip Final" value={`${stats.arsip_final}/${stats.total_arsip}`} accent="brand" note="Dokumen final" />
      </div>

      <div className="bh-panel">
        <div className="bh-panel__head" style={{ padding: '20px 24px' }}>
          <h2 className="bh-panel__title">Aktivitas Terakhir</h2>
        </div>
        <div className="bh-table-wrap">
          <table className="bh-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Aktivitas</th>
              </tr>
            </thead>
            <tbody>
              {recent_activities.map((act, index) => (
                <tr key={`${act.type}-${index}`}>
                  <td style={{ width: '160px' }}>{tanggal(act.date)}</td>
                  <td>
                    <span className="bh-status bh-status--blue">{act.type.toUpperCase()}</span>
                  </td>
                  <td>
                    <p className="bh-cell-title">{act.title}</p>
                    <p className="bh-cell-sub">{act.detail}</p>
                  </td>
                </tr>
              ))}
              {recent_activities.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Belum ada aktivitas tercatat.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}