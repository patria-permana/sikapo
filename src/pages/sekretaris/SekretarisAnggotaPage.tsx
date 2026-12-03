import { useState } from 'react'
import { api } from '../../lib/api'
import { useApi } from '../../hooks/useApi'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/Button'
import { PageLoader, ErrorState } from '../../components/States'
import { TambahAnggotaModal } from '../../components/modals/TambahAnggotaModal'
import { useToast } from '../../context/ToastContext'
import { tanggal } from '../../lib/format'

export function SekretarisAnggotaPage() {
  const { toast } = useToast()
  const query = useApi(() => api.sekretarisAnggota(), [])
  const divisi = query.data?.divisi ?? []
  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleSave = async (payload: any) => {
    setBusy(true)
    try {
      await api.saveAnggota(payload)
      toast('Anggota berhasil ditambahkan.', 'success')
      setModalOpen(false)
      query.refetch()
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Gagal menyimpan anggota.', 'error') 
    } finally {
      setBusy(false)
    }
  }

  if (!query.data && query.loading) return <PageLoader label="Memuat anggota…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />

  return (
    <div className="page-anggota">
      <PageHeader 
        title="Daftar Anggota"
        toolbar={
          <Button variant="primary" icon="plus" onClick={() => setModalOpen(true)}>
            Tambah Anggota
          </Button>
        }
      />

      <div className="bh-panel">
        <table className="bh-table">
          <thead>
            <tr>
              <th>NIM</th>
              <th>Nama</th>
              <th>Program Studi</th>
              <th>Jabatan</th>
              <th>Tanggal Bergabung</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.items.map(a => (
              <tr key={a.id}>
                <td>{a.nim}</td>
                <td>{a.nama}</td>
                <td>{a.program_studi}</td>
                <td>{a.jabatan}</td>
                <td>{tanggal(a.tanggal_bergabung)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <TambahAnggotaModal 
          divisi={divisi}
          onClose={() => setModalOpen(false)} 
          onSave={handleSave} 
          busy={busy}
        />
      )}
    </div>
  )
}