import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { Icon } from '../../components/Icon'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { angka, bulanPanjang, persen, rentangPendek } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import {
  SekretarisEmpty,
  SekretarisHeader,
  SekretarisPage,
  SekretarisStatus,
  statusTone,
} from '../../components/sekretaris/SekretarisUI'
import { TambahAnggotaSekretarisModal } from '../../components/sekretaris/SekretarisMemberModals'
import { UnggahArsipModal, PratinjauArsipModal, StatusArsipModal } from '../../components/sekretaris/ArsipModals'
import type { SekretarisArsipItem } from '../../types'

function eventStatusLabel(status: string | null | undefined): { label: string; tone: 'green' | 'amber' | 'neutral' | 'blue' } {
  switch (status) {
    case 'selesai':
      return { label: 'Selesai', tone: 'green' }
    case 'berjalan':
      return { label: 'Berjalan', tone: 'amber' }
    case 'terjadwal':
      return { label: 'Terjadwal', tone: 'neutral' }
    default:
      return { label: 'Arsip umum', tone: 'blue' }
  }
}

export function SekretarisOverviewPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const query = useApi(() => api.sekretarisOverview(), [])
  const membersQuery = useApi(() => api.sekretarisAnggota(), [])
  const arsipQuery = useApi(() => api.sekretarisArsip(), [])

  const [memberOpen, setMemberOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [preview, setPreview] = useState<SekretarisArsipItem | null>(null)
  const [statusDoc, setStatusDoc] = useState<SekretarisArsipItem | null>(null)

  const data = query.data
  const memberData = membersQuery.data
  const arsipData = arsipQuery.data

  const refreshAll = () => {
    query.refetch()
    membersQuery.refetch()
    arsipQuery.refetch()
  }

  if (query.loading && !data) return <PageLoader label="Memuat dashboard Sekretaris…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!data) return null

  const { stats, drafts, attendance_by_cabor: attendance, agenda } = data
  const chartRows = attendance
    .filter((row) => row.total > 0)
    .sort((a, b) => b.persen - a.persen || b.anggota - a.anggota)

  const openUpload = () => {
    if (!arsipQuery.data) {
      toast('Data referensi arsip belum siap. Coba beberapa saat lagi.', 'error')
      return
    }
    setUploadOpen(true)
  }

  const openMember = () => {
    if (!memberData) {
      toast('Data referensi anggota belum siap. Coba beberapa saat lagi.', 'error')
      return
    }
    setMemberOpen(true)
  }

  return (
    <SekretarisPage className="sk-overview">
      <SekretarisHeader
        title="Dashboard"
        subtitle="Ringkasan data keanggotaan, kelengkapan arsip dokumen, jadwal acara, dan absensi latihan."
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={openUpload}>
              Unggah Berkas
            </Button>
            <Button variant="outline" icon="plus" onClick={openMember}>
              Tambah Anggota
            </Button>
          </>
        }
      />

      <div className="sk-stat-grid">
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Anggota Aktif</span>
          <span className="bh-stat__value">{angka(stats.total_anggota)}</span>
          <span className="bh-stat__note">
            Dari {angka(stats.total_anggota_all)} total anggota ({angka(stats.anggota_nonaktif)}{' '}
            nonaktif)
          </span>
        </article>
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Total Arsip Dokumen</span>
          <span className="bh-stat__value">{angka(stats.total_arsip)}</span>
          <span className="bh-stat__note">
            {angka(stats.arsip_final)} Final · {angka(stats.total_kategori)} kategori arsip
          </span>
        </article>
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent bh-stat__accent--amber" />
          <span className="bh-stat__label">Dokumen Status Draft</span>
          <span className="bh-stat__value">{angka(stats.arsip_draft)}</span>
          <span className="bh-stat__note">
            Termasuk {angka(stats.draft_lpj_selesai)} LPJ acara selesai
          </span>
        </article>
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Rata-rata Absensi</span>
          <span className="bh-stat__value">{persen(stats.avg_absensi)}</span>
          <span className="bh-stat__note">
            Kehadiran latihan rutin {stats.bulan_label}
          </span>
        </article>
      </div>

      <section className="bh-panel sk-draft-panel">
        <div className="sk-panel__head sk-panel__head--draft">
          <div>
            <h2 className="sk-panel__title sk-panel__title--upper">
              Dokumen draft &amp; kelengkapan arsip acara
            </h2>
            <p className="sk-panel__sub">
              Periksa kelengkapan dokumen dan sahkan menjadi final setelah ditinjau.
            </p>
          </div>
          <button
            type="button"
            className="sk-text-link"
            onClick={() => navigate('/sekretaris/arsip')}
          >
            Lihat semua arsip
            <Icon name="arrow-up-right" size={14} />
          </button>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table sk-table sk-draft-table">
            <colgroup>
              <col style={{ width: '7%' }} />
              <col style={{ width: '21%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '23%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>ID Berkas</th>
                <th>Judul Berkas</th>
                <th>Kategori</th>
                <th>Acara Terkait</th>
                <th>Pengunggah</th>
                <th>Status</th>
                <th>Aksi Cepat</th>
              </tr>
            </thead>
            <tbody>
              {drafts.slice(0, 4).map((doc) => {
                const eventMeta = eventStatusLabel(doc.kegiatan_status)
                return (
                  <tr key={doc.id}>
                    <td>
                      <span className="sk-code">{doc.kode}</span>
                    </td>
                    <td>
                      <p className="bh-cell-title">{doc.judul}</p>
                    </td>
                    <td>{doc.kategori ?? doc.jenis_label}</td>
                    <td>
                      <p className="sk-cell-main">{doc.kegiatan ?? 'Arsip umum'}</p>
                      <span className={`sk-cell-sub sk-cell-sub--${eventMeta.tone}`}>
                        {eventMeta.label}
                      </span>
                    </td>
                    <td>{doc.pengunggah ?? '—'}</td>
                    <td>
                      <SekretarisStatus tone="amber">Draft</SekretarisStatus>
                    </td>
                    <td>
                      <div className="sk-quick-actions">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setStatusDoc(doc)}
                        >
                          Sahkan Final
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPreview(doc)}
                        >
                          Pratinjau
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {drafts.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <SekretarisEmpty>
                      Tidak ada dokumen draft. Seluruh arsip sudah berstatus final.
                    </SekretarisEmpty>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <div className="sk-overview-grid">
        <section className="bh-panel sk-chart-panel">
          <div className="sk-panel__head">
            <div>
              <h2 className="sk-panel__title">Persentase Kehadiran Latihan per Cabor</h2>
              <p className="sk-panel__sub">
                {bulanPanjang(stats.bulan)} · persentase dibulatkan
              </p>
            </div>
          </div>
          <div className="sk-bar-scale">
            <span>0%</span>
            <span>100%</span>
          </div>
          <div className="sk-bar-list">
            {chartRows.map((row) => {
              const label = row.nama === 'Voli' ? 'Bola Voli' : row.nama
              return (
                <div className="sk-bar-row" key={row.id}>
                  <div className="sk-bar-row__label">
                    <strong>Cabor {label}</strong>
                    <small>{row.anggota} anggota</small>
                  </div>
                  <div className="sk-bar-row__track">
                    <span
                      className="sk-bar-row__fill"
                      style={{ width: `${Math.max(row.persen, 2)}%` }}
                    />
                  </div>
                  <strong className="sk-bar-row__value">{persen(row.persen)}</strong>
                </div>
              )
            })}
            {chartRows.length === 0 ? (
              <SekretarisEmpty>Belum ada sesi latihan pada periode ini.</SekretarisEmpty>
            ) : null}
          </div>
          <div className="sk-panel__foot sk-panel__foot--line">
            Sumber rekap: Koordinator Cabor
          </div>
        </section>

        <section className="bh-panel sk-agenda-panel">
          <div className="sk-panel__head">
            <div>
              <h2 className="sk-panel__title">Agenda Kegiatan &amp; Status Kepanitiaan</h2>
              <p className="sk-panel__sub">
                {agenda.length} kegiatan organisasi · periode{' '}
                {agenda[0] ? agenda[0].tanggal_mulai.slice(0, 4) : new Date().getFullYear()}
              </p>
            </div>
          </div>
          <div className="sk-agenda-list">
            {agenda.map((item) => (
              <div className="sk-agenda-row" key={item.id}>
                <div>
                  <strong>{item.nama}</strong>
                  <p>
                    {rentangPendek(item.tanggal_mulai, item.tanggal_selesai)} · {item.panitia}{' '}
                    Panitia
                  </p>
                </div>
                <SekretarisStatus tone={statusTone(item.status_key)}>
                  {item.status}
                </SekretarisStatus>
              </div>
            ))}
            {agenda.length === 0 ? (
              <SekretarisEmpty>Belum ada agenda acara.</SekretarisEmpty>
            ) : null}
          </div>
        </section>
      </div>

      {memberOpen && memberData ? (
        <TambahAnggotaSekretarisModal
          divisi={memberData.divisi}
          jabatan={memberData.jabatan}
          peranOptions={memberData.peran_options}
          onClose={() => setMemberOpen(false)}
          onSaved={refreshAll}
        />
      ) : null}

      {uploadOpen && arsipData ? (
        <UnggahArsipModal
          categories={arsipData.kategori}
          events={arsipData.events}
          onClose={() => setUploadOpen(false)}
          onSaved={refreshAll}
        />
      ) : null}

      {statusDoc ? (
        <StatusArsipModal
          document={statusDoc}
          onClose={() => setStatusDoc(null)}
          onSaved={refreshAll}
        />
      ) : null}

      {preview ? <PratinjauArsipModal document={preview} onClose={() => setPreview(null)} /> : null}
    </SekretarisPage>
  )
}
