import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../Icon'
import iconOverview from '../../assets/bendahara/overview-active.svg'
import iconAnggota from '../../assets/sekretaris/anggota.svg'
import iconAcara from '../../assets/sekretaris/acara.svg'
import iconArsip from '../../assets/sekretaris/arsip.svg'
import iconAbsensi from '../../assets/sekretaris/absensi.svg'
import avatar from '../../assets/bendahara/avatar.svg'

interface NavItem {
  to: string
  label: string
  icon: string
  exact?: boolean
}

const navItems: NavItem[] = [
  { to: '/sekretaris', label: 'Overview', icon: iconOverview, exact: true },
  { to: '/sekretaris/anggota', label: 'Anggota & Akun', icon: iconAnggota },
  { to: '/sekretaris/kegiatan', label: 'Acara & Panitia', icon: iconAcara },
  { to: '/sekretaris/arsip', label: 'Arsip Dokumen', icon: iconArsip },
  { to: '/sekretaris/absensi', label: 'Rekap Absensi', icon: iconAbsensi },
]

interface SekretarisSidebarProps {
  open: boolean
  onClose: () => void
}

function iconStyle(icon: string): CSSProperties {
  return {
    '--bh-nav-icon': `url("${icon}")`,
  } as CSSProperties
}

export function SekretarisSidebar({ open, onClose }: SekretarisSidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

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
      <aside
        className={`bh-sidebar${open ? ' is-open' : ''}`}
        aria-label="Navigasi Sekretaris Umum"
      >
        <button
          type="button"
          className="bh-sidebar__close"
          aria-label="Tutup menu"
          onClick={onClose}
        >
          <Icon name="close" size={18} />
        </button>

        <div className="bh-sidebar__head">
          <span className="bh-sidebar__avatar">
            <img src={avatar} alt="" aria-hidden="true" />
          </span>
          <p className="bh-sidebar__brand">SIKAPO</p>
          <p className="bh-sidebar__greeting">Halo, Sekretaris!</p>
        </div>

        <nav className="bh-sidebar__nav">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={`bh-sidebar__nav-item${isActive ? ' is-active' : ''}`}
                onClick={onClose}
              >
                <span className="bh-sidebar__nav-icon" style={iconStyle(item.icon)} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="bh-sidebar__footer">
          <div className="bh-sidebar__divider" />
          <p className="bh-sidebar__label">Ruang Kerja</p>
          <p className="bh-sidebar__workspace">Sekretaris Umum</p>
          <button
            type="button"
            className="bh-sidebar__logout"
            onClick={handleLogout}
            aria-label="Keluar dari akun"
            title={`Keluar — ${user?.nama ?? 'Sekretaris Umum'}`}
          >
            <Icon name="logout" size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}