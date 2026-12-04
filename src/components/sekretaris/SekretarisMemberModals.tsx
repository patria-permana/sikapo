import { useMemo, useState, type FormEvent } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { useToast } from '../../context/ToastContext'
import { api } from '../../lib/api'
import { initials } from '../../lib/format'
import type {
  SekretarisAkunItem,
  SekretarisAnggotaItem,
  SekretarisDivisiItem,
  SekretarisPeranOption,
} from '../../types'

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

const FALLBACK_JABATAN = [
  'Ketua',
  'Wakil Ketua',
  'Sekretaris',
  'Bendahara',
  'Koordinator',
  'Anggota',
]

function today(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function usernameFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 40)
}

function MemberFormGrid({ children }: { children: React.ReactNode }) {
  return <div className="sk-form-grid">{children}</div>
}

function Segmented({
  value,
  onChange,
  first = 'Aktif',
  second = 'Nonaktif',
}: {
  value: boolean
  onChange: (value: boolean) => void
  first?: string
  second?: string
}) {
  return (
    <div className="sk-segmented">
      <button type="button" className={value ? 'is-active' : ''} onClick={() => onChange(true)}>
        {first}
      </button>
      <button
        type="button"
        className={!value ? 'is-active is-off' : ''}
        onClick={() => onChange(false)}
      >
        {second}
      </button>
    </div>
  )
}

interface MemberModalProps {
  divisi: SekretarisDivisiItem[]
  jabatan: string[]
  peranOptions: SekretarisPeranOption[]
  onClose: () => void
  onSaved: () => void
}

export function TambahAnggotaSekretarisModal({
  divisi,
  jabatan,
  peranOptions,
  onClose,
  onSaved,
}: MemberModalProps) {
  const { toast } = useToast()
  const firstDivision = divisi[0]?.id ?? 0
  const [form, setForm] = useState({
    nama: '',
    nim: '',
    program_studi: '',
    no_hp: '',
    id_divisi: firstDivision,
    jabatan: '',
    tanggal_bergabung: today(),
    status_aktif: true,
    create_login: false,
    username: '',
    password: '',
    peran: 'pengurus_divisi',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const jabatanOptions = useMemo(
    () => Array.from(new Set([...(jabatan ?? []), ...FALLBACK_JABATAN])),
    [jabatan],
  )
  const prodiOptions = useMemo(() => {
    const merged = new Set(PROGRAM_STUDI)
    if (form.program_studi) merged.add(form.program_studi)
    return Array.from(merged)
  }, [form.program_studi])

  const update = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (form.nama.trim().length < 3) return setError('Nama lengkap minimal 3 karakter.')
    if (form.nim.trim().length < 4) return setError('NIM minimal 4 karakter.')
    if (form.id_divisi <= 0) return setError('Divisi wajib dipilih.')
    if (!form.tanggal_bergabung) return setError('Tanggal bergabung wajib diisi.')
    if (form.create_login) {
      if (form.username.trim().length < 3) {
        return setError('Username minimal 3 karakter.')
      }
      if (!/^[a-z0-9._-]+$/.test(form.username.trim())) {
        return setError('Username hanya boleh huruf kecil, angka, titik, garis bawah, dan tanda hubung.')
      }
      if (form.password.length < 6) {
        return setError('Password minimal 6 karakter.')
      }
    }

    setBusy(true)
    try {
      await api.saveAnggota({
        nama: form.nama.trim(),
        nim: form.nim.trim(),
        program_studi: form.program_studi,
        no_hp: form.no_hp.trim(),
        id_divisi: form.id_divisi,
        jabatan: form.jabatan,
        tanggal_bergabung: form.tanggal_bergabung,
        status_aktif: form.status_aktif,
        create_login: form.create_login,
        username: form.username.trim().toLowerCase(),
        password: form.password,
        peran: form.peran,
      })

      toast(
        form.create_login
          ? 'Anggota dan akun login berhasil dibuat.'
          : 'Anggota berhasil ditambahkan.',
        'success',
      )
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan anggota.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Form Anggota & Akun Login"
      subtitle="Lengkapi data anggota. Akun login bersifat opsional."
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--member"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy} style={{ flex: '0 0 34%' }}>
            Batal
          </Button>
          <Button variant="primary" type="submit" form="sk-member-create" loading={busy}>
            Simpan Data
          </Button>
        </>
      }
    >
      <form id="sk-member-create" onSubmit={submit}>
        <MemberFormGrid>
          <label className="bh-field">
            <span className="bh-label">NIM *</span>
            <input
              className="bh-input"
              value={form.nim}
              onChange={(event) => update({ nim: event.target.value })}
              placeholder="2025001001"
              autoFocus
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Nama Lengkap *</span>
            <input
              className="bh-input"
              value={form.nama}
              onChange={(event) => update({ nama: event.target.value })}
              placeholder="Aulia Rahma"
            />
          </label>

          <label className="bh-field">
            <span className="bh-label">Program Studi *</span>
            <select
              className="bh-select"
              value={form.program_studi}
              onChange={(event) => update({ program_studi: event.target.value })}
            >
              <option value="">Pilih program studi</option>
              {prodiOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">No. HP / WhatsApp</span>
            <input
              className="bh-input"
              value={form.no_hp}
              onChange={(event) => update({ no_hp: event.target.value })}
              placeholder="0812 3456 7890"
            />
          </label>

          <label className="bh-field">
            <span className="bh-label">Divisi *</span>
            <select
              className="bh-select"
              value={form.id_divisi}
              onChange={(event) => update({ id_divisi: Number(event.target.value) })}
            >
              <option value={0}>Pilih divisi</option>
              {divisi.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">Jabatan *</span>
            <select
              className="bh-select"
              value={form.jabatan}
              onChange={(event) => update({ jabatan: event.target.value })}
            >
              <option value="">Pilih jabatan</option>
              {jabatanOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="bh-field">
            <span className="bh-label">Tanggal Bergabung *</span>
            <input
              type="date"
              className="bh-input"
              value={form.tanggal_bergabung}
              onChange={(event) => update({ tanggal_bergabung: event.target.value })}
            />
          </label>
          <div className="bh-field">
            <span className="bh-label">Status Anggota *</span>
            <Segmented
              value={form.status_aktif}
              onChange={(value) => update({ status_aktif: value })}
            />
          </div>
        </MemberFormGrid>

        <div className="sk-toggle-row">
          <span className="sk-toggle-row__label">Buat akun login anggota</span>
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
            <MemberFormGrid>
              <label className="bh-field">
                <span className="bh-label">Username *</span>
                <input
                  className="bh-input"
                  value={form.username}
                  onChange={(event) => update({ username: event.target.value })}
                  onFocus={() => {
                    if (!form.username) update({ username: usernameFromName(form.nama) })
                  }}
                  placeholder="aulia.rahma"
                />
              </label>
              <label className="bh-field">
                <span className="bh-label">Password Awal *</span>
                <input
                  type="password"
                  className="bh-input"
                  value={form.password}
                  onChange={(event) => update({ password: event.target.value })}
                  placeholder="Minimal 6 karakter"
                />
              </label>
              <label className="bh-field sk-form-grid__wide">
                <span className="bh-label">Peran akun</span>
                <select
                  className="bh-select"
                  value={form.peran}
                  onChange={(event) => update({ peran: event.target.value })}
                >
                  {peranOptions.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </MemberFormGrid>
            <p className="sk-form-note">
              Akun hanya dibuat bila sakelar aktif. Kata sandi dapat diubah kemudian melalui menu
              Kelola Akun.
            </p>
          </>
        ) : null}

        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}

export function EditAnggotaSekretarisModal({
  member,
  divisi,
  jabatan,
  onClose,
  onSaved,
}: {
  member: SekretarisAnggotaItem
  divisi: SekretarisDivisiItem[]
  jabatan: string[]
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [form, setForm] = useState({
    nama: member.nama,
    nim: member.nim,
    program_studi: member.program_studi,
    no_hp: member.no_hp,
    id_divisi: member.id_divisi,
    jabatan: member.jabatan,
    tanggal_bergabung: member.tanggal_bergabung,
    status_aktif: member.status_aktif,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const jabatanOptions = useMemo(
    () => Array.from(new Set([...(jabatan ?? []), ...FALLBACK_JABATAN])),
    [jabatan],
  )
  const prodiOptions = useMemo(() => {
    const merged = new Set(PROGRAM_STUDI)
    if (form.program_studi) merged.add(form.program_studi)
    return Array.from(merged)
  }, [form.program_studi])
  const update = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (form.nama.trim().length < 3) return setError('Nama lengkap minimal 3 karakter.')
    if (form.nim.trim().length < 4) return setError('NIM minimal 4 karakter.')
    if (form.id_divisi <= 0) return setError('Divisi wajib dipilih.')

    setBusy(true)
    try {
      await api.saveAnggota({
        id: member.id,
        nama: form.nama.trim(),
        nim: form.nim.trim(),
        program_studi: form.program_studi,
        no_hp: form.no_hp.trim(),
        id_divisi: form.id_divisi,
        jabatan: form.jabatan,
        tanggal_bergabung: form.tanggal_bergabung,
        status_aktif: form.status_aktif,
      })
      toast('Data anggota berhasil diperbarui.', 'success')
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui anggota.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Edit Data Anggota"
      subtitle={
        member.account
          ? 'Perubahan data tidak mengubah username atau peran akun.'
          : 'Anggota ini belum memiliki akun login.'
      }
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--edit-member"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy} style={{ flex: '0 0 34%' }}>
            Batalkan
          </Button>
          <Button variant="primary" type="submit" form="sk-member-edit" loading={busy}>
            Simpan Perubahan
          </Button>
        </>
      }
    >
      <form id="sk-member-edit" onSubmit={submit}>
        <div className="sk-avatar-row">
          <span className="sk-avatar-preview">{initials(member.nama)}</span>
          <div>
            <strong>{member.nama}</strong>
            <p>Foto profil menggunakan inisial nama. Berkas foto belum dikelola oleh API.</p>
          </div>
        </div>

        <MemberFormGrid>
          <label className="bh-field">
            <span className="bh-label">NIM *</span>
            <input
              className="bh-input"
              value={form.nim}
              onChange={(event) => update({ nim: event.target.value })}
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Nama Lengkap *</span>
            <input
              className="bh-input"
              value={form.nama}
              onChange={(event) => update({ nama: event.target.value })}
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Program Studi *</span>
            <select
              className="bh-select"
              value={form.program_studi}
              onChange={(event) => update({ program_studi: event.target.value })}
            >
              <option value="">Pilih program studi</option>
              {prodiOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">No. HP / WhatsApp</span>
            <input
              className="bh-input"
              value={form.no_hp}
              onChange={(event) => update({ no_hp: event.target.value })}
            />
          </label>
          <label className="bh-field">
            <span className="bh-label">Divisi *</span>
            <select
              className="bh-select"
              value={form.id_divisi}
              onChange={(event) => update({ id_divisi: Number(event.target.value) })}
            >
              {divisi.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">Jabatan *</span>
            <select
              className="bh-select"
              value={form.jabatan}
              onChange={(event) => update({ jabatan: event.target.value })}
            >
              <option value="">Pilih jabatan</option>
              {jabatanOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="bh-field">
            <span className="bh-label">Tanggal Bergabung *</span>
            <input
              type="date"
              className="bh-input"
              value={form.tanggal_bergabung}
              onChange={(event) => update({ tanggal_bergabung: event.target.value })}
            />
          </label>
          <div className="bh-field">
            <span className="bh-label">Status Anggota *</span>
            <Segmented
              value={form.status_aktif}
              onChange={(value) => update({ status_aktif: value })}
            />
          </div>
        </MemberFormGrid>

        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}

export function KelolaAkunModal({
  member,
  account,
  peranOptions,
  onClose,
  onSaved,
}: {
  member: SekretarisAnggotaItem
  account: SekretarisAkunItem | null
  peranOptions: SekretarisPeranOption[]
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [username, setUsername] = useState(
    account?.username ?? usernameFromName(member.nama),
  )
  const [peran, setPeran] = useState(account?.peran ?? 'pengurus_divisi')
  const [statusAktif, setStatusAktif] = useState(account?.status_aktif ?? member.status_aktif)
  const [resetPassword, setResetPassword] = useState(false)
  const [password, setPassword] = useState('Sikapo123!')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (username.trim().length < 3) return setError('Username minimal 3 karakter.')
    if (!/^[a-z0-9._-]+$/.test(username.trim().toLowerCase())) {
      return setError('Username hanya boleh huruf kecil, angka, titik, garis bawah, dan tanda hubung.')
    }
    if (resetPassword && password.length < 6) {
      return setError('Password minimal 6 karakter.')
    }

    setBusy(true)
    try {
      await api.saveAccount({
        id_pengguna: account?.id_pengguna,
        id_anggota: member.id,
        username: username.trim().toLowerCase(),
        peran,
        status_aktif: statusAktif,
        reset_password: resetPassword || !account,
        password: resetPassword || !account ? password : undefined,
      })
      toast(
        account
          ? resetPassword
            ? 'Akun diperbarui dan kata sandi berhasil direset.'
            : 'Akun pengguna berhasil diperbarui.'
          : 'Akun login berhasil dibuat.',
        'success',
      )
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan akun.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={account ? 'Kelola Akun Pengguna' : 'Buat Akun Pengguna'}
      subtitle={`${member.nama} · ${member.divisi}`}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--account"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Tutup
          </Button>
          <Button variant="primary" type="submit" form="sk-account-form" loading={busy}>
            Simpan Akun
          </Button>
        </>
      }
    >
      <form id="sk-account-form" onSubmit={submit}>
        <div className="sk-account-identity">
          <span className="sk-account-identity__avatar">{initials(member.nama)}</span>
          <div>
            <strong>{member.nama}</strong>
            <p>
              {member.jabatan || 'Anggota'} · {member.divisi}
            </p>
          </div>
        </div>

        <label className="bh-field">
          <span className="bh-label">Username</span>
          <input
            className="bh-input"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="nama.anggota"
            autoFocus
          />
        </label>

        <div className="bh-field">
          <span className="bh-label">Peran sistem</span>
          <div className="sk-role-grid">
            {peranOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`sk-role-chip${peran === option.value ? ' is-active' : ''}`}
                onClick={() => setPeran(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <span className="bh-field__hint">
            Peran menentukan ruang kerja yang dapat diakses pengguna setelah masuk.
          </span>
        </div>

        <div className="bh-field">
          <span className="bh-label">Status akun</span>
          <Segmented value={statusAktif} onChange={setStatusAktif} />
        </div>

        <button
          type="button"
          className={`sk-reset-password${resetPassword ? ' is-active' : ''}`}
          onClick={() => setResetPassword((current) => !current)}
        >
          <span>
            <strong>{resetPassword ? 'Reset kata sandi aktif' : 'Reset kata sandi'}</strong>
            <small>
              {resetPassword
                ? 'Kata sandi di bawah akan diterapkan saat disimpan.'
                : 'Aktifkan untuk mengganti kata sandi pengguna.'}
            </small>
          </span>
          <span className="sk-checkmark" aria-hidden="true">
            {resetPassword ? '✓' : ''}
          </span>
        </button>

        {resetPassword || !account ? (
          <label className="bh-field">
            <span className="bh-label">Kata sandi baru</span>
            <input
              type="text"
              className="bh-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
        ) : null}

        <p className="bh-modal-note">
          Gunakan kata sandi sementara yang kuat, lalu minta pengguna menggantinya. Username harus
          unik di seluruh sistem.
        </p>
        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}

export function MasterDataModal({
  mode,
  division,
  divisions,
  jabatan,
  onClose,
  onSaved,
}: {
  mode: 'divisi' | 'jabatan'
  division?: SekretarisDivisiItem | null
  divisions: SekretarisDivisiItem[]
  jabatan: string[]
  onClose: () => void
  onSaved: () => void
}) {
  const { toast } = useToast()
  const [kind, setKind] = useState<'divisi' | 'jabatan'>(mode)
  const [nama, setNama] = useState(division?.nama ?? '')
  const [jenis, setJenis] = useState(division?.jenis ?? 'pengurus')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const isEdit = Boolean(division)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (nama.trim().length < 2) return setError('Nama minimal 2 karakter.')

    setBusy(true)
    try {
      if (kind === 'jabatan') {
        await api.saveJabatan(nama.trim())
        toast('Jabatan baru berhasil ditambahkan.', 'success')
      } else {
        await api.saveDivisi({
          id: division?.id,
          nama: nama.trim(),
          jenis,
        })
        toast(
          division ? 'Divisi berhasil diperbarui.' : 'Divisi baru berhasil ditambahkan.',
          'success',
        )
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data master.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={isEdit ? 'Edit Divisi' : 'Kelola Master Divisi & Jabatan'}
      subtitle={
        isEdit
          ? 'Perubahan nama berlaku untuk seluruh anggota dan acara terkait.'
          : 'Tambahkan data acuan untuk formulir anggota dan divisi baru.'
      }
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--master"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Tutup
          </Button>
          <Button variant="primary" type="submit" form="sk-master-form" loading={busy}>
            {isEdit ? 'Simpan Perubahan' : `Tambah ${kind === 'divisi' ? 'Divisi' : 'Jabatan'}`}
          </Button>
        </>
      }
    >
      <form id="sk-master-form" onSubmit={submit}>
        {!isEdit ? (
          <div className="sk-master-switch">
            <button
              type="button"
              className={kind === 'divisi' ? 'is-active' : ''}
              onClick={() => setKind('divisi')}
            >
              Divisi
            </button>
            <button
              type="button"
              className={kind === 'jabatan' ? 'is-active' : ''}
              onClick={() => setKind('jabatan')}
            >
              Jabatan
            </button>
          </div>
        ) : null}

        <label className="bh-field">
          <span className="bh-label">{kind === 'divisi' ? 'Nama Divisi *' : 'Nama Jabatan *'}</span>
          <input
            className="bh-input"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            placeholder={kind === 'divisi' ? 'Contoh: Divisi Media & Publikasi' : 'Contoh: Koordinator'}
            autoFocus
          />
        </label>

        {kind === 'divisi' ? (
          <label className="bh-field">
            <span className="bh-label">Jenis divisi</span>
            <select
              className="bh-select"
              value={jenis}
              onChange={(event) => setJenis(event.target.value)}
            >
              <option value="pengurus">Pengurus</option>
              <option value="bph">Badan Pengurus Harian</option>
              <option value="cabor">Cabang Olahraga</option>
            </select>
          </label>
        ) : null}

        <div className="sk-master-existing">
          <span className="bh-label">{kind === 'divisi' ? 'Divisi terdaftar' : 'Jabatan terdaftar'}</span>
          <div className="sk-chip-list">
            {(kind === 'divisi' ? divisions.map((item) => item.nama) : jabatan).map((item) => (
              <span key={item} className="sk-data-chip">
                {item}
              </span>
            ))}
          </div>
        </div>

        <p className="bh-modal-note">
          Data master dipakai sebagai pilihan pada formulir anggota dan kepanitiaan. Divisi yang
          masih memiliki anggota tidak dapat dihapus.
        </p>
        {error ? <p className="sk-form-error">{error}</p> : null}
      </form>
    </Modal>
  )
}
