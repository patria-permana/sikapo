import { useEffect, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { tanggal as formatTanggal } from '../../lib/format'
import type { CaborRosterRow, CaborSession } from '../../types'
import { CaborBadge } from './CaborUI'

export interface SesiDraft {
  tgl_latihan: string
  lokasi: string
  agenda: string
  pertemuan: number
}

const STATUS_OPTIONS: Array<{
  value: 'hadir' | 'izin' | 'sakit' | 'alpa'
  label: string
  note: string
  tone: 'green' | 'amber' | 'red' | 'slate'
}> = [
  { value: 'hadir', label: 'Hadir', note: '-', tone: 'green' },
  { value: 'izin', label: 'Izin', note: 'Izin praktikum sore', tone: 'amber' },
  { value: 'sakit', label: 'Sakit', note: 'Istirahat karena sakit', tone: 'amber' },
  { value: 'alpa', label: 'Alpa', note: 'Tanpa keterangan', tone: 'red' },
]

export function statusLabel(status: string | null): string {
  switch (status) {
    case 'hadir':
      return 'Hadir'
    case 'izin':
      return 'Izin'
    case 'sakit':
      return 'Sakit'
    case 'alpa':
      return 'Alpa'
    default:
      return 'Belum diisi'
  }
}

export function statusTone(status: string | null): 'green' | 'amber' | 'red' | 'slate' {
  switch (status) {
    case 'hadir':
      return 'green'
    case 'izin':
    case 'sakit':
      return 'amber'
    case 'alpa':
      return 'red'
    default:
      return 'slate'
  }
}

export function BuatSesiModal({
  nextPertemuan,
  defaultLokasi,
  onClose,
  onCreate,
  busy,
}: {
  nextPertemuan: number
  defaultLokasi?: string
  onClose: () => void
  onCreate: (draft: SesiDraft) => void
  busy: boolean
}) {
  const today = new Date().toISOString().slice(0, 10)
  const [draft, setDraft] = useState<SesiDraft>({
    tgl_latihan: '',
    lokasi: '',
    agenda: '',
    pertemuan: nextPertemuan,
  })
  const [error, setError] = useState('')

  const applyPreset = () => {
    setDraft({
      tgl_latihan: today,
      lokasi: defaultLokasi ?? 'GOR Singalodra',
      agenda: 'Latihan Rutin',
      pertemuan: nextPertemuan,
    })
    setError('')
  }

  const submit = () => {
    if (!draft.tgl_latihan || !draft.lokasi.trim() || !draft.agenda.trim() || draft.pertemuan <= 0) {
      setError('Tanggal, pertemuan, lokasi, dan agenda harus diisi sebelum membuat sesi.')
      return
    }
    onCreate(draft)
  }

  return (
    <Modal
      title="Buat sesi absensi baru"
      subtitle="Sesi baru akan dibuat untuk cabor Anda dan seluruh anggota aktif dimulai dengan status Hadir."
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button variant="primary" onClick={submit} loading={busy}>
            Buat sesi
          </Button>
        </>
      }
    >
      <div className="cb-preset-actions">
        <Button variant="outline" size="sm" onClick={applyPreset}>
          Muat preset contoh
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setDraft({ tgl_latihan: '', lokasi: '', agenda: '', pertemuan: nextPertemuan })
            setError('')
          }}
        >
          Kosongkan
        </Button>
      </div>

      {error ? (
        <div className="cb-alert cb-alert--error" role="alert">
          <Icon name="alert-circle" size={16} />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="cb-form-grid">
        <label className="cb-field">
          <span className="cb-field__label">Tanggal latihan *</span>
          <input
            type="date"
            value={draft.tgl_latihan}
            onChange={(event) => setDraft({ ...draft, tgl_latihan: event.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">Pertemuan ke- *</span>
          <input
            type="number"
            min={1}
            value={draft.pertemuan}
            onChange={(event) => setDraft({ ...draft, pertemuan: Number(event.target.value) })}
          />
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Lokasi latihan *</span>
          <input
            type="text"
            placeholder="Contoh: GOR Singalodra"
            value={draft.lokasi}
            onChange={(event) => setDraft({ ...draft, lokasi: event.target.value })}
          />
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Agenda latihan *</span>
          <input
            type="text"
            placeholder="Contoh: Taktik & Sparring"
            value={draft.agenda}
            onChange={(event) => setDraft({ ...draft, agenda: event.target.value })}
          />
        </label>
      </div>
      <p className="cb-modal-note">
        Sesi baru akan mengganti draft yang sedang terlihat; snapshot sesi sebelumnya tetap tersedia
        di riwayat dan rekap.
      </p>
    </Modal>
  )
}

export function PilihStatusModal({
  row,
  onClose,
  onApply,
}: {
  row: CaborRosterRow
  onClose: () => void
  onApply: (status: 'hadir' | 'izin' | 'sakit' | 'alpa', keterangan: string) => void
}) {
  const [status, setStatus] = useState<'hadir' | 'izin' | 'sakit' | 'alpa'>(
    (row.status as 'hadir' | 'izin' | 'sakit' | 'alpa') ?? 'hadir',
  )
  const [keterangan, setKeterangan] = useState(row.keterangan)

  return (
    <Modal
      title="Ubah status kehadiran"
      subtitle="Pilih status dan catatan untuk anggota yang dipilih. Perubahan menjadi draft sampai Anda menyimpan absensi."
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" onClick={() => onApply(status, keterangan)}>
            Terapkan status
          </Button>
        </>
      }
    >
      <div className="cb-member-strip">
        <span className="cb-member-strip__name">{row.nama}</span>
        <span className="cb-member-strip__meta">
          {row.nim} &middot; {row.program_studi || 'Program studi belum diisi'}
        </span>
      </div>

      <div className="cb-status-list">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`cb-status-option${status === option.value ? ' is-selected' : ''}`}
            onClick={() => {
              setStatus(option.value)
              if (option.value !== status) {
                setKeterangan(option.note === '-' ? '' : option.note)
              }
            }}
          >
            <CaborBadge tone={option.tone}>{option.label}</CaborBadge>
            <span>{option.note}</span>
            {status === option.value ? <Icon name="check" size={16} /> : null}
          </button>
        ))}
      </div>

      <label className="cb-field cb-field--full">
        <span className="cb-field__label">Keterangan</span>
        <textarea
          rows={3}
          placeholder="Tulis keterangan tambahan jika diperlukan…"
          value={keterangan}
          onChange={(event) => setKeterangan(event.target.value)}
        />
      </label>
    </Modal>
  )
}

export function KonfirmasiSimpanAbsensiModal({
  rows,
  onClose,
  onConfirm,
  busy,
}: {
  rows: CaborRosterRow[]
  onClose: () => void
  onConfirm: () => void
  busy: boolean
}) {
  const terisi = rows.filter((row) => row.status !== null)
  const belum = rows.length - terisi.length

  return (
    <Modal
      title="Simpan absensi?"
      subtitle={`Snapshot status dan catatan ${terisi.length} anggota yang terlihat akan disimpan ke sesi ini.`}
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button variant="primary" onClick={onConfirm} loading={busy}>
            Simpan absensi
          </Button>
        </>
      }
    >
      <div className="cb-confirm-summary">
        {STATUS_OPTIONS.map((option) => {
          const count = rows.filter((row) => row.status === option.value).length
          return (
            <div key={option.value} className="cb-confirm-summary__item">
              <CaborBadge tone={option.tone}>{option.label}</CaborBadge>
              <strong>{count}</strong>
            </div>
          )
        })}
      </div>
      {belum > 0 ? (
        <div className="cb-alert cb-alert--warning" role="alert">
          <Icon name="alert-circle" size={16} />
          <span>{belum} anggota belum memiliki status. Lengkapi sebelum menyimpan.</span>
        </div>
      ) : (
        <p className="cb-modal-note">
          Semua anggota pada daftar sudah memiliki status kehadiran. Rekap bulanan akan dihitung
          ulang setelah penyimpanan.
        </p>
      )}
    </Modal>
  )
}

export function AbsensiTersimpanModal({
  onClose,
  onViewRekap,
}: {
  onClose: () => void
  onViewRekap: () => void
}) {
  return (
    <Modal
      title="Absensi tersimpan"
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="primary" onClick={onViewRekap}>
            Lihat rekap anggota
          </Button>
        </>
      }
    >
      <div className="cb-success">
        <span className="cb-success__icon">
          <Icon name="check-circle" size={28} />
        </span>
        <p className="cb-success__title">Absensi berhasil disimpan</p>
        <p className="cb-success__text">
          Pilihan status dan catatan anggota tersimpan pada sesi ini. Rekap kehadiran bulanan sudah
          diperbarui.
        </p>
      </div>
    </Modal>
  )
}

export function RiwayatSesiModal({
  sessions,
  onClose,
  onSelect,
}: {
  sessions: CaborSession[]
  onClose: () => void
  onSelect: (session: CaborSession) => void
}) {
  return (
    <Modal
      title="Riwayat sesi latihan"
      subtitle="Pilih sesi untuk melihat ringkasan kehadirannya. Meninjau riwayat tidak mengubah draft Anda."
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="cb-history-list">
        {sessions.map((session) => (
          <button
            key={session.id}
            type="button"
            className="cb-history-item"
            onClick={() => onSelect(session)}
          >
            <span className="cb-history-item__main">
              #{session.pertemuan ?? '-'} &middot; {formatTanggal(session.tanggal)}
            </span>
            <span className="cb-history-item__meta">{session.persen}%</span>
          </button>
        ))}
        {sessions.length === 0 ? <p className="cb-modal-note">Belum ada sesi latihan.</p> : null}
      </div>
    </Modal>
  )
}

export function TinjauSesiModal({
  session,
  onClose,
  onOpen,
}: {
  session: CaborSession
  onClose: () => void
  onOpen: () => void
}) {
  return (
    <Modal
      title={`Pertemuan #${session.pertemuan ?? '-'} · Tinjau riwayat`}
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="primary" onClick={onOpen}>
            Buka input sesi
          </Button>
        </>
      }
    >
      <p className="cb-review__date">{formatTanggal(session.tanggal)}</p>
      <p className="cb-review__place">
        {session.lokasi}
        {session.agenda ? ` · ${session.agenda}` : ''}
      </p>
      <p className="cb-review__summary">
        {session.hadir} hadir · {session.izin} izin · {session.sakit} sakit · {session.alpa} alpa ·
        Kehadiran {session.persen}%
      </p>
      <p className="cb-modal-note">
        Angka ringkasan dipertahankan dari sesi tersimpan. Gunakan tombol buka input untuk memperbarui
        status kehadiran sesi ini.
      </p>
    </Modal>
  )
}

export function KonfirmasiSemuaHadirModal({
  count,
  onClose,
  onConfirm,
}: {
  count: number
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Modal
      title="Tandai semua hadir?"
      subtitle={`Status ${count} anggota akan menjadi Hadir dan catatan dikosongkan. Perubahan belum tersimpan sampai Anda menekan Simpan Absensi.`}
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Ya, tandai {count} anggota
          </Button>
        </>
      }
    >
      <p className="cb-modal-note">
        Anggota lain tidak diubah. Anda tetap dapat menyesuaikan status per anggota sebelum menyimpan.
      </p>
    </Modal>
  )
}

export function ValidasiAbsensiModal({
  missing,
  onClose,
}: {
  missing: string
  onClose: () => void
}) {
  return (
    <Modal
      title="Lengkapi data absensi"
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <Button variant="outline" onClick={onClose}>
          Kembali ke input
        </Button>
      }
    >
      <div className="cb-alert cb-alert--warning" role="alert">
        <Icon name="alert-circle" size={18} />
        <span>{missing}</span>
      </div>
    </Modal>
  )
}

export function PresetDataSesiModal({
  draft,
  onClose,
  onApply,
}: {
  draft: SesiDraft
  onClose: () => void
  onApply: (draft: SesiDraft) => void
}) {
  const [local, setLocal] = useState(draft)

  return (
    <Modal
      title="Data sesi · simulasi preset"
      subtitle="Gunakan data sesi contoh untuk mencoba alur input absensi."
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="primary" onClick={() => onApply(local)}>
            Terapkan preset
          </Button>
        </>
      }
    >
      <div className="cb-form-grid">
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Tanggal</span>
          <input
            type="date"
            value={local.tgl_latihan}
            onChange={(event) => setLocal({ ...local, tgl_latihan: event.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">Pertemuan</span>
          <input
            type="number"
            min={1}
            value={local.pertemuan}
            onChange={(event) => setLocal({ ...local, pertemuan: Number(event.target.value) })}
          />
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Agenda</span>
          <input
            type="text"
            value={local.agenda}
            onChange={(event) => setLocal({ ...local, agenda: event.target.value })}
          />
        </label>
      </div>
    </Modal>
  )
}

/** Keep focus behaviour consistent when the modal opens. */
export function useResetOnOpen(value: string, reset: () => void) {
  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
}
