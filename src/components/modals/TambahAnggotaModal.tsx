import { useMemo, useState, type FormEvent } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'

interface DivisiOption {
  id: number
  nama: string
  jenis: string
}

interface TambahAnggotaModalProps {
  divisi: DivisiOption[]
  onClose: () => void
  onSave: (payload: Record<string, unknown>) => Promise<void>
  busy: boolean
}

const PROGRAM_STUDI = [
  'Informatika',
  'Sistem Informasi',
  'Teknik Industri',
  'Manajemen',
  'Akuntansi',
  'Hukum',
  'Ilmu Komunikasi',
  'Hubungan Internasional',
  'Desain Komunikasi Visual',
  'Pendidikan Olahraga',
]

const JABATAN = [
  'Ketua',
  'Wakil Ketua',
  'Sekretaris',
  'Bendahara',
  'Koordinator',
  'Anggota',
  'Pengurus',
]

const ROLE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'ketua', label: 'Ketua' },
  { value: 'wakil_ketua', label: 'Wakil Ketua' },
  { value: 'sekretaris', label: 'Sekretaris' },
  { value: 'bendahara', label: 'Bendahara' },
  { value: 'koordinator_cabor', label: 'Koordinator' },
  { value: 'pengurus_divisi', label: 'Pengurus / Anggota' },
]

function today(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function roleForJabatan(jabatan: string): string {
  switch (jabatan.trim().toLowerCase()) {
    case 'ketua':
      return 'ketua'
    case 'wakil ketua':
      return 'wakil_ketua'
    case 'sekretaris':
      return 'sekretaris'
    case 'bendahara':
      return 'bendahara'
    case 'koordinator':
      return 'koordinator_cabor'
    default:
      return 'pengurus_divisi'
  }
}

interface AnggotaForm {
  nim: string
  nama: string
  program_studi: string
  no_hp: string
  id_divisi: number
  jabatan: string
  tanggal_bergabung: string
  status_aktif: boolean
  create_login: boolean
  username: string
  password: string
  peran: string
}

export function TambahAnggotaModal({ divisi, onClose, onSave, busy }: TambahAnggotaModalProps) {
  const firstDivisi = divisi[0]?.id ?? 0

  const [form, setForm] = useState<AnggotaForm>({
    nim: '',
    nama: '',
    program_studi: '',
    no_hp: '',
    id_divisi: firstDivisi,
    jabatan: '',
    tanggal_bergabung: today(),
    status_aktif: true,
    create_login: false,
    username: '',
    password: '',
    peran: 'pengurus_divisi',
  })
  const [error, setError] = useState('')

  const update = (patch: Partial<AnggotaForm>) =>
    setForm((current) => ({ ...current, ...patch }))

  const divisiOptions = useMemo(
    () =>
      divisi.map((item) => ({
        value: item.id,
        label: item.nama,
      })),
    [divisi],
  )

  const fillSample = () => {
    setError('')
    setForm({
      nim: '2025001001',
      nama: 'Aulia Rahma',
      program_studi: 'Informatika',
      no_hp: '081234567890',
      id_divisi: firstDivisi,
      jabatan: 'Anggota',
      tanggal_bergabung: today(),
      status_aktif: true,
      create_login: true,
      username: 'aulia.rahma',
      password: 'rahasia123',
      peran: 'pengurus_divisi',
    })
  }

  const handleRoleReset = () => {
    update({ peran: roleForJabatan(form.jabatan) })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (form.nama.trim().length < 3) {
      setError('Nama lengkap minimal 3 karakter.')
      return
    }
    if (form.nim.trim().length < 4) {
      setError('NIM minimal 4 karakter.')
      return
    }
    if (!form.tanggal_bergabung) {
      setError('Tanggal bergabung wajib diisi.')
      return
    }
    if (form.id_divisi <= 0) {
      setError('Divisi wajib dipilih.')
      return
    }
    if (form.create_login) {
      if (form.username.trim().length < 3) {
        setError('Username minimal 3 karakter.')
        return
      }
      if (!/^[a-z0-9._-]+$/.test(form.username.trim())) {
        setError('Username hanya boleh huruf kecil, angka, titik, garis bawah, dan tanda hubung.')
        return
      }
      if (form.password.length < 6) {
        setError('Password minimal 6 karakter.')
        return
      }
    }

    setError('')
    await onSave({
      nim: form.nim.trim(),
      nama: form.nama.trim(),
      program_studi: form.program_studi,
      no_hp: form.no_hp.trim(),
      id_divisi: form.id_divisi,
      jabatan: form.jabatan,
      tanggal_bergabung: form.tanggal_bergabung,
      status_aktif: form.status_aktif,
      create_login: form.create_login,
      username: form.username.trim(),
      password: form.password,
      peran: form.peran,
    })
  }

  return (
    <Modal
      title="Form Anggota & Akun Login"
      subtitle="Lengkapi data anggota. Akun login bersifat opsional."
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
          <Button variant="primary" type="submit" form="sk-anggota-form" loading={busy}>
            Simpan Data
          </Button>
        </>
      }
    >
      <form id="sk-anggota-form" className="sk-form" onSubmit={handleSubmit}>
        <Button
          variant="outline"
          type="button"
          block
          onClick={fillSample}
          disabled={busy}
        >
          Gunakan Data Contoh
        </Button>

        <div className="sk-form-grid">
          <label className="sk-field">
            <span className="sk-field__label">NIM *</span>
            <input
              type="text"
              value={form.nim}
              onChange={(event) => update({ nim: event.target.value })}
              placeholder="2025001001"
            />
          </label>

          <label className="sk-field">
            <span className="sk-field__label">Nama Lengkap *</span>
            <input
              type="text"
              value={form.nama}
              onChange={(event) => update({ nama: event.target.value })}
              placeholder="Aulia Rahma"
            />
          </label>

          <label className="sk-field">
            <span className="sk-field__label">Program Studi *</span>
            <select
              value={form.program_studi}
              onChange={(event) => update({ program_studi: event.target.value })}
            >
              <option value="">Pilih program studi</option>
              {PROGRAM_STUDI.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="sk-field">
            <span className="sk-field__label">No. HP / WhatsApp</span>
            <input
              type="text"
              value={form.no_hp}
              onChange={(event) => update({ no_hp: event.target.value })}
              placeholder="0812 3456 7890"
            />
          </label>

          <label className="sk-field">
            <span className="sk-field__label">Divisi *</span>
            <select
              value={form.id_divisi}
              onChange={(event) => update({ id_divisi: Number(event.target.value) })}
            >
              <option value={0}>Pilih divisi</option>
              {divisiOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="sk-field">
            <span className="sk-field__label">Jabatan *</span>
            <select
              value={form.jabatan}
              onChange={(event) => update({ jabatan: event.target.value })}
            >
              <option value="">Pilih jabatan</option>
              {JABATAN.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="sk-field">
            <span className="sk-field__label">Tanggal Bergabung *</span>
            <input
              type="date"
              value={form.tanggal_bergabung}
              onChange={(event) => update({ tanggal_bergabung: event.target.value })}
            />
          </label>

          <div className="sk-field">
            <span className="sk-field__label">Status Anggota *</span>
            <div className="sk-segmented">
              <button
                type="button"
                className={form.status_aktif ? 'is-active' : ''}
                onClick={() => update({ status_aktif: true })}
              >
                Aktif
              </button>
              <button
                type="button"
                className={!form.status_aktif ? 'is-active' : ''}
                data-tone="off"
                onClick={() => update({ status_aktif: false })}
              >
                Nonaktif
              </button>
            </div>
          </div>
        </div>

        <div className="sk-toggle-row">
          <span className="sk-toggle-row__label">
            Buat / Perbarui Akun Login (USER)
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={form.create_login}
            aria-label="Buat akun login"
            className={`sk-toggle${form.create_login ? ' is-on' : ''}`}
            onClick={() => update({ create_login: !form.create_login })}
          >
            <span className="sk-toggle__thumb" />
          </button>
        </div>

        {form.create_login ? (
          <>
            <div className="sk-form-grid">
              <label className="sk-field">
                <span className="sk-field__label">user_name *</span>
                <input
                  type="text"
                  value={form.username}
                  onChange={(event) => update({ username: event.target.value })}
                  placeholder="aulia.rahma"
                />
              </label>

              <label className="sk-field">
                <span className="sk-field__label">password contoh *</span>
                <input
                  type="text"
                  value={form.password}
                  onChange={(event) => update({ password: event.target.value })}
                  placeholder="rahasia123"
                />
              </label>

              <label className="sk-field">
                <span className="sk-field__label">role</span>
                <div className="sk-inline-action">
                  <select
                    value={form.peran}
                    onChange={(event) => update({ peran: event.target.value })}
                  >
                    {ROLE_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <Button variant="outline" type="button" onClick={handleRoleReset}>
                    Ganti role
                  </Button>
                </div>
              </label>
            </div>

            <p className="sk-form-note">
              Opsional: akun hanya dibuat bila toggle aktif. Username dan sandi hanya contoh.
            </p>
          </>
        ) : null}

        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}