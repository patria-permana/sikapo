import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from './Icon'
import { workspaceForRole, workspaceLabel, type Workspace } from '../lib/roles'
import profileAvatar from '../assets/profile-avatar.svg'
import iconOverview from '../assets/icon-overview.svg'
import iconOverviewLight from '../assets/icon-overview-light.svg'
import iconCash from '../assets/icon-cash.svg'
import iconCashActive from '../assets/icon-cash-active.svg'
import iconDocument from '../assets/icon-document.svg'
import iconDocumentActive from '../assets/icon-document-active.svg'

interface NavItem {
  to: string
  label: string
  icon: string
  activeIcon: string
  exact?: boolean
}

const navItemsByWorkspace: Record<Workspace, NavItem[]> = {
  ketua: [
    {
      to: '/dashboard',
      label: 'Overview',
      icon: iconOverviewLight,
      activeIcon: iconOverview,
      exact: true,
    },
    {
      to: '/keuangan',
      label: 'Keuangan',
      icon: iconCash,
      activeIcon: iconCashActive,
    },
    {
      to: '/dokumen',
      label: 'Dokumen',
      icon: iconDocument,
      activeIcon: iconDocumentActive,
    },
  ],
  bendahara: [
    {
      to: '/bendahara',
      label: 'Overview',
      icon: iconOverviewLight,
      activeIcon: iconOverview,
      exact: true,
    },
    {
      to: '/bendahara/verifikasi',
      label: 'Verifikasi RAB',
      icon: iconDocument,
      activeIcon: iconDocumentActive,
    },
    {
      to: '/bendahara/kas',
      label: 'Buku Kas',
      icon: iconCash,
      activeIcon: iconCashActive,
    },
    {
      to: '/bendahara/arsip',
      label: 'Arsip & Laporan',
      icon: iconDocument,
      activeIcon: iconDocumentActive,
    },
  ],
  sekretaris: [
    {
      to: '/sekretaris',
      label: 'Overview',
      icon: iconOverviewLight,
      activeIcon: iconOverview,
      exact: true,
    },
  ],
  cabor: [
    {
      to: '/cabor',
      label: 'Dashboard Cabor',
      icon: iconOverviewLight,
      activeIcon: iconOverview,
      exact: true,
    },
  ],
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const workspace = workspaceForRole(user?.peran)
  const navItems = navItemsByWorkspace[workspace]

  const handleLogout = async () => {
    onClose()
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-scrim${open ? ' is-open' : ''}`}
        aria-label="Tutup menu navigasi"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Navigasi SIKAPO">
        <button type="button" className="sidebar__close" aria-label="Tutup menu" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>

        <div className="sidebar__avatar">
          <img src={profileAvatar} alt="Avatar pengurus UKM" />
        </div>

        <nav className="sidebar__nav">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={`sidebar__nav-item${isActive ? ' is-active' : ''}`}
                onClick={onClose}
              >
                <span className="sidebar__nav-icon">
                  <img src={isActive ? item.activeIcon : item.icon} alt="" aria-hidden="true" />
                </span>
                <span className="sidebar__nav-label">{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__divider" />
          <p className="sidebar__label">Ruang Kerja</p>
          <p className="sidebar__workspace">{workspaceLabel(user)}</p>

          <div className="sidebar__account">
            <div className="sidebar__account-info">
              <span>{user?.nama ?? 'Pengurus UKM'}</span>
              <small>{user?.peran_label ?? user?.nama_divisi}</small>
            </div>
            <button
              type="button"
              className="sidebar__logout"
              onClick={handleLogout}
              aria-label="Keluar dari akun"
              title="Keluar"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
