import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import {
  CaborPageHeader,
  CaborStatCard,
  CaborBadge,
  CaborTabs,
  CaborIconButton,
  CaborProgress,
} from '../../components/cabor/CaborUI'
import {
  TambahAnggotaModal,
  DetailAnggotaModal,
  FilterIuranModal,
  type AnggotaDraft,
} from '../../components/cabor/CaborAnggotaModals'
import type { CaborAnggotaItem } from '../../types'
import { rupiah } from '../../lib/format'

export function CaborAnggotaPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<'aktif' | 'rekap'>('aktif')
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [iuran, setIuran] = useState<'semua' | 'lunas' | 'belum'>('semua')
  const [bulan] = useState(searchParams.get('bulan') || undefined)

  const query = useApi(() => api.caborAnggota({ bulan, q, iuran }), [bulan, q, iuran])
  const { data, loading, error, refetch } = query

  const [modal, setModal] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<CaborAnggotaItem | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        if (q) prev.set('q', q)
        else prev.delete('q')
        return prev
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [q, setSearchParams])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { divisi, items, summary, iuran_nominal, iuran_periode } = data

  const handleAddAnggota = async (draft: AnggotaDraft) => {
    setBusy(true)
    setFormError('')
    try {
      await api.caborCreateAnggota(draft)
      setModal(null)
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menambahkan anggota.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cb-page">
      <CaborPageHeader
        title={`Anggota Cabor ${divisi.nama}`}
        subtitle="Kelola keanggotaan aktif dan pantau performa kehadiran individu."
        actions={
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setFormError('')
              setModal('tambah')
            }}
          >
            + Tambah Anggota
          </button>
        }
      />

      <div className="cb-stats-row">
        <CaborStatCard
          label="Total Anggota"
          value={summary.total}
          note={`${summary.aktif} anggota aktif`}
        />
        <CaborStatCard
          label="Rata-rata Kehadiran"
          value={`${summary.rata_kehadiran}%`}
          note="Bulan ini"
          accent="brand"
        />
        <CaborStatCard
          label="Iuran Bulanan"
          value={rupiah(iuran_nominal)}
          note={iuran_periode}
          accent="green"
        />
        <CaborStatCard
          label="Status Member"
          value="100% Aktif"
          note="Semua anggota terverifikasi"
        />
      </div>

      {formError ? <div className="cb-alert cb-alert--error">{formError}</div> : null}

      <div className="cb-panel">
        <div className="cb-panel__head">
          <CaborTabs
            tabs={[
              { id: 'aktif', label: 'Daftar Anggota Aktif' },
              { id: 'rekap', label: 'Performa & Iuran' },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div className="cb-field" style={{ width: '240px' }}>
              <input
                type="search"
                placeholder="Cari NIM atau nama…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                style={{ height: '38px' }}
              />
            </div>
            <button
              type="button"
              className={`btn btn--outline${iuran !== 'semua' ? ' is-active' : ''}`}
              style={{ height: '38px', padding: '0 16px', fontSize: '13px' }}
              onClick={() => setModal('filter')}
            >
              Filter Iuran: {iuran === 'semua' ? 'Semua' : iuran === 'lunas' ? 'Lunas' : 'Belum'}
            </button>
          </div>
        </div>
        <div className="cb-panel__body">
          <div className="cb-table-wrap">
            <table className="cb-table">
              <thead>
                {tab === 'aktif' ? (
                  <tr>
                    <th>NIM</th>
                    <th>Nama Anggota</th>
                    <th>Program Studi</th>
                    <th>No. HP</th>
                    <th>Jabatan</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Nama Anggota</th>
                    <th style={{ width: '200px' }}>Kehadiran</th>
                    <th>Iuran {iuran_periode}</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    {tab === 'aktif' ? (
                      <>
                        <td>{item.nim}</td>
                        <td style={{ fontWeight: 600 }}>{item.nama}</td>
                        <td>{item.program_studi || '—'}</td>
                        <td>{item.no_hp || '—'}</td>
                        <td>
                          <CaborBadge tone="slate">{item.jabatan || 'Anggota'}</CaborBadge>
                        </td>
                      </>
                    ) : (
                      <>
                        <td style={{ fontWeight: 600 }}>{item.nama}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700 }}>
                                <span style={{ color: '#64748b' }}>KEHADIRAN</span>
                                <span style={{ color: '#0f172a' }}>{item.kehadiran_persen}%</span>
                            </div>
                            <CaborProgress value={item.kehadiran_persen} />
                          </div>
                        </td>
                        <td>
                          <CaborBadge tone={item.iuran_lunas ? 'green' : 'amber'}>
                            {item.iuran_lunas ? 'Lunas' : 'Belum setor'}
                          </CaborBadge>
                        </td>
                      </>
                    )}
                    <td style={{ textAlign: 'right' }}>
                      <CaborIconButton
                        icon="eye"
                        label="Detail anggota"
                        onClick={() => {
                          setSelectedItem(item)
                          setModal('detail')
                        }}
                      />
                    </td>
                  </tr>
                ))}
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                      Tidak ada anggota yang ditemukan.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal === 'tambah' ? (
        <TambahAnggotaModal
          onClose={() => {
            setFormError('')
            setModal(null)
          }}
          onSave={handleAddAnggota}
          busy={busy}
          serverError={formError}
        />
      ) : null}

      {modal === 'detail' && selectedItem ? (
        <DetailAnggotaModal
          item={selectedItem}
          onClose={() => setModal(null)}
        />
      ) : null}

      {modal === 'filter' ? (
        <FilterIuranModal
          value={iuran}
          onClose={() => setModal(null)}
          onApply={(val) => {
            setIuran(val)
            setModal(null)
          }}
        />
      ) : null}
    </div>
  )
}