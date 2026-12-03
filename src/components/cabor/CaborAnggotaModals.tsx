import { useMemo, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { tanggal as formatTanggal } from '../../lib/format'
import type { CaborAnggotaItem } from '../../types'
import { CaborBadge, CaborInitials } from './CaborUI'

export interface AnggotaDraft {
  nama: string
  nim: string
  program_studi: string
  no_hp: string
  jabatan: string
  tanggal_bergabung: string
}

export function TambahAnggotaModal({
  onClose,
  onSave,
  busy,
  serverError,
}: {
  onClose: () => void
  onSave: (draft: AnggotaDraft) => void
  busy: boolean
  serverError?: string
}) {
  const today = new Date().toISOString().slice(0, 10)
  const [draft, setDraft] = useState<AnggotaDraft>({
    nama: '',
    nim: '',
    program_studi: '',
    no_hp: '',
    jabatan: 'Anggota',
    tanggal_bergabung: today,
  })
  const [error, setError] = useState('')

  const submit = () => {
    if (!draft.nama.trim()) {
      setError('Nama wajib diisi.')
      return
    }
    if (!draft.nim.trim()) {
      setError('NIM wajib diisi.')
      return
    }
    onSave(draft)
  }

  const message = error || serverError || ''

  return (
    <Modal
      title="Tambah Anggota Cabor"
      subtitle="Daftarkan anggota baru langsung ke dalam cabor Anda."
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button variant="primary" onClick={submit} loading={busy}>
            Tambah Anggota
          </Button>
        </>
      }
    >
      {message ? (
        <div className="cb-alert cb-alert--error" role="alert">
          <Icon name="alert-circle" size={16} />
          <span>{message}</span>
        </div>
      ) : null}

      <div className="cb-form-grid">
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Nama Lengkap *</span>
          <input
            type="text"
            placeholder="Masukkan nama lengkap"
            value={draft.nama}
            onChange={(e) => setDraft({ ...draft, nama: e.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">NIM *</span>
          <input
            type="text"
            placeholder="Nomor Induk Mahasiswa"
            value={draft.nim}
            onChange={(e) => setDraft({ ...draft, nim: e.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">Program Studi</span>
          <input
            type="text"
            placeholder="Contoh: Informatika"
            value={draft.program_studi}
            onChange={(e) => setDraft({ ...draft, program_studi: e.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">No. HP / WhatsApp</span>
          <input
            type="tel"
            placeholder="08xxxxxxxxxx"
            value={draft.no_hp}
            onChange={(e) => setDraft({ ...draft, no_hp: e.target.value })}
          />
        </label>
        <label className="cb-field">
          <span className="cb-field__label">Jabatan</span>
          <input
            type="text"
            value={draft.jabatan}
            onChange={(e) => setDraft({ ...draft, jabatan: e.target.value })}
          />
        </label>
        <label className="cb-field cb-field--full">
          <span className="cb-field__label">Tanggal Bergabung *</span>
          <input
            type="date"
            value={draft.tanggal_bergabung}
            onChange={(e) => setDraft({ ...draft, tanggal_bergabung: e.target.value })}
          />
        </label>
      </div>
    </Modal>
  )
}

export function DetailAnggotaModal({
  item,
  onClose,
}: {
  item: CaborAnggotaItem
  onClose: () => void
}) {
  return (
    <Modal
      title="Detail anggota"
      subtitle="Hanya baca — data master dikelola Sekretaris Umum."
      onClose={onClose}
      size="md"
      className="cb-modal"
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="cb-member-hero">
        <CaborInitials name={item.nama} />
        <div>
          <p className="cb-member-hero__name">{item.nama}</p>
          <p className="cb-member-hero__meta">
            {item.jabatan || 'Anggota'} &middot; {item.program_studi || 'Program studi belum diisi'}
          </p>
        </div>
      </div>

      <dl className="cb-detail-grid">
        <div>
          <dt>NIM</dt>
          <dd>{item.nim}</dd>
        </div>
        <div>
          <dt>Nama lengkap</dt>
          <dd>{item.nama}</dd>
        </div>
        <div>
          <dt>Program studi</dt>
          <dd>{item.program_studi || '—'}</dd>
        </div>
        <div>
          <dt>No. HP / WhatsApp</dt>
          <dd>{item.no_hp || '—'}</dd>
        </div>
        <div>
          <dt>Tanggal bergabung</dt>
          <dd>{item.tanggal_bergabung ? formatTanggal(item.tanggal_bergabung) : '—'}</dd>
        </div>
        <div>
          <dt>Kehadiran bulan ini</dt>
          <dd>{item.kehadiran_persen}%</dd>
        </div>
        <div>
          <dt>Status keanggotaan</dt>
          <dd>
            <CaborBadge tone="green">Aktif</CaborBadge>
          </dd>
        </div>
        <div>
          <dt>Iuran bulan ini</dt>
          <dd>
            <CaborBadge tone={item.iuran_lunas ? 'green' : 'amber'}>
              {item.iuran_lunas ? 'Lunas' : 'Belum setor'}
            </CaborBadge>
          </dd>
        </div>
      </dl>
    </Modal>
  )
}

export function FilterIuranModal({
  value,
  onClose,
  onApply,
}: {
  value: 'semua' | 'lunas' | 'belum'
  onClose: () => void
  onApply: (value: 'semua' | 'lunas' | 'belum') => void
}) {
  const [local, setLocal] = useState(value)
  const options = useMemo(
    () => [
      { id: 'semua' as const, label: 'Semua anggota', note: 'Tampilkan seluruh anggota cabor.' },
      { id: 'lunas' as const, label: 'Sudah setor', note: 'Anggota dengan iuran bulan ini lunas.' },
      { id: 'belum' as const, label: 'Belum setor', note: 'Anggota yang belum membayar iuran.' },
    ],
    [],
  )

  return (
    <Modal
      title="Status iuran bulan ini"
      subtitle="Filter daftar anggota berdasarkan status pembayaran iuran kas cabor."
      onClose={onClose}
      size="sm"
      className="cb-modal"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button variant="primary" onClick={() => onApply(local)}>
            Terapkan filter
          </Button>
        </>
      }
    >
      <div className="cb-status-list">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`cb-status-option${local === option.id ? ' is-selected' : ''}`}
            onClick={() => setLocal(option.id)}
          >
            <span className="cb-status-option__text">
              <strong>{option.label}</strong>
              <small>{option.note}</small>
            </span>
            {local === option.id ? <Icon name="check" size={16} /> : null}
          </button>
        ))}
      </div>
    </Modal>
  )
}
