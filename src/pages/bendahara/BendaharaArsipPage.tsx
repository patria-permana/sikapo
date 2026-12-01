import { useMemo, useState } from 'react'
import { BendaharaPageHeader } from '../../components/bendahara/BendaharaPageHeader'
import { BendaharaTabs } from '../../components/bendahara/BendaharaTabs'
import { BendaharaStatus } from '../../components/bendahara/BendaharaStatus'
import {
  UnggahDokumenModal,
  type UnggahDokumenPayload,
} from '../../components/bendahara/UnggahDokumenModal'
import { PratinjauDokumenBendaharaModal } from '../../components/bendahara/PratinjauDokumenBendaharaModal'
import { SimulasiDokumenModal } from '../../components/bendahara/SimulasiDokumenModal'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { toArsipItem } from '../../lib/bendahara'
import { useToast } from '../../context/ToastContext'
import { angka, rupiah, tanggal } from '../../lib/format'
import {
  reportPresets,
  reportTypes,
  type ArsipItem,
  type ReportType,
} from '../../data/bendahara'

type ArsipTab = 'arsip' | 'generator'

export function BendaharaArsipPage() {
  const { toast } = useToast()
  const docsQuery = useApi(() => api.dokumenKeuangan(), [])
  const [tab, setTab] = useState<ArsipTab>('arsip')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [previewDoc, setPreviewDoc] = useState<ArsipItem | null>(null)
  const [simulasiOpen, setSimulasiOpen] = useState(false)
  const [simulasiNote, setSimulasiNote] = useState<string | undefined>(undefined)
  const [reportType, setReportType] = useState<ReportType>('kas')
  const [presetId, setPresetId] = useState('nov')
  const [statusBusyId, setStatusBusyId] = useState<number | null>(null)

  const items = useMemo(
    () => docsQuery.data?.items.map(toArsipItem) ?? [],
    [docsQuery.data],
  )

  const selectedReport = reportTypes.find((report) => report.id === reportType) ?? reportTypes[0]
  const selectedPreset =
    reportPresets.find((preset) => preset.id === presetId) ?? reportPresets[0]

  const reportQuery = useApi(
    () => api.laporanBendahara(reportType, selectedPreset.mulai, selectedPreset.selesai),
    [tab, reportType, presetId],
    { enabled: tab === 'generator' },
  )
  const report = reportQuery.data

  const openSimulasi = (note?: string) => {
    setSimulasiNote(note)
    setSimulasiOpen(true)
  }

  const toggleStatus = async (doc: ArsipItem) => {
    const next = doc.status === 'final' ? 'draft' : 'final'
    setStatusBusyId(doc.id)
    try {
      await api.updateDokumenStatus(doc.id, next)
      toast(
        `${doc.kode} ditandai sebagai ${next === 'final' ? 'Final' : 'Draft'}.`,
        next === 'final' ? 'success' : 'info',
      )
      docsQuery.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Status dokumen belum dapat diubah.',
        'error',
      )
    } finally {
      setStatusBusyId(null)
    }
  }

  const handleUpload = async (payload: UnggahDokumenPayload) => {
    const created = await api.uploadDokumen(payload)
    setUploadOpen(false)
    toast(`${created.kode} ditambahkan ke arsip keuangan.`, 'success')
    docsQuery.refetch()
  }

  const exportReport = () => {
    openSimulasi(
      `Ekspor ${selectedReport.title} untuk ${selectedPreset.range} masih berupa simulasi. Pratinjau data sudah diambil dari basis data SIKAPO.`,
    )
  }

  if (!docsQuery.data && docsQuery.loading) {
    return (
      <div className="bh-page">
        <PageLoader label="Memuat arsip keuangan…" />
      </div>
    )
  }

  if (!docsQuery.data && docsQuery.error) {
    return (
      <div className="bh-page">
        <BendaharaPageHeader
          title="Arsip Keuangan & Pelaporan"
          subtitle="Kelola dokumen LPJ keuangan dan cetak laporan resmi organisasi."
        />
        <ErrorState message={docsQuery.error} onRetry={docsQuery.refetch} />
      </div>
    )
  }

  return (
    <div className="bh-page">
      <BendaharaPageHeader
        title="Arsip Keuangan & Pelaporan"
        subtitle="Kelola dokumen LPJ keuangan dan cetak laporan resmi organisasi."
      />

      <BendaharaTabs
        variant="underline"
        active={tab}
        onChange={(id) => setTab(id as ArsipTab)}
        ariaLabel="Bagian arsip dan laporan"
        className="bh-arsip-tabs"
        items={[
          { id: 'arsip', label: 'Arsip Dokumen Keuangan' },
          { id: 'generator', label: 'Generator Laporan Keuangan' },
        ]}
      />

      {tab === 'arsip' ? (
        <>
          <section className="bh-arsip-section">
            <div className="bh-section-head">
              <div>
                <h2 className="bh-section-head__title">Dokumen keuangan</h2>
                <p className="bh-section-head__sub">
                  LPJ, rekap RAB final, dan laporan keuangan organisasi.
                </p>
              </div>
              <Button
                variant="primary"
                icon="plus"
                className="bh-arsip-upload"
                onClick={() => setUploadOpen(true)}
              >
                Unggah Dokumen Keuangan
              </Button>
            </div>

            <div className="bh-panel bh-arsip-panel">
              <div className="bh-table-wrap">
                <table className="bh-table bh-arsip__table">
                  <colgroup>
                    <col style={{ width: '9%' }} />
                    <col style={{ width: '40%' }} />
                    <col style={{ width: '13%' }} />
                    <col style={{ width: '10%' }} />
                    <col style={{ width: '28%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>ID Berkas</th>
                      <th>Nama Dokumen</th>
                      <th>Kategori</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <div className="bh-empty">Belum ada dokumen keuangan terarsip.</div>
                        </td>
                      </tr>
                    ) : (
                      items.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <div className="bh-cell-code">{doc.kode}</div>
                          </td>
                          <td>
                            <div className="bh-cell-title">{doc.judul}</div>
                            <div className="bh-cell-sub">{doc.sub}</div>
                          </td>
                          <td>
                            <BendaharaStatus tone="purple">{doc.kategori}</BendaharaStatus>
                          </td>
                          <td>
                            <BendaharaStatus tone={doc.status === 'final' ? 'green' : 'amber'}>
                              {doc.status === 'final' ? 'Final' : 'Draft'}
                            </BendaharaStatus>
                          </td>
                          <td>
                            <div className="bh-arsip-actions">
                              <div className="bh-arsip-action">
                                <Button
                                  variant="outline"
                                  size="xs"
                                  onClick={() => void toggleStatus(doc)}
                                  disabled={statusBusyId === doc.id}
                                >
                                  {statusBusyId === doc.id ? 'Menyimpan…' : 'Ubah status'}
                                </Button>
                                <small>Final / Draft</small>
                              </div>
                              <div className="bh-arsip-action">
                                <Button
                                  variant="outline"
                                  size="xs"
                                  onClick={() => setPreviewDoc(doc)}
                                >
                                  Pratinjau
                                </Button>
                                <small>{doc.fileUrl ? 'Berkas asli' : 'PDF · simulasi'}</small>
                              </div>
                              <div className="bh-arsip-action">
                                <Button
                                  variant="outline"
                                  size="xs"
                                  onClick={() => {
                                    if (doc.fileUrl) {
                                      window.open(doc.fileUrl, '_blank', 'noopener,noreferrer')
                                    } else {
                                      openSimulasi(
                                        `Berkas ${doc.kode} — ${doc.judul} belum tersedia di server.`,
                                      )
                                    }
                                  }}
                                >
                                  Unduh
                                </Button>
                                <small>{doc.fileUrl ? 'Berkas asli' : 'Simulasi'}</small>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <div className="bh-guide" aria-hidden="true" />
        </>
      ) : (
        <section className="bh-generator">
          <div className="bh-section-head">
            <div>
              <h2 className="bh-section-head__title">Generator laporan keuangan</h2>
              <p className="bh-section-head__sub">
                Pilih jenis laporan dan rentang tanggal, lalu tinjau pratinjau data sebelum
                ekspor.
              </p>
            </div>
          </div>

          <div className="bh-report-types">
            {reportTypes.map((reportItem) => (
              <button
                key={reportItem.id}
                type="button"
                className={`bh-report-type${reportItem.id === reportType ? ' is-active' : ''}`}
                onClick={() => setReportType(reportItem.id)}
              >
                <span className="bh-report-type__title">{reportItem.title}</span>
                <span className="bh-report-type__desc">{reportItem.desc}</span>
              </button>
            ))}
          </div>

          <div className="bh-generator__controls">
            <div className="bh-field bh-field--inline">
              <span className="bh-label">Rentang tanggal</span>
              <span className="bh-date-range">
                <span>{selectedPreset.range}</span>
              </span>
            </div>
            <div className="bh-generator__presets">
              {reportPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`bh-quick-toggle${preset.id === presetId ? ' is-active' : ''}`}
                  onClick={() => setPresetId(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bh-panel bh-report-preview">
            <div className="bh-kas__head">
              <h2 className="bh-panel__title">Pratinjau laporan</h2>
              <p className="bh-panel__sub">
                {selectedReport.title} · {selectedPreset.range}
              </p>
            </div>

            <div className="bh-table-wrap">
              {reportQuery.loading ? (
                <div className="bh-empty">Memuat data laporan…</div>
              ) : reportQuery.error ? (
                <ErrorState message={reportQuery.error} onRetry={reportQuery.refetch} />
              ) : reportType === 'kas' && report?.jenis === 'kas' ? (
                <table className="bh-table bh-report-table">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Keterangan</th>
                      <th>Jenis</th>
                      <th>Nominal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((item) => (
                      <tr key={`${item.kode}-${item.tanggal}`}>
                        <td>{tanggal(item.tanggal)}</td>
                        <td>
                          <div className="bh-cell-title">{item.keterangan}</div>
                          <div className="bh-cell-sub">{item.kode}</div>
                        </td>
                        <td>
                          <BendaharaStatus
                            tone={item.jenis === 'masuk' ? 'green' : 'red'}
                            small
                          >
                            {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                          </BendaharaStatus>
                        </td>
                        <td className={item.jenis === 'masuk' ? 'bh-cash-in' : 'bh-cash-out'}>
                          {rupiah(item.nominal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}

              {reportType === 'realisasi' && report?.jenis === 'realisasi' ? (
                <table className="bh-table bh-report-table">
                  <thead>
                    <tr>
                      <th>Kegiatan</th>
                      <th>Rencana</th>
                      <th>Realisasi</th>
                      <th>Sisa</th>
                      <th>Realisasi %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((row) => (
                      <tr key={row.kegiatan}>
                        <td>
                          <div className="bh-cell-title">{row.kegiatan}</div>
                        </td>
                        <td>{rupiah(row.rencana)}</td>
                        <td className="bh-cell-strong">{rupiah(row.realisasi)}</td>
                        <td>{rupiah(row.sisa)}</td>
                        <td>{angka(row.persen)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}

              {reportType === 'cabor' && report?.jenis === 'cabor' ? (
                <table className="bh-table bh-report-table">
                  <thead>
                    <tr>
                      <th>Cabor</th>
                      <th>Koordinator</th>
                      <th>Terkumpul</th>
                      <th>Target</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.rows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <div className="bh-cell-title">
                            Cabor {row.nama === 'Voli' ? 'Bola Voli' : row.nama}
                          </div>
                        </td>
                        <td>{row.koordinator}</td>
                        <td className="bh-cell-strong">{rupiah(row.terkumpul)}</td>
                        <td>{rupiah(row.target)}</td>
                        <td>
                          <BendaharaStatus
                            tone={row.status === 'lunas' ? 'green' : 'amber'}
                            small
                          >
                            {row.status === 'lunas' ? 'Lunas' : 'Kurang'}
                          </BendaharaStatus>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </div>

            <div className="bh-report-preview__foot">
              {reportType === 'kas' && report?.jenis === 'kas' ? (
                <span>
                  Pemasukan {rupiah(report.totals.masuk)} · pengeluaran{' '}
                  {rupiah(report.totals.keluar)}
                </span>
              ) : null}
              {reportType === 'realisasi' && report?.jenis === 'realisasi' ? (
                <span>
                  Rencana {rupiah(report.totals.rencana)} · realisasi{' '}
                  {rupiah(report.totals.realisasi)}
                </span>
              ) : null}
              {reportType === 'cabor' && report?.jenis === 'cabor' ? (
                <span>
                  Terkumpul {rupiah(report.totals.terkumpul)} · tunggakan{' '}
                  {rupiah(report.totals.tunggakan)}
                </span>
              ) : null}
              <span className="bh-report-preview__hint">Ekspor simulasi · data basis data</span>
            </div>
          </div>

          <div className="bh-generator__actions">
            <span className="bh-generator__note">
              Pratinjau data diambil langsung dari basis data SIKAPO.
            </span>
            <div className="bh-generator__buttons">
              <Button variant="primary" icon="download" onClick={exportReport}>
                Export PDF Resmi
              </Button>
              <Button variant="outline" icon="download" onClick={exportReport}>
                Export Excel (.xlsx)
              </Button>
            </div>
          </div>
        </section>
      )}

      {uploadOpen ? (
        <UnggahDokumenModal
          onClose={() => setUploadOpen(false)}
          onSave={handleUpload}
        />
      ) : null}

      {previewDoc ? (
        <PratinjauDokumenBendaharaModal
          doc={previewDoc}
          onClose={() => setPreviewDoc(null)}
          onSimulate={() =>
            openSimulasi(
              `Berkas ${previewDoc.kode} — ${previewDoc.judul} belum tersedia di server.`,
            )
          }
        />
      ) : null}

      {simulasiOpen ? (
        <SimulasiDokumenModal note={simulasiNote} onClose={() => setSimulasiOpen(false)} />
      ) : null}
    </div>
  )
}
