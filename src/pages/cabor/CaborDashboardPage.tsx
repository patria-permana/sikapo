import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import {
  CaborPageHeader,
  CaborStatCard,
  CaborMoney,
  CaborBadge,
  CaborIconButton,
} from '../../components/cabor/CaborUI'
import { TinjauSesiModal } from '../../components/cabor/CaborAbsensiModals'
import type { CaborSession } from '../../types'

export function CaborDashboardPage() {
  const query = useApi(() => api.caborOverview(), [])
  const { data, loading, error, refetch } = query
  const [selectedSesi, setSelectedSesi] = useState<CaborSession | null>(null)
  const navigate = useNavigate()

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { stats, recent_sessions, divisi } = data

  return (
    <div className="cb-page">
      <CaborPageHeader
        title={`Dashboard Cabor ${divisi.nama}`}
        subtitle="Ringkasan aktivitas, kehadiran, dan keuangan cabang olahraga."
      />

      <div className="cb-stats-row">
        <CaborStatCard
          label="Total Anggota"
          value={stats.anggota_aktif}
          note="Anggota aktif"
        />
        <CaborStatCard
          label="Kehadiran Bulan Ini"
          value={`${stats.kehadiran_persen}%`}
          note={`${stats.total_sesi} sesi latihan`}
          accent="brand"
        />
        <CaborStatCard
          label="Kas Terkumpul"
          value={<CaborMoney value={stats.total_setoran} />}
          note="Total setoran UKM"
          accent="green"
        />
        <CaborStatCard
          label="Status Setoran"
          value={stats.status_setoran}
          note={
            stats.status_setoran === 'Lunas'
              ? 'Sudah tervalidasi'
              : stats.status_setoran === 'Menunggu'
                ? 'Menunggu validasi'
                : 'Belum setor'
          }
          accent={stats.status_setoran === 'Lunas' ? 'green' : 'amber'}
        />
      </div>

      <div className="cb-panel">
        <div className="cb-panel__head">
          <h2 className="cb-panel__title">Sesi Latihan Terakhir</h2>
          <button
            type="button"
            className="btn btn--link"
            style={{ fontSize: '14px', fontWeight: 600 }}
            onClick={() => navigate('/cabor/absensi')}
          >
            Lihat semua
          </button>
        </div>
        <div className="cb-panel__body">
          <div className="cb-table-wrap">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Pertemuan</th>
                  <th>Tanggal</th>
                  <th>Lokasi / Agenda</th>
                  <th>Kehadiran</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {recent_sessions.map((sesi) => (
                  <tr key={sesi.id}>
                    <td style={{ fontWeight: 700 }}>#{sesi.pertemuan ?? '-'}</td>
                    <td>{sesi.tanggal}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong>{sesi.lokasi}</strong>
                        <small style={{ color: '#64748b' }}>
                          {sesi.agenda || 'Latihan rutin'}
                        </small>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CaborBadge tone={sesi.persen >= 75 ? 'green' : sesi.persen >= 50 ? 'amber' : 'red'}>
                          {sesi.persen}%
                        </CaborBadge>
                        <small style={{ color: '#94a3b8' }}>
                          {sesi.hadir}/{sesi.total} hadir
                        </small>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <CaborIconButton
                        icon="eye"
                        label="Tinjau sesi"
                        onClick={() => setSelectedSesi(sesi)}
                      />
                    </td>
                  </tr>
                ))}
                {recent_sessions.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                      Belum ada riwayat sesi latihan.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedSesi ? (
        <TinjauSesiModal
          session={selectedSesi}
          onClose={() => setSelectedSesi(null)}
          onOpen={() => {
            navigate(`/cabor/absensi?id_sesi=${selectedSesi.id}`)
            setSelectedSesi(null)
          }}
        />
      ) : null}
    </div>
  )
}
