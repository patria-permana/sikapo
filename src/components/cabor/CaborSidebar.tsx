import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../Icon'
import avatar from '../../assets/bendahara/avatar.svg'

interface NavItem {
  to: string
  label: string
  exact?: boolean
}

const navItems: NavItem[] = [
  { to: '/cabor', label: 'Overview', exact: true },
  { to: '/cabor/absensi', label: 'Absensi Latihan' },
  { to: '/cabor/kas', label: 'Kas Cabor' },
  { to: '/cabor/anggota', label: 'Anggota Cabor' },
]

interface CaborSidebarProps {
  open: boolean
  onClose: () => void
}

export function CaborSidebar({ open, onClose }: CaborSidebarProps) {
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
      <aside className={`bh-sidebar cb-sidebar${open ? ' is-open' : ''}`} aria-label="Navigasi Cabor">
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
          <p className="cb-sidebar__meta">Cabor {user?.nama_divisi ?? 'Futsal'}</p>
          <p className="cb-sidebar__id">
            {user?.peran_label ?? 'Koordinator Cabor'} &middot; ID KOOR-FTS-01
          </p>
        </div>

        <nav className="bh-sidebar__nav cb-sidebar__nav">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={`bh-sidebar__nav-item cb-sidebar__nav-item${isActive ? ' is-active' : ''}`}
                onClick={onClose}
              >
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="bh-sidebar__footer">
          <div className="bh-sidebar__divider" />
          <p className="bh-sidebar__label">Ruang Kerja</p>
          <p className="bh-sidebar__workspace">Koor. Cabor {user?.nama_divisi ?? 'Futsal'}</p>
          <button
            type="button"
            className="bh-sidebar__logout"
            onClick={handleLogout}
            aria-label="Keluar dari akun"
            title={`Keluar — ${user?.nama ?? 'Koordinator Cabor'}`}
          >
            <Icon name="logout" size={16} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}
