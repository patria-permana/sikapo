import { useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api, apiFileUrl } from '../../lib/api'
import { tanggal } from '../../lib/format'
import {
  SekretarisEmpty,
  SekretarisHeader,
  SekretarisPage,
  SekretarisStatus,
  SekretarisToolbarButton,
  statusTone,
} from '../../components/sekretaris/SekretarisUI'
import {
  KelolaKategoriModal,
  KonfirmasiHapusArsipModal,
  PilihAcaraModal,
  PilihKategoriModal,
  PratinjauArsipModal,
  StatusArsipModal,
  UnduhLaporanArsipModal,
  UnggahArsipModal,
} from '../../components/sekretaris/ArsipModals'
import { SekretarisNoticeModal } from '../../components/sekretaris/SekretarisNoticeModal'
import type { SekretarisArsipItem } from '../../types'

const PAGE_SIZE = 5

type StatusFilter = 'semua' | 'final' | 'draft'

function statusLabel(status: string): string {
  return status === 'final' ? 'Final' : 'Draft'
}

export function SekretarisArsipPage() {
  const query = useApi(() => api.sekretarisArsip(), [])
  const data = query.data

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('semua')
  const [kategoriFilter, setKategoriFilter] = useState(0)
  const [acaraFilter, setAcaraFilter] = useState(0)
  const [page, setPage] = useState(1)

  const [uploadOpen, setUploadOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false)
  const [eventPickerOpen, setEventPickerOpen] = useState(false)
  const [manageCategoryOpen, setManageCategoryOpen] = useState(false)
  const [preview, setPreview] = useState<SekretarisArsipItem | null>(null)
  const [statusDoc, setStatusDoc] = useState<SekretarisArsipItem | null>(null)
  const [deleteDoc, setDeleteDoc] = useState<SekretarisArsipItem | null>(null)
  const [missingFile, setMissingFile] = useState<SekretarisArsipItem | null>(null)

  const items = data?.items ?? []
  const categories = data?.kategori ?? []
  const events = data?.events ?? []

  const statusScoped = useMemo(
    () =>
      items.filter((item) => {
        if (kategoriFilter && item.id_kategori !== kategoriFilter) return false
        if (acaraFilter && item.id_kegiatan !== acaraFilter) return false
        return true
      }),
    [items, kategoriFilter, acaraFilter],
  )

  const counts = useMemo(
    () => ({
      semua: statusScoped.length,
      final: statusScoped.filter((item) => item.status === 'final').length,
      draft: statusScoped.filter((item) => item.status === 'draft').length,
    }),
    [statusScoped],
  )

  const filtered = useMemo(
    () =>
      statusFilter === 'semua'
        ? statusScoped
        : statusScoped.filter((item) => item.status === statusFilter),
    [statusScoped, statusFilter],
  )

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const selectedCategory = categories.find((item) => item.id === kategoriFilter)
  const selectedEvent = events.find((item) => item.id === acaraFilter)
  const missingFiles = items.filter((item) => !item.file_available).length

  if (query.loading && !data) return <PageLoader label="Memuat arsip dokumen…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!data) return null

  const resetPage = () => setPage(1)

  const summaryLabel = [
    statusFilter === 'semua' ? 'Semua arsip' : `Status ${statusLabel(statusFilter)}`,
    selectedCategory ? `Kategori ${selectedCategory.nama}` : null,
    selectedEvent ? `Acara ${selectedEvent.nama}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const downloadDocument = (document: SekretarisArsipItem) => {
    if (!document.file_available) {
      setMissingFile(document)
      return
    }
    const fileUrl = apiFileUrl(document.path)
    if (!fileUrl) return
    window.open(fileUrl, '_blank')
  }

  const refreshArsip = () => query.refetch()

  return (
    <SekretarisPage className="sk-archives">
      <SekretarisHeader
        title="Repositori Arsip & Dokumen Organisasi"
        subtitle="Kelola dokumen, kategori, pengesahan final, dan laporan arsip organisasi."
        actionsPlacement="below"
        actions={
          <>
            <Button variant="primary" icon="plus" onClick={() => setUploadOpen(true)}>
              Unggah Berkas Baru
            </Button>
            <Button
              variant="outline"
              onClick={() => setReportOpen(true)}
            >
              Unduh Laporan Arsip (PDF/Excel)
            </Button>
          </>
        }
      />

      <section className="bh-panel sk-archive-filter">
        <div className="sk-status-filter-wrap">
          {(['semua', 'final', 'draft'] as const).map((status) => (
            <div className="sk-status-filter" key={status}>
              <button
                type="button"
                className={`sk-status-filter__button${statusFilter === status ? ' is-active' : ''}`}
                onClick={() => {
                  setStatusFilter(status)
                  resetPage()
                }}
              >
                {status === 'semua' ? 'Semua' : statusLabel(status)}
              </button>
              <span className="sk-status-filter__count">
                {status === 'semua' ? 'Total' : statusLabel(status)} {counts[status]}
              </span>
            </div>
          ))}
        </div>

        <div className="sk-filter-controls">
          <div className="sk-filter-controls__row">
            <SekretarisToolbarButton
              icon="folder"
              value={selectedCategory?.nama ?? 'Semua Kategori'}
              active={Boolean(selectedCategory)}
              onClick={() => setCategoryPickerOpen(true)}
            />
            <SekretarisToolbarButton
              icon="calendar"
              value={selectedEvent?.nama ?? 'Semua Acara'}
              active={Boolean(selectedEvent)}
              onClick={() => setEventPickerOpen(true)}
            />
            <Button variant="outline" icon="plus" onClick={() => setManageCategoryOpen(true)}>
              Kelola Kategori
            </Button>
          </div>
          <p>Filter status, kategori, dan acara dapat digabungkan.</p>
        </div>
      </section>

      <section className="bh-panel sk-archive-panel">
        <div className="sk-panel__head sk-panel__head--archive">
          <div>
            <h2 className="sk-panel__title sk-panel__title--upper">Daftar Arsip Digital</h2>
            <p className="sk-panel__sub">
              5 baris per tampilan · halaman {currentPage} dari {pageCount}. Gunakan tombol di bawah
              atau gulir tabel.
            </p>
          </div>
          <div className="sk-archive-summary">
            <span>Ringkasan:</span>
            <strong>{summaryLabel}</strong>
          </div>
        </div>

        <div className="bh-table-wrap">
          <table className="bh-table sk-archive-table">
            <colgroup>
              <col style={{ width: '8%' }} />
              <col style={{ width: '19%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '18%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>ID</th>
                <th>Judul Berkas</th>
                <th>Kategori</th>
                <th>Acara Terkait</th>
                <th>Pengunggah</th>
                <th>Tgl Unggah</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((document) => (
                <tr key={document.id}>
                  <td>
                    <span className="sk-code">{document.kode}</span>
                  </td>
                  <td>
                    <p className={`bh-cell-title${document.judul ? '' : ' is-muted'}`}>
                      {document.judul || 'Rincian berkas belum tersedia'}
                    </p>
                  </td>
                  <td>{document.kategori ?? document.jenis_label}</td>
                  <td>{document.kegiatan ?? '—'}</td>
                  <td>{document.pengunggah ?? '—'}</td>
                  <td>{document.tgl_unggah ? tanggal(document.tgl_unggah) : '—'}</td>
                  <td>
                    <SekretarisStatus tone={statusTone(document.status)}>
                      {statusLabel(document.status)}
                    </SekretarisStatus>
                  </td>
                  <td>
                    <div className="sk-archive-actions">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setStatusDoc(document)}
                      >
                        Ubah Status
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPreview(document)}
                      >
                        Pratinjau
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadDocument(document)}
                      >
                        Unduh
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteDoc(document)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <SekretarisEmpty>
                      Tidak ada dokumen yang cocok dengan filter aktif.
                    </SekretarisEmpty>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="sk-table-nav">
          <Button
            variant="primary"
            icon="download"
            onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
            disabled={currentPage >= pageCount}
          >
            Ke akhir tabel
          </Button>
          <Button
            variant="primary"
            icon="upload"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
          >
            Ke awal tabel
          </Button>
        </div>

        <div className="sk-panel__foot sk-panel__foot--line">
          <p>
            Catatan data: {items.length - missingFiles} dokumen memiliki berkas tersedia ·{' '}
            {missingFiles} metadata belum memiliki berkas asli · {items.length} total arsip.
          </p>
          <p>
            Status final menandai dokumen sudah diperiksa. Gunakan pratinjau sebelum mengubah status
            atau mengunduh berkas.
          </p>
        </div>
      </section>

      <p className="sk-page-note">
        Hanya administrasi arsip — tidak ada input maupun verifikasi transaksi keuangan.
      </p>

      {uploadOpen ? (
        <UnggahArsipModal
          categories={categories}
          events={events}
          onClose={() => setUploadOpen(false)}
          onSaved={refreshArsip}
        />
      ) : null}

      {reportOpen ? (
        <UnduhLaporanArsipModal documents={filtered} onClose={() => setReportOpen(false)} />
      ) : null}

      {categoryPickerOpen ? (
        <PilihKategoriModal
          categories={categories}
          selectedId={kategoriFilter}
          title="Filter Kategori Arsip"
          allowAll
          onSelect={(id) => {
            setKategoriFilter(id)
            resetPage()
          }}
          onClose={() => setCategoryPickerOpen(false)}
        />
      ) : null}

      {eventPickerOpen ? (
        <PilihAcaraModal
          events={events}
          selectedId={acaraFilter}
          title="Filter Acara Arsip"
          allowAll
          onSelect={(id) => {
            setAcaraFilter(id)
            resetPage()
          }}
          onClose={() => setEventPickerOpen(false)}
        />
      ) : null}

      {manageCategoryOpen ? (
        <KelolaKategoriModal
          categories={categories}
          onClose={() => setManageCategoryOpen(false)}
          onChanged={refreshArsip}
        />
      ) : null}

      {statusDoc ? (
        <StatusArsipModal
          document={statusDoc}
          onClose={() => setStatusDoc(null)}
          onSaved={refreshArsip}
        />
      ) : null}

      {preview ? <PratinjauArsipModal document={preview} onClose={() => setPreview(null)} /> : null}

      {deleteDoc ? (
        <KonfirmasiHapusArsipModal
          document={deleteDoc}
          onClose={() => setDeleteDoc(null)}
          onDeleted={refreshArsip}
        />
      ) : null}

      {missingFile ? (
        <SekretarisNoticeModal
          title="Berkas Belum Tersedia"
          onClose={() => setMissingFile(null)}
        >
          <p>
            Metadata <strong>{missingFile.kode}</strong> tersimpan, tetapi berkas asli belum
            ditemukan pada penyimpanan server. Unggah ulang dokumen untuk memulihkan akses berkas.
          </p>
          <p>Dokumen tetap dapat diubah statusnya atau dihapus dari repositori.</p>
        </SekretarisNoticeModal>
      ) : null}
    </SekretarisPage>
  )
}
