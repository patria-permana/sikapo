import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { BendaharaSidebar } from './bendahara/BendaharaSidebar'
import { SekretarisSidebar } from './sekretaris/SekretarisSidebar'
import { CaborSidebar } from './cabor/CaborSidebar'
import { Icon } from './Icon'
import { useAuth } from '../context/AuthContext'
import { workspaceForRole } from '../lib/roles'
import { initials } from '../lib/format'

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const workspace = workspaceForRole(user?.peran)
  const isBendahara = workspace === 'bendahara'
  const isSekretaris = workspace === 'sekretaris'
  const isCabor = workspace === 'cabor'
  
  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [drawerOpen])

  return (
    <div className={`app-shell${isBendahara ? ' app-shell--bendahara' : ''}${isSekretaris ? ' app-shell--sekretaris' : ''}${isCabor ? ' app-shell--cabor' : ''}`}>
      {isBendahara ? (
        <BendaharaSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      ) : isSekretaris ? (
        <SekretarisSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      ) : isCabor ? (
        <CaborSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      ) : (
        <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      )}
      
      <div className="app-main">
        <header className="mobile-bar">
          <button
            type="button"
            className="mobile-bar__menu"
            aria-label="Buka menu navigasi"
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu" size={20} />
          </button>
          <div className="mobile-bar__brand">
            <span className="mobile-bar__logo">S</span>
            <span>SIKAPO</span>
          </div>
          <span className="mobile-bar__user" aria-label={user?.nama ?? 'Pengurus'}>
            {initials(user?.nama ?? 'Pengurus')}
          </span>
        </header>
        
        <main className="app-content">
          <div className="page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}