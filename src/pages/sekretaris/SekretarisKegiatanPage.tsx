import { useState } from 'react'
import { Button } from '../../components/Button'
import { PageLoader, ErrorState } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { rupiah, rentangPendek } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import {
  KelolaPanitiaModal,
  TambahAcaraModal,
  type AcaraDraft,
} from '../../components/sekretaris/KegiatanModals'
import type { SekretarisKegiatanItem } from '../../types'

const STATUS_TONE: Record<string, 'green' | 'amber' | 'neutral'> = {
  selesai: 'green',
  berjalan: 'amber',
  terjadwal: 'neutral',
}

function statusLabel(item: SekretarisKegiatanItem): string {
  return item.status_key === 'berjalan' ? 'Berjalan' : item.status
}

type AcaraModalState =
  | { mode: 'create' }
  | { mode: 'edit'; item: SekretarisKegiatanItem }
  | null

export function SekretarisKegiatanPage() {
  const { toast } = useToast()
  const query = useApi(() => api.sekretarisKegiatan(), [])

  const [acaraModal, setAcaraModal] = useState<AcaraModalState>(null)
  const [panitiaEventId, setPanitiaEventId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  const items = query.data?.items ?? []
  const activeEvent =
    panitiaEventId === null
      ? null
      : items.find((item) => item.id === panitiaEventId) ?? null

  const totalPanitia = items.reduce((total, item) => total + item.panitia.length, 0)
  const eventsWithPanitia = items.filter((item) => item.panitia.length > 0).length
  const selesaiItems = items.filter((item) => item.status_key === 'selesai')
  const selesaiNote =
    selesaiItems.length > 0
      ? selesaiItems
          .slice(0, 2)
          .map((item) => item.nama)
          .join(' · ')
      : 'Belum ada acara selesai'

  const openCreate = () => {
    setFormError('')
    setAcaraModal({ mode: 'create' })
  }

  const openEdit = (item: SekretarisKegiatanItem) => {
    setFormError('')
    setAcaraModal({ mode: 'edit', item })
  }

  const closeAcara = () => {
    if (busy) return
    setAcaraModal(null)
    setFormError('')
  }

  const handleSaveAcara = async (draft: AcaraDraft) => {
    if (!acaraModal) return

    setBusy(true)
    setFormError('')
    try {
      const tanggal = draft.tanggal_mulai
      const original = acaraModal.mode === 'edit' ? acaraModal.item : null
      const tanggalSelesai =
        original && original.tanggal_mulai === tanggal && original.tanggal_selesai
          ? original.tanggal_selesai
          : tanggal

      const payload = {
        nama_kegiatan: draft.nama_kegiatan,
        lokasi: draft.lokasi,
        estimasi_dana: Number(draft.estimasi_dana || 0),
        tanggal_mulai: tanggal,
        tanggal_selesai: tanggalSelesai,
        status: draft.status,
      }

      if (acaraModal.mode === 'edit') {
        await api.updateKegiatan({ ...payload, id: acaraModal.item.id })
        toast('Acara berhasil diperbarui.', 'success')
      } else {
        await api.createKegiatan(payload)
        toast('Acara baru berhasil dibuat.', 'success')
      }

      setAcaraModal(null)
      query.refetch()
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Gagal menyimpan acara.',
      )
    } finally {
      setBusy(false)
    }
  }

  if (query.loading && !query.data) return <PageLoader label="Memuat kegiatan…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!query.data) return null

  return (
    <div className="sk-kegiatan">
      <header className="sk-head">
        <div className="sk-head__main">
          <h1 className="sk-head__title">Manajemen Kegiatan &amp; Kepanitiaan</h1>
          <p className="sk-head__sub">
            Kelola jadwal kegiatan dan struktur panitia organisasi.
          </p>
        </div>
        <div className="sk-head__actions">
          <Button variant="primary" icon="plus" onClick={openCreate}>
            Tambah Acara Baru
          </Button>
        </div>
      </header>

      <div className="sk-stat-grid">
        <article className="sk-stat">
          <span className="sk-stat__label">Total Acara</span>
          <span className="sk-stat__accent" />
          <span className="sk-stat__value">{items.length}</span>
          <span className="sk-stat__note">Kegiatan yang tercatat</span>
        </article>
        <article className="sk-stat">
          <span className="sk-stat__label">Total Kepanitiaan</span>
          <span className="sk-stat__accent" />
          <span className="sk-stat__value">{totalPanitia}</span>
          <span className="sk-stat__note">
            Penugasan pada {eventsWithPanitia} kegiatan
          </span>
        </article>
        <article className="sk-stat">
          <span className="sk-stat__label">Acara Selesai</span>
          <span className="sk-stat__accent" />
          <span className="sk-stat__value">{selesaiItems.length}</span>
          <span className="sk-stat__note">{selesaiNote}</span>
        </article>
      </div>

      <section className="bh-panel sk-panel">
        <div className="sk-panel__head">
          <h2 className="sk-panel__title">Daftar Acara &amp; Kepanitiaan</h2>
          <p className="sk-panel__sub">
            Estimasi dana merupakan informasi rencana acara, bukan transaksi keuangan.
          </p>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table sk-table">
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
                  <td className="sk-cell-id">{item.kode}</td>
                  <td>
                    <p className="bh-cell-title">{item.nama}</p>
                  </td>
                  <td className="sk-cell-nowrap">
                    {rentangPendek(item.tanggal_mulai, item.tanggal_selesai)}
                  </td>
                  <td>{item.lokasi || '—'}</td>
                  <td className="sk-cell-strong">{rupiah(item.estimasi_dana)}</td>
                  <td className="sk-cell-nowrap">{item.panitia.length} Orang</td>
                  <td>
                    <div className="sk-status-cell">
                      <span
                        className={`bh-status bh-status--${
                          STATUS_TONE[item.status_key] ?? 'neutral'
                        }`}
                      >
                        {statusLabel(item)}
                      </span>
                      <span className="sk-status-note">
                        Selesai: {item.status_key === 'selesai' ? 'Ya' : 'Tidak'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="sk-row-actions">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setPanitiaEventId(item.id)}
                      >
                        Kelola Panitia
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="bh-empty">
                    Belum ada acara yang tercatat.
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
            Tidak tersedia akses pencatatan kas, verifikasi RAB, atau persetujuan anggaran
            pada peran ini.
          </p>
        </div>
      </section>

      {acaraModal ? (
        <TambahAcaraModal
          mode={acaraModal.mode}
          initial={acaraModal.mode === 'edit' ? acaraModal.item : null}
          onClose={closeAcara}
          onSave={handleSaveAcara}
          busy={busy}
          error={formError}
        />
      ) : null}

      {activeEvent ? (
        <KelolaPanitiaModal
          event={activeEvent}
          onClose={() => setPanitiaEventId(null)}
          onChanged={() => {
            query.refetch()
          }}
        />
      ) : null}
    </div>
  )
}
