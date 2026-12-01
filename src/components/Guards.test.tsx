import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { RequireRole } from './Guards'
import type { AuthUser } from '../types'

const authState = vi.hoisted(() => ({
  current: { user: null as AuthUser | null, loading: false },
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => authState.current,
}))

function user(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id_pengguna: 1,
    id_anggota: 1,
    username: 'tester',
    nama: 'Tester',
    email: 'tester@sikapo.test',
    peran: 'ketua',
    peran_label: 'Ketua Umum',
    id_divisi: 3,
    nama_divisi: 'Futsal',
    jenis_divisi: 'cabor',
    ...overrides,
  }
}

function renderGuarded(initialPath = '/dashboard') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<RequireRole allow={['ketua']} />}>
          <Route path="/dashboard" element={<div>Ketua dashboard</div>} />
        </Route>
        <Route path="/cabor" element={<div>Cabor home</div>} />
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireRole', () => {
  beforeEach(() => {
    authState.current = { user: null, loading: false }
  })

  it('renders the guarded route for an allowed workspace', () => {
    authState.current = { user: user({ peran: 'ketua' }), loading: false }
    renderGuarded()

    expect(screen.getByText('Ketua dashboard')).toBeInTheDocument()
  })

  it('redirects a koordinator_cabor away from the ketua dashboard', () => {
    authState.current = { user: user({ peran: 'koordinator_cabor' }), loading: false }
    renderGuarded()

    expect(screen.queryByText('Ketua dashboard')).not.toBeInTheDocument()
    expect(screen.getByText('Cabor home')).toBeInTheDocument()
  })

  it('redirects a legacy pengurus_divisi away from the ketua dashboard', () => {
    authState.current = { user: user({ peran: 'pengurus_divisi' }), loading: false }
    renderGuarded()

    expect(screen.queryByText('Ketua dashboard')).not.toBeInTheDocument()
    expect(screen.getByText('Cabor home')).toBeInTheDocument()
  })

  it('sends an unauthenticated user to login', () => {
    renderGuarded()

    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows the session loader while auth is loading', () => {
    authState.current = { user: null, loading: true }
    renderGuarded()

    expect(screen.getByRole('status', { name: 'Memeriksa sesi' })).toBeInTheDocument()
  })
})
