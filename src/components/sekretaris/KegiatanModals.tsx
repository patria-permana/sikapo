import { useMemo, useState, type FormEvent } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext'
import { initials, rupiah, tanggalPanjang } from '../../lib/format'
import type { SekretarisKegiatanItem } from '../../types'

function today(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

const STATUS_OPTIONS = [
  { value: 'terjadwal', label: 'Terjadwal' },
  { value: 'berjalan', label: 'Berjalan' },
  { value: 'selesai', label: 'Selesai' },
]

export function AcaraFormModal({
  mode,
  event,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  event?: SekretarisKegiatanItem | null
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [form, setForm] = useState({
    nama_kegiatan: event?.nama ?? '',
    lokasi: event?.lokasi ?? '',
    penanggung_jawab: event?.penanggung_jawab ?? '',
    estimasi_dana: event && event.estimasi_dana > 0 ? String(event.estimasi_dana) : '',
    tanggal_mulai: event?.tanggal_mulai ?? today(),
    tanggal_selesai: event?.tanggal_selesai ?? '',
    status: event?.status_key ?? 'terjadwal',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }))

  const submit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    setError('')
    if (form.nama_kegiatan.trim().length < 3) {
      return setError('Nama acara minimal 3 karakter.')
    }
    if (!form.tanggal_mulai) return setError('Tanggal pelaksanaan wajib diisi.')

    setBusy(true)
    try {
      const payload = {
        nama_kegiatan: form.nama_kegiatan.trim(),
        lokasi: form.lokasi.trim(),
        penanggung_jawab: form.penanggung_jawab.trim(),
        estimasi_dana: Number(form.estimasi_dana.replace(/[^0-9]/g, '') || 0),
        tanggal_mulai: form.tanggal_mulai,
        tanggal_selesai: form.tanggal_selesai || form.tanggal_mulai,
        status: form.status,
      }
      if (mode === 'edit' && event) {
        await api.updateKegiatan({ ...payload, id: event.id })
        toast('Acara berhasil diperbarui.', 'success')
      } else {
        await api.createKegiatan(payload)
        toast('Acara baru berhasil dibuat.', 'success')
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan acara.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={mode === 'edit' ? 'Edit Acara' : 'Form Acara'}
      subtitle={
        mode === 'edit'
          ? 'Perbarui informasi acara. Data kepanitiaan tidak berubah.'
          : 'Catat agenda baru agar dapat dikelola administrasinya.'
      }
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--event"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy} style={{ flex: '0 0 34%' }}>
            Batalkan
          </Button>
          <Button variant="primary" type="submit" form="sk-event-form" loading={busy}>
            {mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Acara'}
          </Button>
        </>
      }
    >
      <form id="sk-event-form" onSubmit={submit}>
        <label className="bh-field">
          <span className="bh-label">Nama Acara *</span>
          <input
            className="bh-input"
            value={form.nama_kegiatan}
            onChange={(event) => update({ nama_kegiatan: event.target.value })}
            placeholder="Contoh: Turnamen Internal Futsal"
            autoFocus
          />
        </label>

        <div className="sk-form-grid">
          <label className="bh-field">
            <span className="bh-label">Tanggal Pelaksanaan *</span>
            <input
              type="date"
              className="bh-input"
              value={form.tanggal_mulai}
              onChange={(event) => update({ tanggal_mulai: event.target.value })}
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Tanggal Selesai</span>
            <input
              type="date"
              className="bh-input"
              value={form.tanggal_selesai}
              onChange={(event) => update({ tanggal_selesai: event.target.value })}
            />
          </label>
        </div>

        <label className="bh-field">
          <span className="bh-label">Lokasi</span>
          <input
            className="bh-input"
            value={form.lokasi}
            onChange={(event) => update({ lokasi: event.target.value })}
            placeholder="GOR Kampus / Ruang Rapat"
          />
        </label>

        <div className="sk-form-grid">
          <label className="bh-field">
            <span className="bh-label">Penanggung Jawab</span>
            <input
              className="bh-input"
              value={form.penanggung_jawab}
              onChange={(event) => update({ penanggung_jawab: event.target.value })}
              placeholder="Nama koordinator acara"
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Estimasi Dana</span>
            <span className="bh-money-input">
              <span>Rp</span>
              <input
                inputMode="numeric"
                value={form.estimasi_dana}
                onChange={(event) => update({ estimasi_dana: event.target.value })}
                placeholder="0"
              />
            </span>
          </label>
        </div>

        <div className="bh-field">
          <span className="bh-label">Status Acara</span>
          <div className="sk-status-options">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={form.status === option.value ? 'is-active' : ''}
                onClick={() => update({ status: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {event ? (
          <p className="bh-modal-note">
            Estimasi dana merupakan rencana acara, bukan transaksi keuangan. Perubahan anggaran
            tetap diverifikasi oleh Bendahara.
          </p>
        ) : null}
        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}

export function KelolaPanitiaModal({
  event,
  onClose,
  onChanged,
  onShowInfo,
}: {
  event: SekretarisKegiatanItem
  onClose: () => void
  onChanged: () => void
  onShowInfo: () => void
}) {
  const { toast } = useToast()
  const membersQuery = useApi(() => api.sekretarisAnggota(), [])
  const [idAnggota, setIdAnggota] = useState(0)
  const [jabatan, setJabatan] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const members = membersQuery.data?.items.filter((item) => item.status_aktif) ?? []
  const existingIds = useMemo(
    () => new Set(event.panitia.map((item) => item.id_anggota)),
    [event.panitia],
  )
  const availableMembers = members.filter((item) => !existingIds.has(item.id))

  const add = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    setError('')
    if (idAnggota <= 0) return setError('Pilih anggota yang akan ditugaskan.')
    if (jabatan.trim().length < 2) return setError('Jabatan kepanitiaan minimal 2 karakter.')

    setBusy(true)
    try {
      await api.addPanitia({
        id_kegiatan: event.id,
        id_anggota: idAnggota,
        jabatan: jabatan.trim(),
      })
      toast('Panitia berhasil ditambahkan.', 'success')
      setJabatan('')
      setIdAnggota(0)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah panitia.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (idPanitia: number, nama: string) => {
    setBusy(true)
    setError('')
    try {
      await api.deletePanitia(idPanitia)
      toast(`Panitia ${nama} berhasil dihapus.`, 'success')
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus panitia.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Kepanitiaan Acara"
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--panitia"
      hideClose
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="sk-event-summary">
        <div>
          <span className="sk-eyebrow">Acara</span>
          <strong>{event.nama}</strong>
          <p>
            {tanggalPanjang(event.tanggal_mulai)} · {event.lokasi || 'Lokasi belum ditentukan'}
          </p>
        </div>
        <span className="sk-event-summary__count">
          {event.panitia.length} Panitia
        </span>
      </div>

      <form className="sk-panitia-form" onSubmit={add}>
        <div className="sk-panitia-form__fields">
          <label className="bh-field">
            <span className="bh-label">Pilih Anggota</span>
            <select
              className="bh-select"
              value={idAnggota}
              onChange={(formEvent) => setIdAnggota(Number(formEvent.target.value))}
            >
              <option value={0}>Pilih anggota aktif</option>
              {availableMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.nama} · {member.divisi}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">Jabatan Kepanitiaan</span>
            <input
              className="bh-input"
              value={jabatan}
              onChange={(formEvent) => setJabatan(formEvent.target.value)}
              placeholder="Contoh: Koordinator Lapangan"
            />
          </label>
        </div>
        <Button variant="outline" type="submit" icon="plus" loading={busy}>
          Tambah Panitia
        </Button>
      </form>

      <div className="sk-panitia-block">
        <span className="sk-eyebrow">Daftar Panitia</span>
        <div className="sk-panitia-list">
          {event.panitia.length === 0 ? (
            <div className="sk-panitia-empty">Belum ada panitia untuk acara ini.</div>
          ) : (
            event.panitia.map((item) => (
              <div key={item.id} className="sk-panitia-row">
                <span className="sk-panitia-row__avatar">{initials(item.nama)}</span>
                <span className="sk-panitia-row__text">
                  <strong>{item.nama}</strong>
                  <small>{item.jabatan || 'Panitia'}</small>
                </span>
                <button
                  type="button"
                  className="sk-icon-button"
                  aria-label={`Hapus ${item.nama}`}
                  title="Hapus panitia"
                  onClick={() => void remove(item.id, item.nama)}
                  disabled={busy}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="sk-modal-inline-actions">
        <button type="button" className="bh-link-button" onClick={onShowInfo}>
          Info data acuan
        </button>
        <span>{rupiah(event.estimasi_dana)} estimasi dana</span>
      </div>

      {error ? <p className="sk-form-error">{error}</p> : null}
    </Modal>
  )
}

export function PemberitahuanAcaraModal({
  title,
  message,
  onClose,
}: {
  title: string
  message: string
  onClose: () => void
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--notice"
      hideClose
      footer={
        <Button variant="primary" onClick={onClose}>
          Mengerti
        </Button>
      }
    >
      <p className="sk-notice-copy">{message}</p>
    </Modal>
  )
}
