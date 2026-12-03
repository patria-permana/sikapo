import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { AppShell } from './components/AppShell'
import { PublicOnly, RequireAuth, RequireRole } from './components/Guards'
import { Button } from './components/Button'
import { FullScreenLoader } from './components/States'
import { homePathForRole } from './lib/roles'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { KeuanganPage } from './pages/KeuanganPage'
import { DokumenPage } from './pages/DokumenPage'
import { BendaharaOverviewPage } from './pages/bendahara/BendaharaOverviewPage'
import { BendaharaVerifikasiPage } from './pages/bendahara/BendaharaVerifikasiPage'
import { BendaharaKasPage } from './pages/bendahara/BendaharaKasPage'
import { BendaharaArsipPage } from './pages/bendahara/BendaharaArsipPage'
import { SekretarisOverviewPage } from './pages/sekretaris/Dashboard'
import { SekretarisAnggotaPage } from './pages/sekretaris/SekretarisAnggotaPage'
import { SekretarisKegiatanPage } from './pages/sekretaris/SekretarisKegiatanPage'
import { SekretarisAbsensiPage } from './pages/sekretaris/SekretarisAbsensiPage'
import { SekretarisArsipPage } from './pages/sekretaris/SekretarisArsipPage'
import { CaborDashboardPage } from './pages/cabor/CaborDashboardPage'
import { CaborAbsensiPage } from './pages/cabor/CaborAbsensiPage'
import { CaborKasPage } from './pages/cabor/CaborKasPage'
import { CaborAnggotaPage } from './pages/cabor/CaborAnggotaPage'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <FullScreenLoader />
  }

  return <Navigate to={user ? homePathForRole(user) : '/login'} replace />
}

function NotFoundPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <div className="not-found">
      <p className="page-head__eyebrow">Halaman tidak ditemukan</p>
      <h1 className="page-head__title page-head__title--lg">404</h1>
      <p className="page-head__subtitle">
        Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <Button
        variant="primary"
        icon="arrow-left"
        onClick={() => navigate(user ? homePathForRole(user) : '/login')}
      >
        Kembali ke Beranda
      </Button>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<PublicOnly />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route element={<RequireRole allow={['ketua']} />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/keuangan" element={<KeuanganPage />} />
                  <Route path="/dokumen" element={<DokumenPage />} />
                </Route>

                <Route element={<RequireRole allow={['bendahara']} />}>
                  <Route path="/bendahara" element={<BendaharaOverviewPage />} />
                  <Route path="/bendahara/verifikasi" element={<BendaharaVerifikasiPage />} />
                  <Route path="/bendahara/kas" element={<BendaharaKasPage />} />
                  <Route path="/bendahara/arsip" element={<BendaharaArsipPage />} />
                </Route>

                <Route element={<RequireRole allow={['sekretaris']} />}>
                  <Route path="/sekretaris" element={<SekretarisOverviewPage />} />
                  <Route path="/sekretaris/anggota" element={<SekretarisAnggotaPage />} />
                  <Route path="/sekretaris/kegiatan" element={<SekretarisKegiatanPage />} />
                  <Route path="/sekretaris/absensi" element={<SekretarisAbsensiPage />} />
                  <Route path="/sekretaris/arsip" element={<SekretarisArsipPage />} />
                </Route>

                <Route element={<RequireRole allow={['cabor']} />}>
                  <Route path="/cabor" element={<CaborDashboardPage />} />
                  <Route path="/cabor/absensi" element={<CaborAbsensiPage />} />
                  <Route path="/cabor/kas" element={<CaborKasPage />} />
                  <Route path="/cabor/anggota" element={<CaborAnggotaPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="/" element={<HomeRedirect />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
