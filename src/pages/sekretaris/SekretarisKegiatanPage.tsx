import { useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { angka, rentangPendek, rupiah } from '../../lib/format'
import {
  SekretarisEmpty,
  SekretarisHeader,
  SekretarisPage,
  SekretarisStatus,
  statusTone,
} from '../../components/sekretaris/SekretarisUI'
import {
  AcaraFormModal,
  KelolaPanitiaModal,
  PemberitahuanAcaraModal,
} from '../../components/sekretaris/KegiatanModals'
import type { SekretarisKegiatanItem } from '../../types'

export function SekretarisKegiatanPage() {
  const query = useApi(() => api.sekretarisKegiatan(), [])
  const [createOpen, setCreateOpen] = useState(false)
  const [editEvent, setEditEvent] = useState<SekretarisKegiatanItem | null>(null)
  const [panitiaEventId, setPanitiaEventId] = useState<number | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)

  const data = query.data
  const items = data?.items ?? []
  const activeEvent =
    panitiaEventId === null ? null : items.find((item) => item.id === panitiaEventId) ?? null

  const totalPanitia = items.reduce((total, item) => total + item.panitia.length, 0)
  const eventsWithPanitia = items.filter((item) => item.panitia.length > 0).length
  const finished = items.filter((item) => item.status_key === 'selesai')
  const finishedNote =
    finished.length > 0
      ? finished
          .slice(0, 2)
          .map((item) => item.nama)
          .join(' · ')
      : 'Belum ada acara selesai'

  if (query.loading && !data) return <PageLoader label="Memuat kegiatan dan kepanitiaan…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!data) return null

  return (
    <SekretarisPage className="sk-events">
      <SekretarisHeader
        title="Manajemen Kegiatan & Kepanitiaan"
        subtitle="Kelola jadwal kegiatan dan struktur panitia organisasi."
        actions={
          <Button variant="primary" icon="plus" onClick={() => setCreateOpen(true)}>
            Tambah Acara Baru
          </Button>
        }
      />

      <div className="sk-stat-grid sk-stat-grid--3">
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Total Acara</span>
          <span className="bh-stat__value">{angka(items.length)}</span>
          <span className="bh-stat__note">Kegiatan yang tercatat</span>
        </article>
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Total Kepanitiaan</span>
          <span className="bh-stat__value">{angka(totalPanitia)}</span>
          <span className="bh-stat__note">
            Penugasan pada {eventsWithPanitia} kegiatan
          </span>
        </article>
        <article className="bh-stat sk-stat">
          <span className="bh-stat__accent" />
          <span className="bh-stat__label">Acara Selesai</span>
          <span className="bh-stat__value">{angka(finished.length)}</span>
          <span className="bh-stat__note">{finishedNote}</span>
        </article>
      </div>

      <section className="bh-panel sk-event-panel">
        <div className="sk-panel__head">
          <div>
            <h2 className="sk-panel__title">Daftar Acara &amp; Kepanitiaan</h2>
            <p className="sk-panel__sub">
              Estimasi dana merupakan informasi rencana acara, bukan transaksi keuangan.
            </p>
          </div>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table sk-event-table">
            <colgroup>
              <col style={{ width: '6%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '13%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '22%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nama Acara</th>
                <th>Pelaksanaan</th>
                <th>Lokasi</th>
                <th>Estimasi Dana</th>
                <th>Panitia</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="sk-code">{item.kode}</span>
                  </td>
                  <td>
                    <p className="bh-cell-title">{item.nama}</p>
                  </td>
                  <td>{rentangPendek(item.tanggal_mulai, item.tanggal_selesai)}</td>
                  <td>{item.lokasi || '—'}</td>
                  <td>
                    <span className="sk-money-cell">{rupiah(item.estimasi_dana)}</span>
                  </td>
                  <td>{item.panitia.length} Orang</td>
                  <td>
                    <div className="sk-status-cell">
                      <SekretarisStatus tone={statusTone(item.status_key)}>
                        {item.status_key === 'berjalan' ? 'Berjalan' : item.status}
                      </SekretarisStatus>
                      <span className="sk-status-note">
                        Selesai: {item.status_key === 'selesai' ? 'Ya' : 'Tidak'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="sk-event-actions">
                      <Button
                        variant="primary"
                        onClick={() => setPanitiaEventId(item.id)}
                      >
                        Kelola Panitia
                      </Button>
                      <Button variant="outline" onClick={() => setEditEvent(item)}>
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <SekretarisEmpty>
                      Belum ada acara yang tercatat. Tambahkan acara pertama.
                    </SekretarisEmpty>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="sk-panel__foot">
          <p>
            {items.length} acara acuan · Sekretaris mengelola administrasi dan kepanitiaan.
          </p>
          <p>
            Tidak tersedia akses pencatatan kas, verifikasi RAB, atau persetujuan anggaran pada
            peran ini.
          </p>
        </div>
      </section>

      {createOpen ? (
        <AcaraFormModal
          mode="create"
          onClose={() => setCreateOpen(false)}
          onSaved={query.refetch}
        />
      ) : null}

      {editEvent ? (
        <AcaraFormModal
          mode="edit"
          event={editEvent}
          onClose={() => setEditEvent(null)}
          onSaved={query.refetch}
        />
      ) : null}

      {activeEvent ? (
        <KelolaPanitiaModal
          event={activeEvent}
          onClose={() => setPanitiaEventId(null)}
          onChanged={query.refetch}
          onShowInfo={() => setInfoOpen(true)}
        />
      ) : null}

      {infoOpen ? (
        <PemberitahuanAcaraModal
          title="Pemberitahuan Administrasi Acara"
          message="Data acara yang berasal dari acuan sistem tetap dipertahankan agar riwayat administrasi tidak terputus. Perubahan jadwal, lokasi, dan struktur panitia tetap dapat dilakukan melalui data langsung. Penghapusan acuan tidak disediakan pada ruang kerja Sekretaris."
          onClose={() => setInfoOpen(false)}
        />
      ) : null}
    </SekretarisPage>
  )
}
