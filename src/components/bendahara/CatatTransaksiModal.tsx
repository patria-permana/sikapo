import { useRef, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { angka, fileSize, tanggal } from '../../lib/format'
import type { KasJenis } from '../../data/bendahara'

export interface TransaksiDraft {
  jenis: KasJenis
  tanggal: string
  keterangan: string
  acara: string
  pencatat: string
  nominal: number
  bukti: string
  catatan?: string
  pos_id?: number
  file?: File | null
}

interface TransaksiPreset {
  jenis?: KasJenis
  keterangan?: string
  acara?: string
  pencatat?: string
  nominal?: number
  bukti?: string
  catatan?: string
}

export interface TransaksiPosOption {
  value: string
  label: string
  acara: string
}

export function CatatTransaksiModal({
  onClose,
  onSave,
  preset,
  mode = 'kas',
  posOptions,
  busy = false,
}: {
  onClose: () => void
  onSave: (draft: TransaksiDraft) => void | Promise<void>
  preset?: TransaksiPreset
  mode?: 'kas' | 'setoran'
  posOptions: TransaksiPosOption[]
  busy?: boolean
}) {
  const [contoh, setContoh] = useState('')
  const [jenis, setJenis] = useState<KasJenis>(preset?.jenis ?? 'masuk')
  const [tanggalValue, setTanggalValue] = useState('2026-11-26')
  const [sumber, setSumber] = useState(
    preset?.jenis === 'keluar' ? posOptions[0]?.value ?? '' : '',
  )
  const [nominal, setNominal] = useState(preset?.nominal ? String(preset.nominal) : '')
  const [keterangan, setKeterangan] = useState(preset?.keterangan ?? '')
  const [bukti, setBukti] = useState(preset?.bukti ?? '')
  const [berkasFile, setBerkasFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const changeJenis = (next: KasJenis) => {
    setJenis(next)
    setSumber(next === 'keluar' ? sumber || posOptions[0]?.value || '' : '')
  }

  const handleFile = (file: File | undefined) => {
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'application/pdf']
    if (!allowed.includes(file.type)) {
      setError('Berkas harus JPG, PNG, atau PDF.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran berkas maksimal 5 MB.')
      return
    }
    setError('')
    setBerkasFile(file)
    setBukti(`${file.name} · ${fileSize(file.size)}`)
  }

  const handleSave = () => {
    const description = keterangan.trim() || contoh.trim()
    const amount = Number(nominal || 0)
    const selectedPos = posOptions.find((option) => option.value === sumber)

    if (description.length < 3) {
      setError('Keterangan transaksi minimal 3 karakter.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Nominal transaksi harus lebih dari nol.')
      return
    }
    if (jenis === 'keluar' && !selectedPos) {
      setError('Pilih pos anggaran yang sudah disetujui untuk transaksi pengeluaran.')
      return
    }
    if (!tanggalValue) {
      setError('Tanggal transaksi wajib diisi.')
      return
    }

    const acara =
      preset?.acara ??
      (mode === 'setoran' ? 'Kas Cabor' : selectedPos?.acara ?? 'Kas Umum')

    void onSave({
      jenis,
      tanggal: tanggalValue,
      keterangan: description,
      acara,
      pencatat: preset?.pencatat ?? 'Bendahara Umum',
      nominal: amount,
      bukti,
      catatan: preset?.catatan,
      pos_id: jenis === 'keluar' && selectedPos ? Number(selectedPos.value) : undefined,
      file: berkasFile,
    })
  }

  return (
    <Modal
      title={mode === 'setoran' ? 'Catat Setoran Kas Cabor' : 'Form Catat Transaksi Kas'}
      subtitle={
        mode === 'setoran'
          ? 'Catat setoran rutin dari cabang olahraga ke kas UKM.'
          : 'Catat pemasukan atau pengeluaran kas UKM beserta bukti nota.'
      }
      onClose={onClose}
      className="bh-modal bh-modal--transaksi"
      closeVariant="text"
    >
      <input
        className="bh-input bh-input--top"
        value={contoh}
        placeholder="Isi data contoh"
        aria-label="Data contoh"
        onChange={(event) => setContoh(event.target.value)}
      />

      <div className="bh-field">
        <span className="bh-label">Jenis Transaksi</span>
        <div className="bh-type-options">
          <button
            type="button"
            className={`bh-type-option${jenis === 'masuk' ? ' is-active' : ''}`}
            onClick={() => changeJenis('masuk')}
            disabled={busy}
          >
            Pemasukan (Masuk)
          </button>
          <button
            type="button"
            className={`bh-type-option${jenis === 'keluar' ? ' is-active' : ''}`}
            onClick={() => changeJenis('keluar')}
            disabled={busy}
          >
            Pengeluaran (Keluar)
          </button>
        </div>
        <span className={`bh-type-selected bh-type-selected--${jenis}`}>
          {jenis === 'masuk' ? 'Masuk' : 'Keluar'}
        </span>
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-tanggal">
          Tanggal Transaksi
        </label>
        <span className="bh-date">
          <input
            id="bh-tanggal"
            type="date"
            value={tanggalValue}
            onChange={(event) => setTanggalValue(event.target.value)}
            aria-label="Tanggal transaksi"
            disabled={busy}
          />
          <span className="bh-date__display">{tanggal(tanggalValue)}</span>
          <Icon name="calendar" size={18} />
        </span>
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-sumber">
          Sumber / Pos Anggaran
        </label>
        <span className="bh-select-wrap">
          <select
            id="bh-sumber"
            className="bh-select"
            value={sumber}
            onChange={(event) => setSumber(event.target.value)}
            disabled={busy}
          >
            <option value="">Opsional untuk pemasukan non-acara</option>
            {posOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size={16} />
        </span>
        {sumber ? (
          <span className="bh-field__hint">
            {posOptions.find((option) => option.value === sumber)?.label ?? sumber}
          </span>
        ) : null}
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-nominal">
          Nominal Transaksi
        </label>
        <span className="bh-money-input">
          <span>Rp</span>
          <input
            id="bh-nominal"
            inputMode="numeric"
            value={nominal ? angka(Number(nominal)) : ''}
            placeholder="0"
            onChange={(event) => setNominal(event.target.value.replace(/\D/g, ''))}
            disabled={busy}
          />
        </span>
      </div>

      <div className="bh-field">
        <label className="bh-label" htmlFor="bh-keterangan">
          Keterangan
        </label>
        <textarea
          id="bh-keterangan"
          className="bh-textarea"
          value={keterangan}
          placeholder="Tuliskan keterangan transaksi"
          onChange={(event) => setKeterangan(event.target.value)}
          disabled={busy}
        />
      </div>

      <div className="bh-field">
        <span className="bh-label">Unggah Bukti Nota / Kwitansi</span>
        <label className="bh-dropzone">
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0])}
            disabled={busy}
          />
          <Icon name="upload" size={22} className="bh-dropzone__icon" />
          {bukti ? (
            <>
              <strong>{bukti}</strong>
              <small>Klik untuk mengganti berkas</small>
            </>
          ) : (
            <>
              <strong>Pilih JPG, PNG, PDF · maksimal 5 MB</strong>
              <small>Berkas akan diunggah ke server SIKAPO.</small>
            </>
          )}
        </label>
        {bukti ? (
          <button
            type="button"
            className="bh-link-button"
            onClick={() => {
              setBukti('')
              setBerkasFile(null)
              if (fileRef.current) fileRef.current.value = ''
            }}
            disabled={busy}
          >
            Hapus berkas
          </button>
        ) : null}
      </div>

      <p className="bh-modal-note">
        Transaksi disimpan ke buku kas organisasi. Pengeluaran hanya dapat memakai pos RAB
        yang sudah disetujui Ketua Umum.
      </p>

      {error ? <p className="bh-field__error">{error}</p> : null}

      <div className="bh-modal-actions">
        <Button variant="outline" onClick={onClose} disabled={busy}>
          Batal
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={busy}>
          {busy ? 'Menyimpan…' : 'Simpan Transaksi'}
        </Button>
      </div>
    </Modal>
  )
}
