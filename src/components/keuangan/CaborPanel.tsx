import { useState } from 'react'
import { api } from '../../lib/api'
import { useApi } from '../../hooks/useApi'
import { Button } from '../Button'
import { SelectField } from '../SelectField'
import { StatusBadge } from '../StatusBadge'
import { ProgressBar } from '../ProgressBar'
import { InlineLoader, ErrorState } from '../States'
import { useToast } from '../../context/ToastContext'
import { downloadCsv } from '../../lib/csv'
import { bulanPendek, persen, rupiah } from '../../lib/format'

export function CaborPanel() {
  const { toast } = useToast()
  const [periode, setPeriode] = useState('')
  const { data, loading, error, refetch } = useApi(
    () => api.cabor(periode || undefined),
    [periode],
  )

  if (!data && loading) {
    return <InlineLoader label="Memuat rekap kas cabor…" />
  }

  if (!data && error) {
    return <ErrorState message={error} onRetry={refetch} title="Rekap kas cabor belum dapat dimuat" />
  }

  if (!data) return null

  const activePeriod = periode || data.periode

  const handleExport = () => {
    downloadCsv(
      `rekap-kas-cabor-${data.periode}.csv`,
      ['Cabang', 'Anggota Aktif', 'Penyetor', 'Iuran per Anggota', 'Target', 'Terkumpul', 'Tunggakan', 'Capaian', 'Status'],
      data.cabor.map((row) => [
        row.nama,
        row.anggota,
        row.penyetor,
        row.iuran,
        row.target,
        row.terkumpul,
        row.tunggakan,
        `${row.persen}%`,
        row.status,
      ]),
    )
    toast('Rekap kas cabor berhasil diunduh (CSV, kompatibel Excel).', 'success')
  }

  return (
    <>
      <div className="panel-toolbar">
        <div className="panel-toolbar__chips">
          <span className="block__meta">
            Iuran wajib {rupiah(data.iuran)} per anggota aktif · {data.summary.anggota} anggota
          </span>
        </div>
        <div className="panel-toolbar__right">
          <SelectField
            label="Periode setoran kas cabor"
            value={activePeriod}
            options={data.periods.map((period) => ({
              value: period,
              label: bulanPendek(period),
            }))}
            onChange={setPeriode}
            className="select-field--auto"
          />
          <Button variant="outline" size="sm" icon="download" onClick={handleExport}>
            Unduh Rekap
          </Button>
        </div>
      </div>

      <div className="cabor-wrap">
        <div className="cabor-summary">
          <div className="cabor-metric">
            <span>Target Setoran</span>
            <strong>{rupiah(data.summary.target)}</strong>
            <small>{data.summary.anggota} anggota aktif</small>
          </div>
          <div className="cabor-metric">
            <span>Terkumpul</span>
            <strong style={{ color: 'var(--green-dark)' }}>{rupiah(data.summary.terkumpul)}</strong>
            <small>{persen(data.summary.persen)} dari target</small>
          </div>
          <div className="cabor-metric">
            <span>Tunggakan</span>
            <strong style={{ color: 'var(--red-strong)' }}>{rupiah(data.summary.tunggakan)}</strong>
            <small>{data.summary.anggota - data.summary.penyetor} anggota belum setor penuh</small>
          </div>
          <div className="cabor-metric">
            <span>Partisipasi</span>
            <strong>
              {data.summary.penyetor}/{data.summary.anggota}
            </strong>
            <small>anggota sudah menyetor</small>
          </div>
        </div>

        <div className="cabor-grid">
          <section className="block">
            <div className="block__head">
              <div>
                <h3 className="block__title">Rekap per Cabang Olahraga</h3>
                <p className="block__meta">Periode setoran {bulanPendek(data.periode)}</p>
              </div>
              <span className="block__meta">{data.cabor.length} cabor</span>
            </div>
            <div className="table-wrap">
              <table className="table table--compact cabor-table">
                <thead>
                  <tr>
                    <th>Cabang</th>
                    <th>Target</th>
                    <th>Terkumpul</th>
                    <th>Progres</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.cabor.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <div className="empty-table">Belum ada data kas cabor pada periode ini.</div>
                      </td>
                    </tr>
                  ) : (
                    data.cabor.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="cabor-name">
                            {row.nama}
                            <small>
                              {row.penyetor}/{row.anggota} anggota menyetor
                            </small>
                          </div>
                        </td>
                        <td className="cell-money">{rupiah(row.target)}</td>
                        <td className="cell-money" style={{ color: 'var(--green-dark)' }}>
                          {rupiah(row.terkumpul)}
                        </td>
                        <td>
                          <div className="cabor-progress">
                            <ProgressBar
                              value={row.persen}
                              tone={row.status === 'lunas' ? 'green' : row.status === 'sebagian' ? 'blue' : 'amber'}
                              label={persen(row.persen)}
                            />
                            <span>Tunggakan {rupiah(row.tunggakan)}</span>
                          </div>
                        </td>
                        <td>
                          <StatusBadge
                            tone={row.status === 'lunas' ? 'success' : row.status === 'sebagian' ? 'warning' : 'danger'}
                          >
                            {row.status === 'lunas' ? 'Lunas' : row.status === 'sebagian' ? 'Sebagian' : 'Belum'}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="block">
            <div className="block__head">
              <div>
                <h3 className="block__title">Setoran Terbaru</h3>
                <p className="block__meta">8 transaksi terakhir</p>
              </div>
            </div>
            <div className="recent-list">
              {data.recent.length === 0 ? (
                <p className="cabor-empty">Belum ada setoran pada periode ini.</p>
              ) : (
                data.recent.map((payment, index) => (
                  <div className="recent-item" key={`${payment.nama}-${payment.tgl_bayar}-${index}`}>
                    <div className="recent-item__who">
                      <strong>{payment.nama}</strong>
                      <small>
                        {payment.divisi} · {payment.tgl_bayar.slice(0, 10)}
                      </small>
                    </div>
                    <div className="recent-item__amount">
                      <strong>{rupiah(payment.jumlah)}</strong>
                      <small>{bulanPendek(payment.periode)}</small>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
