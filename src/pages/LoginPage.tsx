import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icon'
import { homePathForRole } from '../lib/roles'

export function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Masukkan alamat email yang valid.')
      return
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }

    setBusy(true)
    try {
      const user = await login(normalizedEmail, password)
      toast(`Selamat datang, ${user.nama}.`, 'success')
      navigate(from ?? homePathForRole(user), { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Login gagal. Silakan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--login">
        <aside className="auth-panel auth-panel--aside auth-panel--aside-light">
          <h1 className="auth-aside__title">
            Sistem Keuangan &amp; Pengarsipan UKM
            <br />
            Persatuan Olahraga Politeknik Indramayu
          </h1>
        </aside>

        <section className="auth-panel auth-panel--form auth-panel--form-brand">
          <div className="auth-form-wrap">
            <h2 className="auth-title">Login Pengurus</h2>

            {error ? (
              <div className="auth-alert" role="alert">
                <Icon name="alert-circle" size={16} />
                <span>{error}</span>
              </div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-field">
                <span className="auth-field__icon">
                  <Icon name="user" size={24} />
                </span>
                <input
                  type="email"
                  name="email"
                  value={email}
                  placeholder="Email"
                  aria-label="Email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <span className="auth-field__icon">
                  <Icon name="lock" size={24} />
                </span>
                <input
                  type="password"
                  name="password"
                  value={password}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <div className="auth-links">
                <Link to="/register">Belum Punya Akun?</Link>
              </div>

              <div className="auth-submit-row">
                <button type="submit" className="auth-submit" disabled={busy}>
                  {busy ? <span className="spinner" aria-hidden="true" /> : 'Login'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
