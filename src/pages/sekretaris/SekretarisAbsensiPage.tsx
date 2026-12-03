import { useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/Button'
import { PageLoader, ErrorState } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { tanggal } from '../../lib/format'
import { Modal } from '../../components/Modal'

export function SekretarisAbsensiPage() {
  const [bulan, setBulan] = useState('2026-11')
  const query = useApi(() => api.sekretarisAbsensi(bulan), [bulan])
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState({ id_divisi: 1, tgl_latihan: '', lokasi: 'GOR Utama' })
  const [submitting, setSubmitting] = useState(false)

  if (query.loading && !query.data) return <PageLoader label="Memuat data absensi…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />

  const data = query.data

  const handleCreateSesi = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      await api.createSesi(formData)
      setModalOpen(false)
      query.refetch()
    } catch (err: any) {
      alert(err.message || 'Gagal membuat sesi')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-absensi">
      <PageHeader 
        title="Absensi Latihan Rutin" 
        subtitle="Rekapitulasi kehadiran anggota per sesi latihan divisi."
        toolbar={
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <select 
              value={bulan} 
              onChange={(e) => setBulan(e.target.value)}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #ccc', background: '#fff' }}
            >
              {data?.bulan_options?.map((b: string) => (
                <option key={b} value={b}>{b}</option>
              )) || <option value="2026-11">2026-11</option>}
            </select>
            <Button variant="primary" icon="plus" onClick={() => setModalOpen(true)}>
              Buka Sesi Baru
            </Button>
          </div>
        }
      />

      <div className="bh-panel" style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Daftar Sesi Latihan</h2>
        <table className="bh-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #eaeaea', textAlign: 'left', color: '#666', fontSize: '0.85rem' }}>
              <th style={{ padding: '0.75rem' }}>TANGGAL & LOKASI</th>
              <th style={{ padding: '0.75rem' }}>DIVISI</th>
              <th style={{ padding: '0.75rem' }}>HADIR</th>
              <th style={{ padding: '0.75rem' }}>IZIN / SAKIT / ALPA</th>
              <th style={{ padding: '0.75rem' }}>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {data?.sesi?.map((s: any) => (
              <tr key={s.id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div style={{ fontWeight: 600 }}>{tanggal(s.tanggal)}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>{s.lokasi}</div>
                </td>
                <td style={{ padding: '0.75rem' }}>{s.divisi}</td>
                <td style={{ padding: '0.75rem', color: '#137333', fontWeight: 600 }}>{s.hadir}</td>
                <td style={{ padding: '0.75rem', color: '#555' }}>{s.izin} / {s.sakit} / {s.alpa}</td>
                <td style={{ padding: '0.75rem', fontWeight: 500 }}>{s.total}</td>
              </tr>
            ))}
            {(!data?.sesi || data.sesi.length === 0) && (
              <tr>
                <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Belum ada sesi latihan pada bulan ini.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bh-panel" style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Rekapitulasi Kehadiran Anggota</h2>
        <table className="bh-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #eaeaea', textAlign: 'left', color: '#666', fontSize: '0.85rem' }}>
              <th style={{ padding: '0.75rem' }}>NAMA ANGGOTA</th>
              <th style={{ padding: '0.75rem' }}>DIVISI</th>
              <th style={{ padding: '0.75rem' }}>HADIR</th>
              <th style={{ padding: '0.75rem' }}>IZIN</th>
              <th style={{ padding: '0.75rem' }}>SAKIT</th>
              <th style={{ padding: '0.75rem' }}>ALPA</th>
              <th style={{ padding: '0.75rem' }}>PERSENTASE</th>
            </tr>
          </thead>
          <tbody>
            {data?.rekap?.map((r: any) => (
              <tr key={r.id_anggota} style={{ borderBottom: '1px solid #f2f2f2' }}>
                <td style={{ padding: '0.75rem', fontWeight: 600 }}>{r.nama}</td>
                <td style={{ padding: '0.75rem' }}>{r.divisi}</td>
                <td style={{ padding: '0.75rem', color: '#137333', fontWeight: 600 }}>{r.hadir}</td>
                <td style={{ padding: '0.75rem' }}>{r.izin}</td>
                <td style={{ padding: '0.75rem' }}>{r.sakit}</td>
                <td style={{ padding: '0.75rem' }}>{r.alpa}</td>
                <td style={{ padding: '0.75rem', fontWeight: 600, color: r.persen >= 75 ? '#137333' : '#d93025' }}>{r.persen}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title="Buka Sesi Latihan Baru" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleCreateSesi} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem' }}>Divisi Cabor</label>
              <select
                value={formData.id_divisi}
                onChange={(e) => setFormData({ ...formData, id_divisi: Number(e.target.value) })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc' }}
              >
                {data?.divisi?.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem' }}>Tanggal Latihan</label>
              <input 
                type="date"
                required
                value={formData.tgl_latihan}
                onChange={(e) => setFormData({ ...formData, tgl_latihan: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem' }}>Lokasi</label>
              <input 
                type="text"
                required
                value={formData.lokasi}
                onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #ccc' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Batal</Button>
              <Button variant="primary" type="submit" loading={submitting}>Simpan Sesi</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
