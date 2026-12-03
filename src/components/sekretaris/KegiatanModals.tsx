import { useState, type FormEvent } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import type { SekretarisKegiatanItem } from '../../types'

export interface AcaraDraft {
  nama_kegiatan: string
  lokasi: string
  estimasi_dana: string
  tanggal_mulai: string
  status: string
}

interface TambahAcaraModalProps {
  mode: 'create' | 'edit'
  initial?: SekretarisKegiatanItem | null
  onClose: () => void
  onSave: (draft: AcaraDraft) => Promise<void>
  busy: boolean
  error: string
}

export function TambahAcaraModal({
  mode,
  initial,
  onClose,
  onSave,
  busy,
  error,
}: TambahAcaraModalProps) {
  const [draft, setDraft] = useState<AcaraDraft>({
    nama_kegiatan: initial?.nama ?? '',
    lokasi: initial?.lokasi ?? '',
    estimasi_dana: initial && initial.estimasi_dana > 0 ? String(initial.estimasi_dana) : '',
    tanggal_mulai: initial?.tanggal_mulai ?? '',
    status: initial?.status_key ?? 'terjadwal',
  })
  const [localError, setLocalError] = useState('')

  const update = (patch: Partial<AcaraDraft>) => setDraft((current) => ({ ...current, ...patch }))

  const fillSample = () => {
    setLocalError('')
    update({
      nama_kegiatan: 'Kejuaraan Badminton Internal',
      lokasi: 'GOR Singalodra',
      estimasi_dana: '3200000',
      tanggal_mulai: '2026-12-12',
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nama = draft.nama_kegiatan.trim()
    const dana = Number(draft.estimasi_dana || 0)

    if (nama.length < 3) {
      setLocalError('Nama acara minimal 3 karakter.')
      return
    }
    if (!draft.tanggal_mulai) {
      setLocalError('Tanggal pelaksanaan wajib diisi.')
      return
    }
    if (!Number.isFinite(dana) || dana < 0) {
      setLocalError('Estimasi dana harus berupa angka yang valid.')
      return
    }

    setLocalError('')
    await onSave({
      ...draft,
      nama_kegiatan: nama,
      lokasi: draft.lokasi.trim(),
      estimasi_dana: String(dana),
    })
  }

  const message = localError || error

  return (
    <Modal
      title={mode === 'create' ? 'Tambah Acara Baru' : 'Edit Acara'}
      subtitle={
        mode === 'create'
          ? 'Lengkapi detail acara. Estimasi dana bersifat rencana, bukan transaksi.'
          : 'Perbarui detail acara yang sudah ada.'
      }
      onClose={onClose}
      className="sk-modal"
      hideClose
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={busy}
            style={{ flex: '0 0 34%' }}
          >
            Batal
          </Button>
          <Button variant="primary" type="submit" form="sk-acara-form" loading={busy}>
            {mode === 'create' ? 'Simpan Acara' : 'Simpan Perubahan'}
          </Button>
        </>
      }
    >
      <form id="sk-acara-form" className="sk-form" onSubmit={handleSubmit}>
        <label className="sk-field">
          <span className="sk-field__label">Nama Acara</span>
          <input
            type="text"
            value={draft.nama_kegiatan}
            onChange={(event) => update({ nama_kegiatan: event.target.value })}
            placeholder="Contoh: Kejuaraan Badminton Internal"
            autoFocus
          />
        </label>

        <label className="sk-field">
          <span className="sk-field__label">Tanggal Pelaksanaan</span>
          <input
            type="date"
            value={draft.tanggal_mulai}
            onChange={(event) => update({ tanggal_mulai: event.target.value })}
          />
        </label>

        <label className="sk-field">
          <span className="sk-field__label">Lokasi</span>
          <input
            type="text"
            value={draft.lokasi}
            onChange={(event) => update({ lokasi: event.target.value })}
            placeholder="Contoh: GOR Singalodra"
          />
        </label>

        <label className="sk-field">
          <span className="sk-field__label">Estimasi Dana (rencana acara)</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={draft.estimasi_dana}
            onChange={(event) => update({ estimasi_dana: event.target.value })}
            placeholder="0"
          />
        </label>

        {mode === 'create' ? (
          <div className="sk-field">
            <span className="sk-field__label">Status Acara</span>
            <div className="sk-status-row">
              <span className="sk-chip">Terjadwal</span>
              <span className="sk-muted">Status awal acara baru</span>
            </div>
          </div>
        ) : (
          <label className="sk-field">
            <span className="sk-field__label">Status Acara</span>
            <select
              value={draft.status}
              onChange={(event) => update({ status: event.target.value })}
            >
              <option value="terjadwal">Terjadwal</option>
              <option value="berjalan">Berjalan</option>
              <option value="selesai">Selesai</option>
            </select>
          </label>
        )}

        {mode === 'create' ? (
          <Button variant="outline" type="button" block onClick={fillSample}>
            Gunakan Contoh Acara
          </Button>
        ) : null}
      </form>

      {message ? <p className="sk-form-error">{message}</p> : null}
    </Modal>
  )
}

interface KelolaPanitiaModalProps {
  event: SekretarisKegiatanItem
  onClose: () => void
  onChanged: () => void | Promise<void>
}

export function KelolaPanitiaModal({ event, onClose, onChanged }: KelolaPanitiaModalProps) {
  const anggotaQuery = useApi(() => api.sekretarisAnggota(), [])
  const [selectedId, setSelectedId] = useState(0)
  const [jabatan, setJabatan] = useState('')
  const [busy, setBusy] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const members = anggotaQuery.data?.items ?? []
  const usedIds = new Set(event.panitia.map((item) => item.id_anggota))
  const available = members.filter((member) => !usedIds.has(member.id))

  const selected = available.some((member) => member.id === selectedId)
    ? selectedId
    : (available[0]?.id ?? 0)

  const fillSample = () => {
    if (available.length === 0) return
    setSelectedId(available[0].id)
    setJabatan('Seksi Dokumentasi')
    setError('')
  }

  const handleAdd = async () => {
    if (selected <= 0) {
      setError('Pilih anggota terlebih dahulu.')
      return
    }
    if (jabatan.trim().length < 2) {
      setError('Jabatan panitia minimal 2 karakter.')
      return
    }

    setBusy(true)
    setError('')
    try {
      await api.addPanitia({
        id_kegiatan: event.id,
        id_anggota: selected,
        jabatan: jabatan.trim(),
      })
      setJabatan('')
      setSelectedId(0)
      await onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah panitia.')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (idPanitia: number) => {
    setDeletingId(idPanitia)
    setError('')
    try {
      await api.deletePanitia(idPanitia)
      await onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus panitia.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Modal
      title="Kelola Struktur Kepanitiaan"
      onClose={onClose}
      className="sk-modal"
      hideClose
      footer={
        <Button variant="outline" block onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="sk-panitia-intro">
        <p className="sk-panitia-event">{event.nama}</p>
        <div className="sk-panitia-meta">
          <span>Panitia acuan:</span>
          <strong>{event.panitia.length}</strong>
        </div>
        <p className="sk-muted">
          Tambahkan anggota dan jabatan untuk menyusun kepanitiaan acara ini.
        </p>
      </div>

      <Button
        variant="outline"
        type="button"
        block
        onClick={fillSample}
        disabled={available.length === 0}
      >
        Isi contoh anggota &amp; jabatan
      </Button>

      <div className="sk-field-grid" style={{ marginTop: 16 }}>
        <label className="sk-field">
          <span className="sk-field__label">Pilih Anggota (ANGGOTA)</span>
          <select
            value={selected}
            onChange={(event) => setSelectedId(Number(event.target.value))}
            disabled={anggotaQuery.loading || available.length === 0}
          >
            {available.length === 0 ? (
              <option value={0}>
                {anggotaQuery.loading ? 'Memuat anggota…' : 'Semua anggota sudah menjadi panitia'}
              </option>
            ) : null}
            {available.map((member) => (
              <option key={member.id} value={member.id}>
                {member.nama} — {member.divisi}
              </option>
            ))}
          </select>
        </label>

        <label className="sk-field">
          <span className="sk-field__label">Jabatan Panitia</span>
          <input
            type="text"
            value={jabatan}
            onChange={(event) => setJabatan(event.target.value)}
            placeholder="Contoh: Seksi Dokumentasi"
          />
        </label>
      </div>

      <div style={{ marginTop: 14 }}>
        <Button
          variant="primary"
          block
          icon="plus"
          onClick={handleAdd}
          loading={busy}
          disabled={available.length === 0}
        >
          Tambah
        </Button>
      </div>

      {error ? <p className="sk-form-error">{error}</p> : null}
      {anggotaQuery.error ? (
        <p className="sk-form-error">Gagal memuat anggota: {anggotaQuery.error}</p>
      ) : null}

      <ul className="sk-panitia-list">
        {event.panitia.map((item) => (
          <li key={item.id}>
            <div>
              <p className="sk-panitia-name">{item.nama}</p>
              <p className="sk-panitia-role">{item.jabatan}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => handleDelete(item.id)}
              loading={deletingId === item.id}
              disabled={deletingId !== null && deletingId !== item.id}
            >
              Hapus
            </Button>
          </li>
        ))}
        {event.panitia.length === 0 ? (
          <li className="sk-empty">Belum ada panitia pada acara ini.</li>
        ) : null}
      </ul>
    </Modal>
  )
}
