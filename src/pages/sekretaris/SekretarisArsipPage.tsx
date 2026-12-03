import { useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/Button'
import { PageLoader, ErrorState } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { tanggal } from '../../lib/format'

export function SekretarisArsipPage() {
  const [filter, setFilter] = useState({ jenis: 'semua', status: 'semua', q: '' })
  const query = useApi(() => api.sekretarisArsip(filter), [filter])

  if (query.loading && !query.data) return <PageLoader label="Memuat arsip dokumen…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />

  const data = query.data

  const handleToggleStatus = async (id: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'final' ? 'draft' : 'final'
    try {
      await api.updateArsipStatus(id, nextStatus)
      query.refetch()
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status dokumen')
    }
  }

  return (
    <div className="page-arsip">
      <PageHeader 
        title="Arsip & Dokumen Organisasi" 
        subtitle="Kelola proposal, notulen, LPJ, SK, dan surat-surat resmi."
        toolbar={
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Cari nomor/judul arsip…"
              value={filter.q}
              onChange={(e) => setFilter({ ...filter, q: e.target.value })}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #ccc', width: '220px' }}
            />
            <select
              value={filter.jenis}
              onChange={(e) => setFilter({ ...filter, jenis: e.target.value })}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #ccc', background: '#fff' }}
            >
              <option value="semua">Semua Jenis</option>
              <option value="proposal">Proposal</option>
              <option value="notulen">Notulen</option>
              <option value="lpj">LPJ</option>
              <option value="sk">SK</option>
              <option value="surat_masuk">Surat Masuk</option>
              <option value="surat_keluar">Surat Keluar</option>
            </select>
          </div>
        }
      />

      <div className="bh-panel" style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <table className="bh-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #eaeaea', textAlign: 'left', color: '#666', fontSize: '0.85rem' }}>
              <th style={{ padding: '0.75rem' }}>KODE & JUDUL DOKUMEN</th>
              <th style={{ padding: '0.75rem' }}>JENIS</th>
              <th style={{ padding: '0.75rem' }}>PERIODE</th>
              <th style={{ padding: '0.75rem' }}>TGL UNGGAH</th>
              <th style={{ padding: '0.75rem' }}>STATUS</th>
              <th style={{ padding: '0.75rem' }}>AKSI</th>
            </tr>
          </thead>
          <tbody>
            {data?.items?.map((item: any) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #f2f2f2' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div style={{ fontWeight: 600 }}>{item.judul}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>{item.kode} • {item.konteks}</div>
                </td>
                <td style={{ padding: '0.75rem' }}>{item.jenis_label}</td>
                <td style={{ padding: '0.75rem' }}>{item.periode || '-'}</td>
                <td style={{ padding: '0.75rem' }}>{tanggal(item.tgl_unggah)}</td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ 
                    padding: '0.25rem 0.5rem', 
                    borderRadius: '4px', 
                    fontSize: '0.8rem',
                    background: item.status === 'final' ? '#e6f4ea' : '#fef3c7',
                    color: item.status === 'final' ? '#137333' : '#b45309'
                  }}>
                    {item.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <Button 
                    variant="outline" 
                    size="xs"
                    onClick={() => handleToggleStatus(item.id, item.status)}
                  >
                    Set {item.status === 'final' ? 'Draft' : 'Final'}
                  </Button>
                </td>
              </tr>
            ))}
            {(!data?.items || data.items.length === 0) && (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Tidak ada dokumen arsip yang ditemukan.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
