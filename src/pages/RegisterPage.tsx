import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icon'
import { homePathForRole } from '../lib/roles'

export function RegisterPage() {
  const { register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const normalizedName = nama.trim()
    const normalizedEmail = email.trim().toLowerCase()

    if (normalizedName.length < 3) {
      setError('Nama lengkap minimal 3 karakter.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Masukkan alamat email yang valid.')
      return
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }
    if (password !== confirmation) {
      setError('Konfirmasi password tidak cocok.')
      return
    }

    setBusy(true)
    try {
      const user = await register({
        nama: normalizedName,
        email: normalizedEmail,
        password,
        password_confirmation: confirmation,
      })
      toast(`Pendaftaran berhasil. Selamat datang, ${user.nama}.`, 'success')
      navigate(homePathForRole(user), { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Pendaftaran gagal. Silakan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--register">
        <aside className="auth-panel auth-panel--aside auth-panel--aside-brand">
          <h1 className="auth-aside__title auth-aside__title--light">
            Sistem Keuangan &amp; Pengarsipan UKM
            <br />
            Persatuan Olahraga Politeknik Indramayu
          </h1>
        </aside>

        <section className="auth-panel auth-panel--form auth-panel--form-light">
          <div className="auth-form-wrap auth-form-wrap--wide">
            <h2 className="auth-title auth-title--dark">Daftar Pengurus</h2>

            {error ? (
              <div className="auth-alert" role="alert">
                <Icon name="alert-circle" size={16} />
                <span>{error}</span>
              </div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-field-group">
                <label className="auth-label" htmlFor="register-name">
                  Nama Lengkap
                </label>
                <div className="auth-field auth-field--compact">
                  <span className="auth-field__icon">
                    <Icon name="user" size={20} />
                  </span>
                  <input
                    id="register-name"
                    type="text"
                    name="nama"
                    value={nama}
                    placeholder="Nama lengkap pengurus"
                    autoComplete="name"
                    onChange={(event) => setNama(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field-group">
                <label className="auth-label" htmlFor="register-email">
                  Email
                </label>
                <div className="auth-field auth-field--compact">
                  <span className="auth-field__icon">
                    <Icon name="mail" size={20} />
                  </span>
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    value={email}
                    placeholder="nama@sikapo.test"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field-group">
                <label className="auth-label" htmlFor="register-password">
                  Password
                </label>
                <div className="auth-field auth-field--compact">
                  <span className="auth-field__icon">
                    <Icon name="lock" size={20} />
                  </span>
                  <input
                    id="register-password"
                    type="password"
                    name="password"
                    value={password}
                    placeholder="Minimal 6 karakter"
                    autoComplete="new-password"
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field-group">
                <label className="auth-label" htmlFor="register-confirmation">
                  Konfirmasi Password
                </label>
                <div className="auth-field auth-field--compact">
                  <span className="auth-field__icon">
                    <Icon name="lock" size={20} />
                  </span>
                  <input
                    id="register-confirmation"
                    type="password"
                    name="password_confirmation"
                    value={confirmation}
                    placeholder="Ulangi password"
                    autoComplete="new-password"
                    onChange={(event) => setConfirmation(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-switch">
                <Link to="/login">Sudah Punya Akun</Link>
              </div>

              <div className="auth-submit-row">
                <button type="submit" className="auth-submit auth-submit--solid" disabled={busy}>
                  {busy ? <span className="spinner" aria-hidden="true" /> : 'Daftar'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
