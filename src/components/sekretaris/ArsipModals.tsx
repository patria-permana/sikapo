import { useRef, useState, type FormEvent } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { useToast } from '../../context/ToastContext'
import { api, apiFileUrl } from '../../lib/api'
import { fileSize, tanggal, tanggalWaktu } from '../../lib/format'
import { downloadCsv } from '../../lib/csv'
import { openPrintDocument, reportTable } from '../../lib/printReport'
import { statusTone, SekretarisStatus } from './SekretarisUI'
import { SekretarisNoticeModal } from './SekretarisNoticeModal'
import type {
  SekretarisArsipEvent,
  SekretarisArsipItem,
  SekretarisKategori,
} from '../../types'

const JENIS_OPTIONS = [
  { value: 'proposal', label: 'Proposal' },
  { value: 'notulen', label: 'Notulen' },
  { value: 'lpj', label: 'LPJ' },
  { value: 'surat_masuk', label: 'Surat Masuk' },
  { value: 'surat_keluar', label: 'Surat Keluar' },
  { value: 'sk', label: 'SK & Surat Keputusan' },
  { value: 'dokumentasi', label: 'Dokumentasi' },
  { value: 'laporan_keuangan', label: 'Laporan Keuangan' },
  { value: 'bukti_transaksi', label: 'Bukti Transaksi' },
  { value: 'lainnya', label: 'Lainnya' },
]

function fileExtension(path: string): string {
  const clean = path.split('?')[0] ?? ''
  const index = clean.lastIndexOf('.')
  return index >= 0 ? clean.slice(index + 1).toLowerCase() : ''
}

function statusLabel(status: string): string {
  return status === 'final' ? 'Final' : 'Draft'
}

export function StatusArsipModal({
  document,
  onClose,
  onSaved,
}: {
  document: SekretarisArsipItem
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const target = document.status === 'final' ? 'draft' : 'final'

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      await api.updateArsipStatus(document.id, target)
      toast(`Status ${document.kode} diubah menjadi ${statusLabel(target)}.`, 'success')
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status dokumen.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Konfirmasi Status Dokumen"
      subtitle="Perubahan status memengaruhi kelengkapan arsip organisasi."
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--confirm-doc"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batalkan
          </Button>
          <Button variant="primary" onClick={() => void save()} loading={busy}>
            Ya, Ubah Status
          </Button>
        </>
      }
    >
      <div className="sk-confirm-doc">
        <span className="sk-eyebrow">Dokumen</span>
        <strong>{document.judul}</strong>
        <small>{document.kode}</small>
        <div className="sk-confirm-doc__transition">
          <SekretarisStatus tone={statusTone(document.status)}>
            {statusLabel(document.status)}
          </SekretarisStatus>
          <span aria-hidden="true">→</span>
          <SekretarisStatus tone={statusTone(target)}>{statusLabel(target)}</SekretarisStatus>
        </div>
      </div>
      <p className="bh-modal-note">
        {target === 'final'
          ? 'Status final menandai dokumen telah diperiksa dan siap dijadikan arsip resmi.'
          : 'Status draft mengembalikan dokumen ke tahap penyusunan dan dapat disunting kembali.'}
      </p>
      {error ? <p className="sk-form-error">{error}</p> : null}
    </Modal>
  )
}

export function PratinjauArsipModal({
  document,
  onClose,
}: {
  document: SekretarisArsipItem
  onClose: () => void
}) {
  const ext = fileExtension(document.path)
  const fileUrl = document.file_available ? apiFileUrl(document.path) : null
  const canPreview = Boolean(fileUrl) && ['pdf', 'jpg', 'jpeg', 'png'].includes(ext)

  return (
    <Modal
      title="Pratinjau Dokumen"
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--preview-doc"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Tutup Pratinjau
          </Button>
          <Button
            variant="primary"
            icon="download"
            disabled={!fileUrl}
            onClick={() => {
              if (fileUrl) window.open(fileUrl, '_blank')
            }}
          >
            Unduh Berkas Asli
          </Button>
        </>
      }
    >
      <div className="sk-preview-head">
        <div>
          <span className="sk-eyebrow">Dokumen Arsip</span>
          <h3>{document.judul}</h3>
          <p>
            {document.kode} · {document.periode || 'Tanpa periode'}
          </p>
        </div>
        <SekretarisStatus tone={statusTone(document.status)}>
          {statusLabel(document.status)}
        </SekretarisStatus>
      </div>

      <div className="sk-preview-meta">
        <div>
          <small>Kategori</small>
          <strong>{document.kategori ?? document.jenis_label}</strong>
        </div>
        <div>
          <small>Acara terkait</small>
          <strong>{document.kegiatan ?? 'Arsip umum'}</strong>
        </div>
        <div>
          <small>Pengunggah</small>
          <strong>{document.pengunggah ?? 'Tidak tercatat'}</strong>
        </div>
        <div>
          <small>Diunggah</small>
          <strong>{tanggalWaktu(document.tgl_unggah)}</strong>
        </div>
        <div>
          <small>Ukuran</small>
          <strong>{fileSize(document.ukuran_bytes)}</strong>
        </div>
        <div>
          <small>Halaman</small>
          <strong>{document.halaman} halaman</strong>
        </div>
      </div>

      <div className="sk-preview-stage">
        {!canPreview ? (
          <div className="sk-preview-placeholder">
            <span className="sk-preview-placeholder__icon">
              <Icon name="file-text" size={26} />
            </span>
            <strong>
              {document.file_available
                ? 'Pratinjau hanya tersedia untuk PDF atau gambar.'
                : 'Berkas asli belum tersedia di server.'}
            </strong>
            <p>
              {document.file_available
                ? 'Gunakan tombol unduh untuk membuka berkas dengan aplikasi yang sesuai.'
                : 'Metadata dokumen tetap tersimpan. Unggah ulang berkas bila diperlukan.'}
            </p>
          </div>
        ) : ext === 'pdf' ? (
          <iframe title={`Pratinjau ${document.kode}`} src={fileUrl ?? undefined} />
        ) : (
          <img src={fileUrl ?? undefined} alt={`Pratinjau ${document.judul}`} />
        )}
      </div>

      <p className="sk-preview-note">
        Pratinjau ditampilkan langsung dari berkas yang tersimpan pada server SIKAPO. Jika berkas
        tidak dapat dimuat, gunakan tautan unduh.
      </p>
    </Modal>
  )
}

export function UnduhLaporanArsipModal({
  documents,
  onClose,
}: {
  documents: SekretarisArsipItem[]
  onClose: () => void
}) {
  const { toast } = useToast()
  const [format, setFormat] = useState<'pdf' | 'excel'>('pdf')
  const [busy, setBusy] = useState(false)

  const download = () => {
    setBusy(true)
    try {
      if (format === 'excel') {
        downloadCsv(
          `laporan-arsip-sikapo-${new Date().toISOString().slice(0, 10)}.csv`,
          [
            'Kode',
            'Judul',
            'Kategori',
            'Jenis',
            'Acara Terkait',
            'Pengunggah',
            'Tanggal Unggah',
            'Status',
            'Ukuran',
          ],
          documents.map((item) => [
            item.kode,
            item.judul,
            item.kategori ?? '-',
            item.jenis_label,
            item.kegiatan ?? 'Arsip umum',
            item.pengunggah ?? '-',
            tanggal(item.tgl_unggah),
            statusLabel(item.status),
            fileSize(item.ukuran_bytes),
          ]),
        )
      } else {
        openPrintDocument(
          'Laporan Arsip Dokumen',
          `<p>${documents.length} dokumen sesuai filter aktif.</p>${reportTable(
            ['Kode', 'Judul', 'Kategori', 'Acara', 'Pengunggah', 'Tanggal', 'Status'],
            documents.map((item) => [
              item.kode,
              item.judul,
              item.kategori ?? item.jenis_label,
              item.kegiatan ?? 'Arsip umum',
              item.pengunggah ?? '-',
              tanggal(item.tgl_unggah),
              statusLabel(item.status),
            ]),
          )}`,
        )
      }
      toast(
        format === 'excel'
          ? 'Laporan arsip diunduh dalam format Excel (CSV).'
          : 'Dokumen laporan dibuka untuk dicetak sebagai PDF.',
        'success',
      )
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal membuat laporan.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Unduh Laporan Arsip"
      subtitle="Laporan mengikuti filter dan pencarian yang sedang aktif."
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--report"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batalkan
          </Button>
          <Button variant="primary" onClick={download} loading={busy}>
            Unduh Laporan
          </Button>
        </>
      }
    >
      <div className="bh-field">
        <span className="bh-label">Pilih format laporan</span>
        <div className="sk-choice-row">
          <button
            type="button"
            className={format === 'pdf' ? 'is-active' : ''}
            onClick={() => setFormat('pdf')}
          >
            PDF
          </button>
          <button
            type="button"
            className={format === 'excel' ? 'is-active' : ''}
            onClick={() => setFormat('excel')}
          >
            Excel
          </button>
        </div>
      </div>
      <p className="bh-modal-note">
        {format === 'pdf'
          ? 'Laporan akan dibuka pada jendela cetak browser. Pilih “Simpan sebagai PDF” pada dialog cetak.'
          : 'Berkas CSV kompatibel dengan Excel dan memuat seluruh kolom arsip.'}
        {' '}Total {documents.length} dokumen akan disertakan.
      </p>
    </Modal>
  )
}

export function KonfirmasiHapusArsipModal({
  document,
  onClose,
  onDeleted,
}: {
  document: SekretarisArsipItem
  onClose: () => void
  onDeleted: () => void
}) {
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      await api.deleteArsip(document.id)
      toast(`${document.kode} berhasil dihapus.`, 'success')
      onDeleted()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus dokumen.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Konfirmasi Hapus Dokumen"
      subtitle="Tindakan ini tidak dapat dibatalkan."
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--delete-doc"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batalkan
          </Button>
          <Button variant="danger-outline" onClick={() => void remove()} loading={busy}>
            Hapus Dokumen
          </Button>
        </>
      }
    >
      <div className="sk-delete-doc">
        <span className="sk-delete-doc__icon">
          <Icon name="trash" size={20} />
        </span>
        <div>
          <strong>{document.judul}</strong>
          <small>{document.kode}</small>
        </div>
      </div>
      <p className="sk-notice-copy">
        Berkas fisik pada server juga akan dihapus permanen. Catatan aktivitas dokumen tetap
        tersimpan pada log sistem.
      </p>
      <label className="bh-field">
        <span className="bh-label">Judul dokumen</span>
        <input className="bh-input" value={document.judul} readOnly />
      </label>
      {error ? <p className="sk-form-error">{error}</p> : null}
    </Modal>
  )
}

export function PilihKategoriModal({
  categories,
  selectedId,
  title = 'Pilih Kategori',
  allowAll = false,
  allLabel = 'Semua Kategori',
  onSelect,
  onClose,
}: {
  categories: SekretarisKategori[]
  selectedId: number
  title?: string
  allowAll?: boolean
  allLabel?: string
  onSelect: (id: number) => void
  onClose: () => void
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--picker"
      hideClose
    >
      <div className="sk-picker-list">
        {allowAll ? (
          <button
            type="button"
            className={`sk-picker-option${selectedId === 0 ? ' is-active' : ''}`}
            onClick={() => {
              onSelect(0)
              onClose()
            }}
          >
            <span>{allLabel}</span>
            <small>Semua dokumen</small>
          </button>
        ) : null}
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`sk-picker-option${selectedId === category.id ? ' is-active' : ''}`}
            onClick={() => {
              onSelect(category.id)
              onClose()
            }}
          >
            <span>{category.nama}</span>
            <small>
              {category.jumlah} dokumen{category.sistem ? ' · acuan sistem' : ''}
            </small>
          </button>
        ))}
        {categories.length === 0 ? (
          <p className="sk-picker-empty">Belum ada kategori arsip.</p>
        ) : null}
      </div>
    </Modal>
  )
}

export function PilihAcaraModal({
  events,
  selectedId,
  title = 'Pilih Acara',
  allowAll = false,
  onSelect,
  onClose,
}: {
  events: SekretarisArsipEvent[]
  selectedId: number
  title?: string
  allowAll?: boolean
  onSelect: (id: number) => void
  onClose: () => void
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--event-picker"
      hideClose
    >
      <div className="sk-picker-list">
        {allowAll ? (
          <button
            type="button"
            className={`sk-picker-option${selectedId === 0 ? ' is-active' : ''}`}
            onClick={() => {
              onSelect(0)
              onClose()
            }}
          >
            <span>Semua Acara</span>
            <small>Seluruh kegiatan</small>
          </button>
        ) : (
          <button
            type="button"
            className={`sk-picker-option${selectedId === 0 ? ' is-active' : ''}`}
            onClick={() => {
              onSelect(0)
              onClose()
            }}
          >
            <span>Arsip Umum</span>
            <small>Tidak terhubung ke acara</small>
          </button>
        )}
        {events.map((event) => (
          <button
            key={event.id}
            type="button"
            className={`sk-picker-option${selectedId === event.id ? ' is-active' : ''}`}
            onClick={() => {
              onSelect(event.id)
              onClose()
            }}
          >
            <span>{event.nama}</span>
            <small>
              {tanggal(event.tanggal_mulai)} · {event.jumlah} dokumen
            </small>
          </button>
        ))}
        {events.length === 0 ? <p className="sk-picker-empty">Belum ada acara.</p> : null}
      </div>
    </Modal>
  )
}

export function UnggahArsipModal({
  categories,
  events,
  onClose,
  onSaved,
}: {
  categories: SekretarisKategori[]
  events: SekretarisArsipEvent[]
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [judul, setJudul] = useState('')
  const [idKategori, setIdKategori] = useState(categories[0]?.id ?? 0)
  const [idKegiatan, setIdKegiatan] = useState(0)
  const [status, setStatus] = useState<'draft' | 'final'>('draft')
  const [halaman, setHalaman] = useState('1')
  const [file, setFile] = useState<File | null>(null)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [eventOpen, setEventOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const selectedCategory = categories.find((item) => item.id === idKategori)
  const selectedEvent = events.find((item) => item.id === idKegiatan)
  const categoryName = selectedCategory?.nama ?? 'Pilih kategori'
  const eventName = selectedEvent?.nama ?? 'Arsip umum'

  const submit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    setError('')
    if (judul.trim().length < 3) return setError('Judul dokumen minimal 3 karakter.')
    if (!idKategori) return setError('Kategori dokumen wajib dipilih.')
    if (!file) return setError('Berkas dokumen wajib diunggah.')
    if (file.size > 10 * 1024 * 1024) return setError('Ukuran berkas maksimal 10 MB.')

    const allowed = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx']
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!allowed.includes(ext)) {
      return setError('Format berkas harus PDF, JPG, PNG, DOC/DOCX, atau XLS/XLSX.')
    }

    setBusy(true)
    try {
      const formData = new FormData()
      formData.append('action', 'upload_arsip')
      formData.append('judul', judul.trim())
      formData.append('id_kategori', String(idKategori))
      formData.append('id_kegiatan', String(idKegiatan))
      formData.append('status', status)
      formData.append('jumlah_halaman', halaman || '1')
      formData.append('berkas', file)
      await api.uploadArsip(formData)
      toast('Dokumen berhasil diunggah ke arsip.', 'success')
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah dokumen.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Modal
        title="Unggah Berkas Arsip"
        subtitle="Berkas akan tersimpan pada arsip digital organisasi."
        onClose={onClose}
        className="bh-modal sk-modal sk-modal--upload-doc"
        hideClose
        footer={
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Batalkan
            </Button>
            <Button variant="primary" type="submit" form="sk-upload-arsip" loading={busy}>
              Unggah Berkas
            </Button>
          </>
        }
      >
        <form id="sk-upload-arsip" onSubmit={submit}>
          <label className="bh-field">
            <span className="bh-label">Judul Dokumen *</span>
            <input
              className="bh-input"
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder="Contoh: Proposal Turnamen Internal 2026"
              autoFocus
            />
          </label>

          <div className="sk-trigger-pair">
            <div className="bh-field">
              <span className="bh-label">Kategori *</span>
              <button
                type="button"
                className={`sk-field-trigger${selectedCategory ? '' : ' is-empty'}`}
                onClick={() => setCategoryOpen(true)}
              >
                <span>{categoryName}</span>
                <Icon name="chevron-down" size={15} />
              </button>
            </div>
            <div className="bh-field">
              <span className="bh-label">Acara Terkait</span>
              <button
                type="button"
                className={`sk-field-trigger${selectedEvent ? '' : ' is-empty'}`}
                onClick={() => setEventOpen(true)}
              >
                <span>{eventName}</span>
                <Icon name="chevron-down" size={15} />
              </button>
            </div>
          </div>

          <div className="bh-field">
            <span className="bh-label">Status Dokumen</span>
            <div className="sk-choice-row">
              <button
                type="button"
                className={status === 'draft' ? 'is-active' : ''}
                onClick={() => setStatus('draft')}
              >
                Draft
              </button>
              <button
                type="button"
                className={status === 'final' ? 'is-active' : ''}
                onClick={() => setStatus('final')}
              >
                Final
              </button>
            </div>
          </div>

          <div className="bh-field">
            <span className="bh-label">Jumlah Halaman</span>
            <input
              type="number"
              min={1}
              max={9999}
              className="bh-input"
              value={halaman}
              onChange={(event) => setHalaman(event.target.value)}
            />
          </div>

          <div className="bh-field">
            <span className="bh-label">Berkas *</span>
            <label className={`bh-dropzone sk-dropzone${file ? ' has-file' : ''}`}>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                hidden
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              {file ? (
                <>
                  <strong>{file.name}</strong>
                  <small>{fileSize(file.size)} · klik untuk mengganti</small>
                </>
              ) : (
                <>
                  <span className="bh-dropzone__icon">
                    <Icon name="upload" size={20} />
                  </span>
                  <strong>Letakkan berkas di sini atau klik untuk memilih</strong>
                  <small>PDF, JPG, PNG, DOC/DOCX, XLS/XLSX · maksimal 10 MB</small>
                </>
              )}
            </label>
          </div>

          <p className="bh-modal-note">
            Dokumen berstatus final akan dihitung sebagai arsip lengkap. Pastikan berkas sudah
            melalui pemeriksaan Sekretaris.
          </p>
          {error ? <p className="sk-form-error">{error}</p> : null}
        </form>
      </Modal>

      {categoryOpen ? (
        <PilihKategoriModal
          categories={categories}
          selectedId={idKategori}
          onSelect={setIdKategori}
          onClose={() => setCategoryOpen(false)}
        />
      ) : null}

      {eventOpen ? (
        <PilihAcaraModal
          events={events}
          selectedId={idKegiatan}
          onSelect={setIdKegiatan}
          onClose={() => setEventOpen(false)}
        />
      ) : null}
    </>
  )
}

export function KelolaKategoriModal({
  categories,
  onClose,
  onChanged,
}: {
  categories: SekretarisKategori[]
  onClose: () => void
  onChanged: () => void
}) {
  const [detail, setDetail] = useState<SekretarisKategori | null>(null)
  const [editing, setEditing] = useState<SekretarisKategori | 'new' | null>(null)
  const [pendingDelete, setPendingDelete] = useState<SekretarisKategori | null>(null)
  const [busyDelete, setBusyDelete] = useState(false)
  const { toast } = useToast()

  const remove = async () => {
    if (!pendingDelete) return
    setBusyDelete(true)
    try {
      await api.deleteKategori(pendingDelete.id)
      toast(`Kategori ${pendingDelete.nama} berhasil dihapus.`, 'success')
      setPendingDelete(null)
      setDetail(null)
      onChanged()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menghapus kategori.', 'error')
    } finally {
      setBusyDelete(false)
    }
  }

  return (
    <>
      <Modal
        title="Kelola Kategori Arsip"
        subtitle="Kategori acuan sistem tidak dapat diubah atau dihapus."
        onClose={onClose}
        className="bh-modal sk-modal sk-modal--manage-category"
        hideClose
        footer={
          <Button variant="outline" onClick={onClose}>
            Selesai
          </Button>
        }
      >
        <div className="sk-manage-list">
          {categories.map((category) => (
            <div key={category.id} className="sk-manage-row">
              <div>
                <strong>{category.nama}</strong>
                <small>
                  {category.sistem ? 'Kategori acuan sistem' : `${category.jumlah} dokumen`}
                </small>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDetail(category)}
              >
                Lihat
              </Button>
            </div>
          ))}
          {categories.length === 0 ? (
            <p className="sk-picker-empty">Belum ada kategori arsip.</p>
          ) : null}
        </div>
        <Button
          variant="primary"
          icon="plus"
          block
          className="sk-manage-add"
          onClick={() => setEditing('new')}
        >
          Tambah Kategori Baru
        </Button>
        <p className="bh-modal-note">
          Kategori menentukan pengelompokan laporan dan memudahkan pencarian arsip.
        </p>
      </Modal>

      {detail ? (
        <DetailKategoriModal
          category={detail}
          onClose={() => setDetail(null)}
          onEdit={() => {
            setEditing(detail)
            setDetail(null)
          }}
          onDelete={() => setPendingDelete(detail)}
        />
      ) : null}

      {editing ? (
        <EditKategoriModal
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            onChanged()
          }}
        />
      ) : null}

      {pendingDelete ? (
        <SekretarisNoticeModal
          title="Hapus Kategori Arsip"
          confirmLabel="Hapus Kategori"
          onClose={() => setPendingDelete(null)}
          onConfirm={() => void remove()}
          loading={busyDelete}
        >
          <p>
            Kategori <strong>{pendingDelete.nama}</strong> akan dihapus. Dokumen yang memakai
            kategori ini tetap tersimpan, tetapi kehilangan pengelompokan kategori.
          </p>
        </SekretarisNoticeModal>
      ) : null}
    </>
  )
}

function DetailKategoriModal({
  category,
  onClose,
  onEdit,
  onDelete,
}: {
  category: SekretarisKategori
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Modal
      title="Rincian Kategori"
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--category-detail"
      hideClose
      footer={
        category.sistem ? (
          <Button variant="primary" onClick={onClose}>
            Mengerti
          </Button>
        ) : (
          <>
            <Button variant="danger-outline" onClick={onDelete}>
              Hapus
            </Button>
            <Button variant="primary" onClick={onEdit}>
              Edit Kategori
            </Button>
          </>
        )
      }
    >
      <label className="bh-field">
        <span className="bh-label">Nama kategori</span>
        <input className="bh-input" value={category.nama} readOnly />
      </label>
      <div className="sk-detail-list">
        <div>
          <span>Jenis dokumen</span>
          <strong>{JENIS_OPTIONS.find((item) => item.value === category.jenis)?.label ?? category.jenis}</strong>
        </div>
        <div>
          <span>Jumlah dokumen</span>
          <strong>{category.jumlah}</strong>
        </div>
        <div>
          <span>Status kategori</span>
          <strong>{category.sistem ? 'Acuan sistem' : 'Kategori kustom'}</strong>
        </div>
      </div>
      <p className="bh-modal-note">
        {category.sistem
          ? 'Kategori ini disediakan sebagai acuan sistem agar jenis dokumen inti selalu tersedia. Namanya tidak dapat diubah.'
          : 'Kategori kustom dapat diperbarui atau dihapus. Dokumen terkait tetap tersimpan pada arsip.'}
      </p>
    </Modal>
  )
}

export function EditKategoriModal({
  category,
  onClose,
  onSaved,
}: {
  category: SekretarisKategori | null
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [nama, setNama] = useState(category?.nama ?? '')
  const [jenis, setJenis] = useState(category?.jenis ?? 'lainnya')
  const [urutan, setUrutan] = useState(String(category?.urutan ?? 100))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (nama.trim().length < 2) return setError('Nama kategori minimal 2 karakter.')

    setBusy(true)
    try {
      await api.saveKategori({
        id: category?.id,
        nama: nama.trim(),
        jenis,
        urutan: Number(urutan) || 100,
      })
      toast(category ? 'Kategori berhasil diperbarui.' : 'Kategori baru berhasil dibuat.', 'success')
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kategori.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={category ? 'Edit Kategori' : 'Tambah Kategori'}
      subtitle={
        category
          ? 'Perbarui nama, jenis dokumen, atau urutan kategori.'
          : 'Buat pengelompokan arsip baru sesuai kebutuhan organisasi.'
      }
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--category-edit"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batalkan
          </Button>
          <Button variant="primary" type="submit" form="sk-category-form" loading={busy}>
            Simpan Kategori
          </Button>
        </>
      }
    >
      <form id="sk-category-form" onSubmit={submit}>
        <label className="bh-field">
          <span className="bh-label">Nama Kategori *</span>
          <input
            className="bh-input"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder="Contoh: Dokumentasi Media"
            autoFocus
          />
        </label>
        <label className="bh-field">
          <span className="bh-label">Jenis Dokumen</span>
          <select
            className="bh-select"
            value={jenis}
            onChange={(event) => setJenis(event.target.value)}
          >
            {JENIS_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="bh-field">
          <span className="bh-label">Urutan Tampil</span>
          <input
            type="number"
            min={0}
            max={9999}
            className="bh-input"
            value={urutan}
            onChange={(event) => setUrutan(event.target.value)}
          />
        </label>
        <p className="bh-modal-note">
          Kategori acuan sistem tidak dapat diedit. Gunakan kategori kustom untuk kebutuhan
          pengelompokan tambahan.
        </p>
        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}
