import type { AuthUser } from '../types'

export type Workspace = 'ketua' | 'bendahara' | 'sekretaris' | 'cabor'

export function workspaceForRole(peran: string | null | undefined): Workspace {
  switch (peran) {
    case 'ketua':
    case 'wakil_ketua':
      return 'ketua'
    case 'bendahara':
      return 'bendahara'
    case 'sekretaris':
      return 'sekretaris'
    case 'koordinator_cabor':
    case 'pengurus_divisi':
      return 'cabor'
    default:
      return 'cabor'
  }
}

export const HOME_BY_WORKSPACE: Record<Workspace, string> = {
  ketua: '/dashboard',
  bendahara: '/bendahara',
  sekretaris: '/sekretaris',
  cabor: '/cabor',
}

export function homePathForRole(
  user: Pick<AuthUser, 'peran'> | null | undefined,
): string {
  if (!user) return '/login'
  return HOME_BY_WORKSPACE[workspaceForRole(user.peran)]
}

export function workspaceLabel(
  user: Pick<AuthUser, 'peran' | 'nama_divisi' | 'jenis_divisi'> | null | undefined,
): string {
  if (!user) return 'Ruang Kerja'

  switch (workspaceForRole(user.peran)) {
    case 'ketua':
      return 'Ketum & Waketum'
    case 'bendahara':
      return 'Bendahara Umum'
    case 'sekretaris':
      return 'Sekretaris Umum'
    case 'cabor':
      return user.jenis_divisi === 'cabor' && user.nama_divisi
        ? `Cabor ${user.nama_divisi}`
        : 'Koordinator Cabor'
  }
}

export function isWorkspace(
  user: Pick<AuthUser, 'peran'> | null | undefined,
  workspace: Workspace,
): boolean {
  return Boolean(user) && workspaceForRole(user?.peran) === workspace
}
