import { describe, expect, it } from 'vitest'
import {
  HOME_BY_WORKSPACE,
  homePathForRole,
  isWorkspace,
  workspaceForRole,
  workspaceLabel,
} from './roles'
import type { AuthUser } from '../types'

function user(overrides: Partial<AuthUser>): AuthUser {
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

describe('workspaceForRole', () => {
  it('maps ketua and wakil_ketua to the ketua workspace', () => {
    expect(workspaceForRole('ketua')).toBe('ketua')
    expect(workspaceForRole('wakil_ketua')).toBe('ketua')
  })

  it('maps bendahara and sekretaris to their own workspaces', () => {
    expect(workspaceForRole('bendahara')).toBe('bendahara')
    expect(workspaceForRole('sekretaris')).toBe('sekretaris')
  })

  it('maps koordinator_cabor and legacy pengurus_divisi to cabor', () => {
    expect(workspaceForRole('koordinator_cabor')).toBe('cabor')
    expect(workspaceForRole('pengurus_divisi')).toBe('cabor')
  })
})

describe('homePathForRole', () => {
  it('sends ketua and wakil to the dashboard', () => {
    expect(homePathForRole(user({ peran: 'ketua' }))).toBe('/dashboard')
    expect(homePathForRole(user({ peran: 'wakil_ketua' }))).toBe('/dashboard')
  })

  it('sends bendahara, sekretaris, and cabor roles to their workspaces', () => {
    expect(homePathForRole(user({ peran: 'bendahara' }))).toBe('/bendahara')
    expect(homePathForRole(user({ peran: 'sekretaris' }))).toBe('/sekretaris')
    expect(homePathForRole(user({ peran: 'koordinator_cabor' }))).toBe('/cabor')
    expect(homePathForRole(user({ peran: 'pengurus_divisi' }))).toBe('/cabor')
  })

  it('returns the login path without a user', () => {
    expect(homePathForRole(null)).toBe('/login')
  })

  it('has a home for every workspace', () => {
    for (const workspace of Object.keys(HOME_BY_WORKSPACE)) {
      expect(HOME_BY_WORKSPACE[workspace as keyof typeof HOME_BY_WORKSPACE]).toMatch(/^\//)
    }
  })
})

describe('workspaceLabel', () => {
  it('uses role labels for ketua, bendahara, and sekretaris', () => {
    expect(workspaceLabel(user({ peran: 'ketua' }))).toBe('Ketum & Waketum')
    expect(workspaceLabel(user({ peran: 'bendahara' }))).toBe('Bendahara Umum')
    expect(workspaceLabel(user({ peran: 'sekretaris' }))).toBe('Sekretaris Umum')
  })

  it('shows the cabor name for cabor coordinators', () => {
    expect(
      workspaceLabel(
        user({ peran: 'koordinator_cabor', nama_divisi: 'Futsal', jenis_divisi: 'cabor' }),
      ),
    ).toBe('Cabor Futsal')
  })

  it('falls back to a generic label for legacy pengurus_divisi accounts', () => {
    expect(
      workspaceLabel(
        user({ peran: 'pengurus_divisi', nama_divisi: 'Infokom', jenis_divisi: 'pengurus' }),
      ),
    ).toBe('Koordinator Cabor')
  })
})

describe('isWorkspace', () => {
  it('matches only the requested workspace', () => {
    expect(isWorkspace(user({ peran: 'ketua' }), 'ketua')).toBe(true)
    expect(isWorkspace(user({ peran: 'ketua' }), 'cabor')).toBe(false)
    expect(isWorkspace(null, 'cabor')).toBe(false)
  })
})
