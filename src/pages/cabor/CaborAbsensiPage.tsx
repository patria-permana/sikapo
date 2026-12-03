import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import { CaborPageHeader, CaborBadge, CaborTabs, CaborIconButton } from '../../components/cabor/CaborUI'
import {
  BuatSesiModal,
  PilihStatusModal,
  KonfirmasiSimpanAbsensiModal,
  AbsensiTersimpanModal,
  RiwayatSesiModal,
  KonfirmasiSemuaHadirModal,
  type SesiDraft,
} from '../../components/cabor/CaborAbsensiModals'
import type { CaborRosterRow } from '../../types'
import { tanggal as formatTanggal } from '../../lib/format'

export function CaborAbsensiPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const idSesi = Number(searchParams.get('id_sesi') || 0)
  const query = useApi(() => api.caborAbsensi(undefined, idSesi || undefined), [idSesi])
  const { data, loading, error, refetch } = query
  const [tab, setTab] = useState<'input' | 'rekap'>('input')

  const [modal, setModal] = useState<string | null>(null)
  const [roster, setRoster] = useState<CaborRosterRow[]>([])
  const [selectedRoster, setSelectedRoster] = useState<CaborRosterRow | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (data) setRoster(data.roster)
  }, [data])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { active, sesi, rekap } = data

  const updateRoster = (idAnggota: number, status: 'hadir' | 'izin' | 'sakit' | 'alpa', keterangan: string) => {
    setRoster((rows) =>
      rows.map((row) => (row.id_anggota === idAnggota ? { ...row, status, keterangan } : row)),
    )
    setModal(null)
  }

  const saveAbsensi = async () => {
    if (!active) return
    setBusy(true)
    setFormError('')
    try {
      await api.caborSaveAbsensi(
        active.id,
        roster.map((row) => ({
          id_anggota: row.id_anggota,
          status: row.status ?? 'alpa',
          keterangan: row.keterangan,
        })),
      )
      setModal('saved')
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan absensi.')
    } finally {
      setBusy(false)
    }
  }

  const createSesi = async (draft: SesiDraft) => {
    setBusy(true)
    setFormError('')
    try {
      const created = await api.caborCreateSesi(draft)
      setModal(null)
      setSearchParams({ id_sesi: String(created.id_sesi) })
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal membuat sesi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cb-page">
      <CaborPageHeader
        title="Absensi Latihan"
        subtitle="Kelola kehadiran sesi latihan dan rekapitulasi anggota."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setModal('buat')}>
            + Buat Sesi Absensi Baru
          </button>
        }
      />

      <CaborTabs
        tabs={[
          { id: 'input', label: 'Input & Riwayat Sesi' },
          { id: 'rekap', label: 'Rekapitulasi Anggota' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {formError ? <div className="cb-alert cb-alert--error">{formError}</div> : null}

      {tab === 'input' ? (
        active ? (
          <div className="cb-panel">
            <div className="cb-panel__head">
              <div>
                <h2 className="cb-panel__title">
                  {formatTanggal(active.tanggal)} · Pertemuan #{active.pertemuan ?? '-'}
                </h2>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
                  {active.lokasi}
                  {active.agenda ? ` · ${active.agenda}` : ''}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--outline" onClick={() => setModal('semua_hadir')}>
                  Tandai Semua Hadir
                </button>
                <button type="button" className="btn btn--outline" onClick={() => setModal('riwayat')}>
                  Riwayat Sesi
                </button>
                <button type="button" className="btn btn--primary" onClick={() => setModal('konfirmasi_simpan')}>
                  Simpan Absensi
                </button>
              </div>
            </div>
            <div className="cb-panel__body">
              <div className="cb-table-wrap">
                <table className="cb-table">
                  <thead>
                    <tr>
                      <th>NIM</th>
                      <th>Nama Anggota</th>
                      <th>Program Studi</th>
                      <th>Status Kehadiran</th>
                      <th>Keterangan</th>
                      <th style={{ textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.map((row) => (
                      <tr key={row.id_anggota}>
                        <td>{row.nim}</td>
                        <td style={{ fontWeight: 600 }}>{row.nama}</td>
                        <td>{row.program_studi || '—'}</td>
                        <td>
                          <CaborBadge
                            tone={
                              row.status === 'hadir'
                                ? 'green'
                                : row.status === 'izin' || row.status === 'sakit'
                                  ? 'amber'
                                  : row.status === 'alpa'
                                    ? 'red'
                                    : 'slate'
                            }
                          >
                            {row.status ?? 'Belum diisi'}
                          </CaborBadge>
                        </td>
                        <td style={{ color: '#64748b' }}>{row.keterangan || '—'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <CaborIconButton
                            icon="edit"
                            label="Ubah status"
                            onClick={() => {
                              setSelectedRoster(row)
                              setModal('status')
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                    {roster.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                          Belum ada anggota pada cabor ini.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="cb-panel">
            <div className="cb-panel__body" style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
              Belum ada sesi latihan pada periode ini. Buat sesi baru untuk mulai mencatat kehadiran.
            </div>
          </div>
        )
      ) : (
        <div className="cb-panel">
          <div className="cb-panel__head">
            <h2 className="cb-panel__title">Rekapitulasi Anggota</h2>
          </div>
          <div className="cb-panel__body">
            <div className="cb-table-wrap">
              <table className="cb-table">
                <thead>
                  <tr>
                    <th>Nama Anggota</th>
                    <th>Hadir</th>
                    <th>Izin</th>
                    <th>Sakit</th>
                    <th>Alpa</th>
                    <th>Kehadiran</th>
                  </tr>
                </thead>
                <tbody>
                  {rekap.map((row) => (
                    <tr key={row.id_anggota}>
                      <td style={{ fontWeight: 600 }}>{row.nama}</td>
                      <td>{row.hadir}</td>
                      <td>{row.izin}</td>
                      <td>{row.sakit}</td>
                      <td>{row.alpa}</td>
                      <td>
                        <CaborBadge tone={row.persen >= 75 ? 'green' : row.persen >= 50 ? 'amber' : 'red'}>
                          {row.persen}%
                        </CaborBadge>
                      </td>
                    </tr>
                  ))}
                  {rekap.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        Belum ada data kehadiran pada periode ini.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {modal === 'buat' ? (
        <BuatSesiModal
          nextPertemuan={data.next_pertemuan}
          defaultLokasi={active?.lokasi}
          onClose={() => setModal(null)}
          onCreate={createSesi}
          busy={busy}
        />
      ) : null}

      {modal === 'status' && selectedRoster ? (
        <PilihStatusModal
          row={selectedRoster}
          onClose={() => setModal(null)}
          onApply={(status, keterangan) => updateRoster(selectedRoster.id_anggota, status, keterangan)}
        />
      ) : null}

      {modal === 'konfirmasi_simpan' ? (
        <KonfirmasiSimpanAbsensiModal
          rows={roster}
          onClose={() => setModal(null)}
          onConfirm={saveAbsensi}
          busy={busy}
        />
      ) : null}

      {modal === 'saved' ? (
        <AbsensiTersimpanModal
          onClose={() => setModal(null)}
          onViewRekap={() => {
            setTab('rekap')
            setModal(null)
          }}
        />
      ) : null}

      {modal === 'riwayat' ? (
        <RiwayatSesiModal
          sessions={sesi}
          onClose={() => setModal(null)}
          onSelect={(session) => {
            setSearchParams({ id_sesi: String(session.id) })
            setModal(null)
          }}
        />
      ) : null}

      {modal === 'semua_hadir' ? (
        <KonfirmasiSemuaHadirModal
          count={roster.length}
          onClose={() => setModal(null)}
          onConfirm={() => {
            setRoster((rows) => rows.map((row) => ({ ...row, status: 'hadir', keterangan: '' })))
            setModal(null)
          }}
        />
      ) : null}
    </div>
  )
}
