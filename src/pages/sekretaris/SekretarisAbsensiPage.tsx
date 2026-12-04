import { useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { bulanPanjang } from '../../lib/format'
import {
  SekretarisEmpty,
  SekretarisHeader,
  SekretarisPage,
} from '../../components/sekretaris/SekretarisUI'
import { EksporAbsensiModal, RincianAbsensiModal } from '../../components/sekretaris/AbsensiModals'
import type { SekretarisCaborRekap } from '../../types'

function caborLabel(name: string): string {
  return name === 'Voli' ? 'Bola Voli' : name
}

function percentLabel(value: number): string {
  return `${value.toFixed(1).replace('.', ',')}%`
}

export function SekretarisAbsensiPage() {
  const [bulan, setBulan] = useState('')
  const query = useApi(() => api.sekretarisAbsensi(bulan || undefined), [bulan])
  const [caborFilter, setCaborFilter] = useState('semua')
  const [detail, setDetail] = useState<SekretarisCaborRekap | null>(null)
  const [exportOpen, setExportOpen] = useState(false)

  const data = query.data
  const caborRows = data?.cabor ?? []
  const filteredCabor = useMemo(
    () =>
      caborFilter === 'semua'
        ? caborRows
        : caborRows.filter((item) => item.nama === caborFilter),
    [caborRows, caborFilter],
  )

  if (query.loading && !data) return <PageLoader label="Memuat rekap absensi…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!data) return null

  const activeMembers = filteredCabor.reduce((total, item) => total + item.anggota, 0)
  const meetings = filteredCabor.reduce((max, item) => Math.max(max, item.pertemuan), 0)
  const totalCabor = filteredCabor.length
  const selectedMonth = data.bulan
  const exportData = { ...data, cabor: filteredCabor }

  return (
    <SekretarisPage className="sk-attendance">
      <SekretarisHeader
        title="Rekapitulasi Absensi Latihan Cabor"
        subtitle="Pemantauan kehadiran anggota pada jadwal latihan rutin (diinput oleh Koordinator Cabor)."
        actions={
          <Button variant="primary" onClick={() => setExportOpen(true)}>
            Export Rekap Absensi (PDF/Excel)
          </Button>
        }
      />

      <section className="bh-panel sk-attendance-filter">
        <div className="sk-attendance-filter__fields">
          <label className="sk-filter-field sk-filter-field--cabor">
            <span>Pilih Cabang Olahraga</span>
            <select
              value={caborFilter}
              onChange={(event) => {
                setCaborFilter(event.target.value)
                setDetail(null)
              }}
            >
              <option value="semua">Semua Cabor</option>
              {caborRows.map((item) => (
                <option key={item.id} value={item.nama}>
                  Cabor {caborLabel(item.nama)}
                </option>
              ))}
            </select>
          </label>

          <label className="sk-filter-field sk-filter-field--month">
            <span>Bulan</span>
            <select
              value={bulan || selectedMonth}
              onChange={(event) => {
                setBulan(event.target.value)
                setCaborFilter('semua')
              }}
            >
              {(data.bulan_options ?? []).map((option) => (
                <option key={option} value={option}>
                  {bulanPanjang(option)}
                </option>
              ))}
              {data.bulan_options.includes(data.bulan) ? null : (
                <option value={data.bulan}>{bulanPanjang(data.bulan)}</option>
              )}
            </select>
          </label>
        </div>
        <div className="sk-attendance-filter__mode">
          <span className="sk-readonly-badge">Mode baca</span>
          <small>Dikelola Koordinator Cabor</small>
        </div>
      </section>

      <section className="bh-panel sk-attendance-panel">
        <div className="sk-panel__head">
          <div>
            <h2 className="sk-panel__title sk-panel__title--upper">
              Rekapitulasi Kehadiran · {bulanPanjang(selectedMonth)}
            </h2>
            <p className="sk-panel__sub">
              {totalCabor} cabor · {activeMembers} anggota aktif · {meetings} pertemuan latihan per
              cabor
            </p>
          </div>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table sk-attendance-table">
            <colgroup>
              <col style={{ width: '16%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '16%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>Cabang Olahraga</th>
                <th>Koordinator Cabor</th>
                <th>Pertemuan</th>
                <th>Anggota Aktif</th>
                <th>Hadir</th>
                <th>Izin / Sakit</th>
                <th>Alpa</th>
                <th>Kehadiran</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredCabor.map((item) => (
                <tr key={item.id}>
                  <td>
                    <p className="bh-cell-title">Cabor {caborLabel(item.nama)}</p>
                  </td>
                  <td>{item.koordinator || 'Belum ditentukan'}</td>
                  <td>{item.pertemuan} Pertemuan</td>
                  <td>{item.anggota} Anggota</td>
                  <td>{item.hadir}</td>
                  <td>
                    {item.izin} / {item.sakit}
                  </td>
                  <td>{item.alpa}</td>
                  <td>
                    <span className="sk-percent">{percentLabel(item.persen)}</span>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      iconRight="arrow-up-right"
                      className="sk-attendance-detail-btn"
                      onClick={() => setDetail(item)}
                    >
                      Detail per Anggota
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredCabor.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <SekretarisEmpty>
                      Belum ada rekap absensi untuk filter yang dipilih.
                    </SekretarisEmpty>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="sk-panel__foot sk-panel__foot--line">
          Hadir, Izin, Sakit, dan Alpa adalah akumulasi kehadiran selama {meetings} pertemuan.
        </div>
      </section>

      <section className="bh-panel sk-readonly-note">
        <h2>Pemantauan &amp; laporan administrasi</h2>
        <p>
          Sekretaris dapat meninjau rekap dan mengekspor laporan. Pencatatan kehadiran dilakukan
          oleh Koordinator Cabor, bukan Sekretaris.
        </p>
      </section>

      {detail ? (
        <RincianAbsensiModal
          cabor={detail}
          rekap={data.rekap}
          bulan={data.bulan}
          onClose={() => setDetail(null)}
        />
      ) : null}

      {exportOpen ? (
        <EksporAbsensiModal data={exportData} onClose={() => setExportOpen(false)} />
      ) : null}
    </SekretarisPage>
  )
}
