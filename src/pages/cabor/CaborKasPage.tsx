import { useState } from 'react'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { ErrorState, PageLoader } from '../../components/States'
import { CaborPageHeader, CaborStatCard, CaborMoney, CaborBadge, CaborTabs } from '../../components/cabor/CaborUI'
import { CatatSetoranModal, PratinjauBuktiModal, type SetoranDraft } from '../../components/cabor/CaborKasModals'
import type { CaborSetoran } from '../../types'
import { rupiah, tanggal as formatTanggal } from '../../lib/format'

export function CaborKasPage() {
  const [periode, setPeriode] = useState<string | undefined>(undefined)
  const query = useApi(() => api.caborKas(periode), [periode])
  const { data, loading, error, refetch } = query
  const [tab, setTab] = useState<'setoran' | 'iuran'>('setoran')
  const [modal, setModal] = useState<string | null>(null)
  const [selectedSetoran, setSelectedSetoran] = useState<CaborSetoran | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  const { divisi, summary, setoran, iuran_checklist, periods, iuran } = data

  const handleToggleIuran = async (id_anggota: number, current: boolean) => {
    setBusy(true)
    try {
      await api.caborSaveIuran({
        id_anggota,
        periode: periode ?? summary.periode_label,
        dibayar: !current,
      })
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memperbarui status iuran.')
    } finally {
      setBusy(false)
    }
  }

  const saveSetoran = async (draft: SetoranDraft) => {
    setBusy(true)
    setFormError('')
    try {
      await api.createSetoran(
        {
          id_divisi: divisi.id,
          tanggal: draft.tanggal,
          keterangan: draft.keterangan,
          nominal: draft.nominal,
          periode: draft.periode,
        },
        draft.file,
      )
      setModal(null)
      setPeriode(draft.periode)
      refetch()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan setoran.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cb-page">
      <CaborPageHeader
        title={`Kas Cabor ${divisi.nama}`}
        subtitle="Kelola setoran kas rutin dan iuran anggota cabor."
        actions={
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setFormError('')
              setModal('catat')
            }}
          >
            + Catat Setoran
          </button>
        }
      />

      <div className="cb-stats-row">
        <CaborStatCard
          label="Total Setoran"
          value={<CaborMoney value={summary.total_setoran} />}
          note="Akumulasi seluruh periode"
          accent="green"
        />
        <CaborStatCard
          label="Setoran Periode"
          value={<CaborMoney value={summary.setoran_periode} />}
          note={summary.periode_label}
        />
        <CaborStatCard
          label="Iuran / Anggota"
          value={rupiah(iuran)}
          note={`${summary.penyetor}/${summary.anggota} anggota setor`}
          accent="brand"
        />
        <CaborStatCard
          label="Tunggakan Iuran"
          value={rupiah(summary.tunggakan)}
          note={`${summary.persen}% terkumpul`}
          accent={summary.tunggakan > 0 ? 'amber' : 'green'}
        />
      </div>

      {formError ? <div className="cb-alert cb-alert--error">{formError}</div> : null}

      <CaborTabs
        tabs={[
          { id: 'setoran', label: 'Riwayat Setoran ke Bendahara' },
          { id: 'iuran', label: 'Iuran Anggota' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'setoran' ? (
        <div className="cb-panel">
          <div className="cb-panel__head">
            <h2 className="cb-panel__title">Riwayat Setoran ke Bendahara</h2>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b' }}>
              Periode
              <select
                value={periode ?? summary.periode_label}
                onChange={(event) => setPeriode(event.target.value)}
                style={{ height: '36px', padding: '0 10px', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              >
                {periods.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
                {periods.length === 0 ? <option value={summary.periode_label}>{summary.periode_label}</option> : null}
              </select>
            </label>
          </div>
          <div className="cb-panel__body">
            <div className="cb-table-wrap">
              <table className="cb-table">
                <thead>
                  <tr>
                    <th>ID Setoran</th>
                    <th>Periode</th>
                    <th>Tanggal</th>
                    <th>Keterangan</th>
                    <th>Nominal</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Bukti</th>
                  </tr>
                </thead>
                <tbody>
                  {setoran.map((row) => (
                    <tr key={row.id}>
                      <td style={{ fontWeight: 700 }}>{row.kode}</td>
                      <td>{row.periode}</td>
                      <td>{formatTanggal(row.tanggal)}</td>
                      <td>{row.keterangan || '—'}</td>
                      <td style={{ fontWeight: 600 }}>{rupiah(row.jumlah)}</td>
                      <td>
                        <CaborBadge tone={row.status === 'tervalidasi' ? 'green' : row.status === 'ditolak' ? 'red' : 'amber'}>
                          {row.status === 'tervalidasi' ? 'Tervalidasi' : row.status === 'ditolak' ? 'Ditolak' : 'Menunggu'}
                        </CaborBadge>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {row.bukti ? (
                          <button
                            type="button"
                            className="btn btn--link"
                            style={{ fontSize: '13px', fontWeight: 600 }}
                            onClick={() => {
                              setSelectedSetoran(row)
                              setModal('pratinjau')
                            }}
                          >
                            Pratinjau
                          </button>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '13px' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {setoran.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        Belum ada setoran kas cabor.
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
          <div className="cb-panel__head">
            <h2 className="cb-panel__title">Iuran Anggota · {summary.periode_label}</h2>
            <span style={{ fontSize: '13px', color: '#64748b' }}>
              Target {rupiah(summary.target)} · Terkumpul {rupiah(summary.terkumpul)}
            </span>
          </div>
          <div className="cb-panel__body">
            <div className="cb-table-wrap">
              <table className="cb-table">
                <thead>
                  <tr>
                    <th>Nama Anggota</th>
                    <th>NIM</th>
                    <th>Program Studi</th>
                    <th>Status Iuran</th>
                    <th>Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {iuran_checklist.map((row) => (
                    <tr key={row.id_anggota}>
                      <td style={{ fontWeight: 600 }}>{row.nama}</td>
                      <td>{row.nim}</td>
                      <td>{row.program_studi || '—'}</td>
                      <td>
                        <button
                          type="button"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                          onClick={() => handleToggleIuran(row.id_anggota, row.dibayar)}
                          disabled={busy}
                        >
                          <CaborBadge tone={row.dibayar ? 'green' : 'amber'}>
                            {row.dibayar ? 'Lunas' : 'Belum setor'}
                          </CaborBadge>
                        </button>
                      </td>
                      <td style={{ fontWeight: 600 }}>{row.dibayar ? rupiah(row.jumlah) : '—'}</td>
                    </tr>
                  ))}
                  {iuran_checklist.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        Belum ada anggota pada cabor ini.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {modal === 'catat' ? (
        <CatatSetoranModal
          suggestedAmount={summary.target || iuran}
          defaultPeriode={summary.periode_label}
          onClose={() => {
            setFormError('')
            setModal(null)
          }}
          onSave={saveSetoran}
          busy={busy}
          serverError={formError}
        />
      ) : null}

      {modal === 'pratinjau' && selectedSetoran ? (
        <PratinjauBuktiModal setoran={selectedSetoran} onClose={() => setModal(null)} />
      ) : null}
    </div>
  )
}