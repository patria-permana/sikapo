import type {
  AnggaranResponse,
  AnggotaResponse,
  AuthResponse,
  AuthUser,
  BendaharaKasResponse,
  BendaharaOverviewData,
  CaborResponse,
  DashboardData,
  DokumenItem,
  DokumenResponse,
  KasResponse,
  KegiatanResponse,
  LaporanResponse,
  PeriodResponse,
  CaborAbsensiData,
  CaborAnggotaData,
  CaborCandidatesData,
  CaborKasData,
  CaborOverviewData,
  SekretarisAbsensiResponse,
  SekretarisArsipResponse,
  SekretarisKegiatanResponse,
  SekretarisOverviewData,
  VerifikasiResponse,
} from '../types'

const API_BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost/sikapo-api').replace(/\/+$/, '')

const TOKEN_KEY = 'sikapo.token'
const USER_KEY = 'sikapo.user'

export class ApiError extends Error {
  status: number
  code: string

  constructor(message: string, status = 0, code = 'unknown') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* storage unavailable */
  }
}

export function saveUser(user: AuthUser): void {
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    /* storage unavailable */
  }
}

export function loadUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AuthUser>
    if (!parsed || typeof parsed.nama !== 'string' || typeof parsed.peran !== 'string') {
      return null
    }
    return parsed as AuthUser
  } catch {
    return null
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
  } catch {
    /* storage unavailable */
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  formData?: FormData
  auth?: boolean
}

export function apiFileUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = getToken()
  const withAuth = options.auth !== false

  if (withAuth && token) {
    headers.Authorization = `Bearer ${token}`
  }
  if (options.formData === undefined && options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.formData ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
    })
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server SIKAPO. Pastikan Apache dan MySQL XAMPP berjalan.',
      0,
      'network_error',
    )
  }

  const raw = await response.text()
  let payload: unknown = null
  if (raw) {
    try {
      payload = JSON.parse(raw)
    } catch {
      payload = null
    }
  }

  const parsed = payload as
    | { data?: unknown; error?: { code?: string; message?: string } }
    | null

  if (!response.ok) {
    if (response.status === 401 && withAuth) {
      clearSession()
      window.dispatchEvent(new Event('sikapo:unauthorized'))
    }
    throw new ApiError(
      parsed?.error?.message ?? `Permintaan gagal (${response.status}).`,
      response.status,
      parsed?.error?.code ?? 'request_failed',
    )
  }

  return (parsed?.data ?? null) as T
}

function periodQuery(mulai?: string, selesai?: string): string {
  const params = new URLSearchParams()
  if (mulai) params.set('mulai', mulai)
  if (selesai) params.set('selesai', selesai)
  const query = params.toString()
  return query ? `?${query}` : ''
}

export const api = {
  login(email: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login.php', {
      method: 'POST',
      auth: false,
      body: { email, password },
    })
  },

  register(payload: {
    nama: string
    email: string
    password: string
    password_confirmation: string
  }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register.php', {
      method: 'POST',
      auth: false,
      body: payload,
    })
  },

  logout(): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>('/auth/logout.php', { method: 'POST' })
  },

  me(): Promise<AuthUser> {
    return request<AuthUser>('/auth/me.php')
  },

  periode(): Promise<PeriodResponse> {
    return request<PeriodResponse>('/periode.php')
  },

  dashboard(mulai?: string, selesai?: string): Promise<DashboardData> {
    return request<DashboardData>(`/dashboard.php${periodQuery(mulai, selesai)}`)
  },

  anggaran(): Promise<AnggaranResponse> {
    return request<AnggaranResponse>('/anggaran.php')
  },

  decideAnggaran(ids: number[], aksi: 'setujui' | 'tolak', catatan: string): Promise<{
    updated: number
    ids: number[]
    status: string
  }> {
    return request('/anggaran.php', {
      method: 'POST',
      body: { ids, aksi, catatan },
    })
  },

  kas(): Promise<KasResponse> {
    return request<KasResponse>('/kas.php')
  },

  kegiatan(tahun = 2026): Promise<KegiatanResponse> {
    return request<KegiatanResponse>(`/kegiatan.php?tahun=${encodeURIComponent(String(tahun))}`)
  },

  dokumen(periode?: string): Promise<DokumenResponse> {
    const query = periode ? `?periode=${encodeURIComponent(periode)}` : ''
    return request<DokumenResponse>(`/dokumen.php${query}`)
  },

  saveCatatan(idArsip: number, catatan: string): Promise<{
    id_catatan: number
    id_arsip: number
    catatan: string
    penulis: string
    created_at: string
  }> {
    return request('/dokumen.php', {
      method: 'POST',
      body: { id_arsip: idArsip, catatan },
    })
  },

  cabor(periode?: string): Promise<CaborResponse> {
    const query = periode ? `?periode=${encodeURIComponent(periode)}` : ''
    return request<CaborResponse>(`/cabor.php${query}`)
  },

  bendaharaOverview(): Promise<BendaharaOverviewData> {
    return request<BendaharaOverviewData>('/bendahara.php')
  },

  verifikasi(): Promise<VerifikasiResponse> {
    return request<VerifikasiResponse>('/verifikasi.php')
  },

  verifikasiRab(
    id: number,
    aksi: 'verifikasi' | 'tolak',
    catatan: string,
  ): Promise<{ id: number; status: string; status_ui: string; catatan: string }> {
    return request('/verifikasi.php', {
      method: 'POST',
      body: { id, aksi, catatan },
    })
  },

  bendaharaKas(mulai?: string, selesai?: string): Promise<BendaharaKasResponse> {
    return request<BendaharaKasResponse>(`/kas.php${periodQuery(mulai, selesai)}`)
  },

  createKas(
    payload: {
      jenis: 'masuk' | 'keluar'
      tanggal: string
      keterangan: string
      nominal: number
      id_pengajuan?: number | null
      catatan?: string
    },
    file?: File | null,
  ): Promise<{ id: number; kode: string }> {
    const form = new FormData()
    form.append('action', 'create')
    form.append('jenis', payload.jenis)
    form.append('tanggal', payload.tanggal)
    form.append('keterangan', payload.keterangan)
    form.append('nominal', String(payload.nominal))
    if (payload.id_pengajuan) form.append('id_pengajuan', String(payload.id_pengajuan))
    if (payload.catatan) form.append('catatan', payload.catatan)
    if (file) form.append('bukti', file)

    return request('/kas.php', { method: 'POST', formData: form })
  },

  createSetoran(
    payload: {
      id_divisi: number
      tanggal: string
      keterangan: string
      nominal: number
      periode: string
      catatan?: string
    },
    file?: File | null,
  ): Promise<{ id: number; kode: string; setoran: boolean }> {
    const form = new FormData()
    form.append('action', 'setoran')
    form.append('jenis', 'masuk')
    form.append('id_divisi', String(payload.id_divisi))
    form.append('periode', payload.periode)
    form.append('tanggal', payload.tanggal)
    form.append('keterangan', payload.keterangan)
    form.append('nominal', String(payload.nominal))
    if (payload.catatan) form.append('catatan', payload.catatan)
    if (file) form.append('bukti', file)

    return request('/kas.php', { method: 'POST', formData: form })
  },

  updateKasCatatan(id: number, catatan: string): Promise<{ id: number; catatan: string }> {
    return request('/kas.php', {
      method: 'POST',
      body: { action: 'note', id, catatan },
    })
  },

  dokumenKeuangan(): Promise<DokumenResponse> {
    return request<DokumenResponse>('/dokumen.php?scope=keuangan')
  },

  uploadDokumen(payload: {
    judul: string
    kategori: 'LPJ' | 'Laporan Keuangan'
    status: 'final' | 'draft'
    file: File
    periode?: string
    halaman?: number
  }): Promise<DokumenItem> {
    const form = new FormData()
    form.append('action', 'upload')
    form.append('judul', payload.judul)
    form.append('kategori', payload.kategori)
    form.append('status', payload.status)
    form.append('periode', payload.periode ?? '2026')
    form.append('halaman', String(payload.halaman ?? 1))
    form.append('berkas', payload.file)

    return request('/dokumen.php', { method: 'POST', formData: form })
  },

  updateDokumenStatus(id: number, status: 'final' | 'draft'): Promise<{ id: number; status: string }> {
    return request('/dokumen.php', {
      method: 'POST',
      body: { action: 'status', id, status },
    })
  },

  sekretarisOverview(): Promise<SekretarisOverviewData> {
    return request<SekretarisOverviewData>('/sekretaris.php?resource=overview')
  },

  sekretarisAnggota(search?: string): Promise<AnggotaResponse> {
    const query = search ? `&q=${encodeURIComponent(search)}` : ''
    return request<AnggotaResponse>(`/sekretaris.php?resource=anggota${query}`)
  },

  sekretarisKegiatan(): Promise<SekretarisKegiatanResponse> {
    return request<SekretarisKegiatanResponse>('/sekretaris.php?resource=kegiatan')
  },

  sekretarisAbsensi(bulan?: string): Promise<SekretarisAbsensiResponse> {
    const query = bulan ? `&bulan=${encodeURIComponent(bulan)}` : ''
    return request<SekretarisAbsensiResponse>(`/sekretaris.php?resource=absensi${query}`)
  },

  sekretarisArsip(params?: { jenis?: string; status?: string; periode?: string; q?: string }): Promise<SekretarisArsipResponse> {
    const sp = new URLSearchParams()
    sp.set('resource', 'arsip')
    if (params?.jenis) sp.set('jenis', params.jenis)
    if (params?.status) sp.set('status', params.status)
    if (params?.periode) sp.set('periode', params.periode)
    if (params?.q) sp.set('q', params.q)
    return request<SekretarisArsipResponse>(`/sekretaris.php?${sp.toString()}`)
  },

  saveAnggota(payload: any): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: payload.id ? 'update_anggota' : 'create_anggota' },
    })
  },

  createKegiatan(payload: any): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'create_kegiatan' },
    })
  },

  updateKegiatan(payload: any): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'update_kegiatan' },
    })
  },

  addPanitia(payload: { id_kegiatan: number; id_anggota: number; jabatan: string }): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'add_panitia' },
    })
  },

  deletePanitia(idPanitia: number): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { id_panitia: idPanitia, action: 'delete_panitia' },
    })
  },

  createSesi(payload: any): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'create_sesi' },
    })
  },

  saveAbsensi(payload: any): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'save_absensi' },
    })
  },

  updateArsipStatus(id: number, status: 'final' | 'draft'): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { action: 'update_arsip_status', id, status },
    })
  },

  saveAccount(payload: {
    id_pengguna?: number
    id_anggota?: number
    username: string
    peran: string
    status_aktif?: boolean
    reset_password?: boolean
    password?: string
  }): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: 'save_account' },
    })
  },

  saveJabatan(nama: string): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { action: 'save_jabatan', nama },
    })
  },

  saveDivisi(payload: { id?: number; nama: string; jenis: string }): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: payload.id ? 'update_divisi' : 'create_divisi' },
    })
  },

  deleteDivisi(id: number): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { action: 'delete_divisi', id },
    })
  },

  saveKategori(payload: { id?: number; nama: string; jenis: string; urutan?: number }): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { ...payload, action: payload.id ? 'update_kategori' : 'create_kategori' },
    })
  },

  deleteKategori(id: number): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { action: 'delete_kategori', id },
    })
  },

  uploadArsip(formData: FormData): Promise<any> {
    return request('/sekretaris.php', { method: 'POST', formData })
  },

  deleteArsip(id: number): Promise<any> {
    return request('/sekretaris.php', {
      method: 'POST',
      body: { action: 'delete_arsip', id },
    })
  },

  laporanBendahara(
    jenis: 'kas' | 'realisasi' | 'cabor',
    mulai: string,
    selesai: string,
  ): Promise<LaporanResponse> {
    const params = new URLSearchParams({ view: 'laporan', jenis, mulai, selesai })
    return request<LaporanResponse>(`/bendahara.php?${params.toString()}`)
  },

  caborOverview(): Promise<CaborOverviewData> {
    return request<CaborOverviewData>('/cabor_app.php?resource=overview')
  },

  caborAbsensi(bulan?: string, idSesi?: number): Promise<CaborAbsensiData> {
    const params = new URLSearchParams({ resource: 'absensi' })
    if (bulan) params.set('bulan', bulan)
    if (idSesi) params.set('id_sesi', String(idSesi))
    return request<CaborAbsensiData>(`/cabor_app.php?${params.toString()}`)
  },

  caborAnggota(params?: {
    bulan?: string
    q?: string
    iuran?: 'semua' | 'lunas' | 'belum'
  }): Promise<CaborAnggotaData> {
    const sp = new URLSearchParams({ resource: 'anggota' })
    if (params?.bulan) sp.set('bulan', params.bulan)
    if (params?.q) sp.set('q', params.q)
    if (params?.iuran && params.iuran !== 'semua') sp.set('iuran', params.iuran)
    return request<CaborAnggotaData>(`/cabor_app.php?${sp.toString()}`)
  },

  caborAnggotaCandidates(q?: string): Promise<CaborCandidatesData> {
    const sp = new URLSearchParams({ resource: 'anggota_candidates' })
    if (q) sp.set('q', q)
    return request<CaborCandidatesData>(`/cabor_app.php?${sp.toString()}`)
  },

  caborKas(periode?: string): Promise<CaborKasData> {
    const sp = new URLSearchParams({ resource: 'kas' })
    if (periode) sp.set('periode', periode)
    return request<CaborKasData>(`/cabor_app.php?${sp.toString()}`)
  },

  caborCreateSesi(payload: {
    tgl_latihan: string
    lokasi: string
    agenda?: string
    pertemuan?: number
  }): Promise<{ id_sesi: number; pertemuan: number }> {
    return request('/cabor_app.php', {
      method: 'POST',
      body: { ...payload, action: 'create_sesi' },
    })
  },

  caborSaveAbsensi(
    idSesi: number,
    rows: Array<{ id_anggota: number; status: string; keterangan?: string }>,
  ): Promise<{ id_sesi: number; jumlah: number }> {
    return request('/cabor_app.php', {
      method: 'POST',
      body: { action: 'save_absensi', id_sesi: idSesi, rows },
    })
  },

  caborAddAnggota(payload: {
    id_anggota: number
    tanggal_bergabung: string
    catatan?: string
  }): Promise<{ id_anggota: number; nama: string }> {
    return request('/cabor_app.php', {
      method: 'POST',
      body: { ...payload, action: 'add_anggota' },
    })
  },

  caborCreateAnggota(payload: {
    nama: string
    nim: string
    program_studi?: string
    no_hp?: string
    jabatan?: string
    tanggal_bergabung?: string
  }): Promise<{ id: number; nama: string }> {
    return request('/cabor_app.php', {
      method: 'POST',
      body: { ...payload, action: 'create_anggota' },
    })
  },

  caborSaveIuran(payload: {
    id_anggota: number
    periode: string
    dibayar: boolean
  }): Promise<{ id_anggota: number; periode: string; dibayar: boolean }> {
    return request('/cabor_app.php', {
      method: 'POST',
      body: { ...payload, action: 'save_iuran' },
    })
  },
}
