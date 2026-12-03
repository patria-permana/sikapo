import { useNavigate } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import { Button } from '../../components/Button'
import { CaborMoney, CaborPageHeader, CaborStatCard } from '../../components/cabor/CaborUI'
import { bulanDariKey, bulanPanjang, bulanPendek, persen, rupiah, tanggal } from '../../lib/format'

const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const bulanSingkat = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function tanggalHari(value: string): string {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return `${hari[date.getDay()]}, ${date.getDate()} ${bulanSingkat[date.getMonth()]}`
}

function labelRentang(periods: string[]): string {
  if (periods.length === 0) return 'Belum ada data'
  const pertama = bulanDariKey(periods[0])
  const terakhir = bulanDariKey(periods[periods.length - 1])
  if (periods[0] === periods[periods.length - 1]) {
    return `${terakhir.short} ${terakhir.year}`
  }
  if (pertama.year === terakhir.year) {
    return `${pertama.short} – ${terakhir.short} ${terakhir.year}`
  }
  return `${pertama.short} ${pertama.year} – ${terakhir.short} ${terakhir.year}`
}

export function CaborDashboardPage() {
  const query = useApi(() => api.caborOverview(), [])
  const { data, loading, error, refetch } = query
  const navigate = useNavigate()

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { stats, recent_sessions, divisi } = data
  const setoranHistory = data.setoran_history ?? []
  const setoranPeriods = data.setoran_periods ?? []
  const trend = data.kehadiran_trend ?? []
  const tahun = bulanDariKey(data.bulan).year
  const bulanLabel = bulanPendek(data.bulan)
  const kasRange = labelRentang(setoranPeriods)
  const trendRange = labelRentang(trend.map((point) => point.periode))
  const latest = data.latest_setoran
  const statusSetoran = stats.status_setoran

  const statusNote = latest
    ? `Setoran ${bulanDariKey(latest.periode).short} ${rupiah(latest.jumlah)} ${
        latest.status === 'tervalidasi' ? 'tervalidasi' : 'menunggu validasi'
      }`
    : 'Belum ada setoran'

  return (
    <div className="cb-page">
      <CaborPageHeader
        title={`Dashboard Cabor ${divisi.nama}`}
        subtitle="Ringkasan absensi latihan rutin, status kas cabor, dan keaktifan anggota."
        actions={
          <div className="cb-dash-actions">
            <Button variant="primary" onClick={() => navigate('/cabor/absensi')}>
              + Input Absensi Hari Ini
            </Button>
            <Button variant="outline" onClick={() => navigate('/cabor/kas')}>
              + Catat Kas Cabor
            </Button>
          </div>
        }
      />

      <div className="cb-stats-row">
        <CaborStatCard
          label="Anggota Aktif Cabor"
          value={stats.anggota_aktif}
          note={`Cabor ${divisi.nama} · Periode ${tahun}`}
        />
        <CaborStatCard
          label="Kehadiran Bulan Ini"
          value={persen(stats.kehadiran_persen)}
          note={`${stats.total_sesi} pertemuan latihan · ${bulanLabel}`}
          accent="brand"
        />
        <CaborStatCard
          label="Kas Cabor Terkumpul"
          value={<CaborMoney value={stats.total_setoran} />}
          note={setoranPeriods.length > 0 ? `Periode ${kasRange}` : 'Belum ada setoran'}
          accent="green"
        />
        <CaborStatCard
          label="Status Setoran Kas"
          value={statusSetoran}
          note={statusNote}
          accent={statusSetoran === 'Lunas' ? 'green' : statusSetoran === 'Menunggu' ? 'amber' : 'red'}
        />
      </div>

      <div className="cb-panel cb-panel--table">
        <div className="cb-panel__head">
          <h2 className="cb-panel__title cb-panel__title--dash">
            Riwayat Sesi Latihan Terbaru · {bulanPanjang(data.bulan)}
          </h2>
        </div>
        <div className="cb-panel__body">
          <div className="cb-table-wrap">
            <table className="cb-table cb-table--dash">
              <thead>
                <tr>
                  <th>Pertemuan</th>
                  <th>Tanggal</th>
                  <th>Lokasi / Agenda</th>
                  <th>Hadir</th>
                  <th>Izin / Sakit</th>
                  <th>Alpa</th>
                  <th>Persentase</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {recent_sessions.slice(0, 4).map((sesi) => (
                  <tr key={sesi.id}>
                    <td style={{ fontWeight: 600 }}>
                      Pertemuan {sesi.pertemuan !== null ? `#${sesi.pertemuan}` : '-'}
                    </td>
                    <td>{tanggalHari(sesi.tanggal)}</td>
                    <td>{[sesi.lokasi, sesi.agenda].filter(Boolean).join(' · ') || '-'}</td>
                    <td>{sesi.hadir}</td>
                    <td>{sesi.izin + sesi.sakit}</td>
                    <td>{sesi.alpa}</td>
                    <td>{persen(sesi.persen)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="cb-table__link"
                        onClick={() => navigate(`/cabor/absensi?id_sesi=${sesi.id}`)}
                      >
                        Edit Absensi
                      </button>
                    </td>
                  </tr>
                ))}
                {recent_sessions.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                      Belum ada riwayat sesi latihan.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="cb-dashboard-grid">
        <section className="cb-dash-card">
          <h2 className="cb-dash-card__title">
            Grafik Tren Kehadiran Latihan {divisi.nama}
          </h2>
          <p className="cb-dash-card__sub">
            {trend.length > 0 ? `${trendRange} · Persentase kehadiran` : 'Belum ada data latihan'}
          </p>

          {trend.length > 0 ? (
            <div className="cb-chart">
              {trend.map((point) => (
                <div className="cb-chart__col" key={point.periode}>
                  <span className="cb-chart__value">{persen(point.persen)}</span>
                  <div className="cb-chart__track">
                    <span
                      className="cb-chart__bar"
                      style={{ height: `${Math.max(2, Math.min(100, point.persen))}%` }}
                    />
                  </div>
                  <span className="cb-chart__label">{bulanDariKey(point.periode).short}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="cb-empty">Belum ada data kehadiran untuk ditampilkan.</p>
          )}
        </section>

        <section className="cb-dash-card">
          <h2 className="cb-dash-card__title">Riwayat Setoran Kas Cabor ke Bendahara</h2>

          {setoranHistory.length > 0 ? (
            <div className="cb-setoran-list">
              {setoranHistory.map((row) => (
                <div className="cb-setoran-item" key={row.id}>
                  <div className="cb-setoran-item__main">
                    <span className="cb-setoran-item__date">{tanggal(row.tanggal)}</span>
                    <span className="cb-setoran-item__title">
                      Setoran Kas Bulan {bulanDariKey(row.periode).long} · {row.kode}
                    </span>
                  </div>
                  <div className="cb-setoran-item__side">
                    <span className="cb-setoran-item__amount">{rupiah(row.jumlah)}</span>
                    <span
                      className={`cb-status-pill ${
                        row.status === 'tervalidasi' ? 'is-valid' : 'is-pending'
                      }`}
                    >
                      {row.status === 'tervalidasi' ? 'Tervalidasi' : 'Menunggu'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="cb-empty">Belum ada setoran kas untuk ditampilkan.</p>
          )}
        </section>
      </div>
    </div>
  )
}
