export type Peran =
  | 'ketua'
  | 'wakil_ketua'
  | 'bendahara'
  | 'sekretaris'
  | 'koordinator_cabor'
  | 'pengurus_divisi'

export interface AuthUser {
  id_pengguna: number
  id_anggota: number
  username: string
  nama: string
  email: string
  peran: Peran | string
  peran_label: string
  id_divisi: number
  nama_divisi: string
  jenis_divisi: string
}

export interface AuthResponse {
  token: string
  expires_at: string
  user: AuthUser
}

export interface PeriodOption {
  id: string
  label: string
  mulai: string
  selesai: string
  keterangan: string
}

export interface PeriodResponse {
  active: PeriodOption
  options: PeriodOption[]
  iuran_cabor_bulanan: number
  cabor_periods: string[]
  organisasi: string
}

export interface DashboardEvent {
  id: number
  kode: string
  nama: string
  tanggal_mulai: string
  tanggal_selesai: string
  status_key: string
  status: string
  arsip: number
  target_arsip: number
}

export interface DocMeta {
  status: 'final' | 'draft'
  kode: string
  judul: string
}

export interface EventStatus {
  id: number
  kode: string
  nama: string
  tanggal_mulai: string
  tanggal_selesai: string
  status_key: string
  status: string
  dokumen: {
    proposal: DocMeta | null
    notulen: DocMeta | null
    lpj: DocMeta | null
  }
}

export interface ChartPoint {
  bulan: string
  pemasukan: number
  pengeluaran: number
}

export interface DashboardData {
  kas: {
    saldo: number
    saldo_awal: number
    pemasukan: number
    pengeluaran: number
  }
  arus_kas: number
  menunggu: { jumlah: number; nominal: number }
  menunggu_bendahara: { jumlah: number; nominal: number }
  disetujui: { nominal: number; kegiatan: number }
  acara_berjalan: number
  tabel_acara: DashboardEvent[]
  status_acara: EventStatus[]
  chart: ChartPoint[]
  periode: { mulai: string; selesai: string; label: string }
}

export interface AnggaranItem {
  id: number
  kode: string
  id_kegiatan: number
  kegiatan: string
  divisi: string
  jenis_divisi: string
  pos: string
  nominal: number
  tanggal: string
  kegiatan_detail: {
    tanggal_mulai: string
    tanggal_selesai: string
    lokasi: string
  }
  status_key: 'menunggu' | 'disetujui' | 'ditolak'
  status_raw: string
  siap_diputuskan: boolean
  status: string
  verifikasi: {
    oleh: string | null
    peran: string | null
    tanggal: string | null
    catatan: string | null
  }
  keputusan: {
    tanggal: string | null
    catatan: string | null
  }
}

export interface AnggaranCounts {
  semua: number
  menunggu: number
  disetujui: number
  ditolak: number
}

export interface AnggaranResponse {
  items: AnggaranItem[]
  counts: AnggaranCounts
  totals: AnggaranCounts
  kegiatan: { id: number; nama: string; divisi: string }[]
}

export interface KasItem {
  id: number
  kode: string
  tanggal: string
  kategori: string
  jenis: 'masuk' | 'keluar'
  divisi: string
  keterangan: string
  catatan: string | null
  nominal: number
  pencatat: string | null
  pos_anggaran: { kode: string; nama: string; id: number } | null
  bukti: {
    kode: string
    judul: string
    path: string
    halaman: number
    ukuran_bytes: number
    tanggal: string
    file_available: boolean
  } | null
}

export interface KasResponse {
  items: KasItem[]
  totals: { masuk: number; keluar: number; net: number }
  counts: { semua: number; masuk: number; keluar: number }
}

export interface KegiatanDoc {
  id: number
  kode: string
  status: 'final' | 'draft'
  judul: string
  path: string
  halaman: number
  ukuran_bytes: number
  tgl_unggah: string
  pengunggah: string | null
  pengunggah_peran: string | null
}

export type DokumenJenis = 'proposal' | 'notulen' | 'lpj'

export interface KegiatanItem {
  id: number
  kode: string
  nama: string
  lokasi: string
  penanggung_jawab: string
  divisi: string
  jenis_divisi: string
  tanggal_mulai: string
  tanggal_selesai: string
  status_key: string
  status: string
  state: 'lengkap' | 'tindak_lanjut' | 'berjalan'
  dokumen: {
    proposal: KegiatanDoc | null
    notulen: KegiatanDoc | null
    lpj: KegiatanDoc | null
  }
  arsip: number
  final: number
  target_arsip: number
}

export interface KegiatanResponse {
  tahun: number
  items: KegiatanItem[]
  counts: {
    semua: number
    lengkap: number
    tindak_lanjut: number
    berjalan: number
  }
  tahun_options: number[]
}

export interface DokumenItem {
  id: number
  kode: string
  jenis: string
  jenis_label: string
  status: 'final' | 'draft'
  judul: string
  periode: string
  path: string
  tgl_unggah: string
  halaman: number
  ukuran_bytes: number
  pengunggah: string | null
  pengunggah_peran: string | null
  kegiatan: string | null
  kode_kegiatan: string | null
  konteks: string
  kode_transaksi: string | null
  file_available: boolean
}

export interface DokumenResponse {
  items: DokumenItem[]
  counts: {
    semua: number
    final: number
    draft: number
    final_pct: number
  }
  jenis_counts: Record<string, number>
  periode_options: string[]
}

export interface CaborRow {
  id: number
  nama: string
  anggota: number
  penyetor: number
  iuran: number
  target: number
  terkumpul: number
  tunggakan: number
  persen: number
  status: 'lunas' | 'sebagian' | 'belum'
}

export interface CaborPayment {
  nama: string
  divisi: string
  periode: string
  jumlah: number
  tgl_bayar: string
}

export interface CaborResponse {
  periode: string
  periods: string[]
  iuran: number
  summary: {
    target: number
    terkumpul: number
    tunggakan: number
    anggota: number
    penyetor: number
    persen: number
  }
  cabor: CaborRow[]
  recent: CaborPayment[]
}

export type BendaharaRabDbStatus =
  | 'menunggu_verifikasi'
  | 'terverifikasi'
  | 'disetujui'
  | 'dicairkan'
  | 'ditolak'

export type BendaharaRabUiStatus = 'perlu' | 'menunggu' | 'disetujui' | 'ditolak'

export interface BendaharaRabApi {
  id: number
  kode: string
  id_kegiatan: number
  kegiatan: string
  tanggal: string
  divisi: string
  jenis_divisi: string
  pos: string
  nominal: number
  status: BendaharaRabDbStatus
  status_ui: BendaharaRabUiStatus
  sisa: 'Mencukupi' | 'Tidak mencukupi'
  catatan: string | null
  verifikator: string | null
  tanggal_verifikasi: string | null
  tanggal_keputusan: string | null
}

export interface BendaharaPosOption {
  id: number
  kode: string
  nama: string
  kegiatan: string
  divisi: string
}

export interface BendaharaCaborRow {
  id: number
  nama: string
  koordinator: string
  target: number
  terkumpul: number
  kurang: number
  status: 'lunas' | 'kurang'
}

export interface BendaharaCaborRecap {
  periode: string
  rows: BendaharaCaborRow[]
  total_terkumpul: number
  total_target: number
  total_tunggakan: number
  jumlah_kurang: number
}

export interface BendaharaOverviewData {
  saldo: number
  saldo_awal: number
  pemasukan: number
  pengeluaran: number
  periode: {
    mulai: string
    selesai: string
    bulan: string
    label: string
  }
  perlu_verifikasi: number
  queue: BendaharaRabApi[]
  chart: {
    bulan: string
    label: string
    pemasukan: number
    pengeluaran: number
  }[]
  chart_totals: {
    pemasukan: number
    pengeluaran: number
  }
  cabor: BendaharaCaborRecap
  tunggakan: {
    jumlah: number
    total: number
  }
  pos_options: BendaharaPosOption[]
}

export interface VerifikasiResponse {
  items: BendaharaRabApi[]
  counts: {
    perlu: number
    menunggu: number
    disetujui: number
    ditolak: number
  }
  saldo: number
}

export interface BendaharaKasResponse extends KasResponse {
  saldo: number
  saldo_awal: number
  next_kode: string
  pos_options: BendaharaPosOption[]
  cabor: BendaharaCaborRecap
}

export interface LaporanKasRow {
  kode: string
  tanggal: string
  keterangan: string
  jenis: 'masuk' | 'keluar'
  nominal: number
}

export interface LaporanRealisasiRow {
  kegiatan: string
  rencana: number
  realisasi: number
  sisa: number
  persen: number
}

export interface SekretarisAttendanceRow {
  id: number
  nama: string
  anggota: number
  hadir: number
  total: number
  persen: number
}

export interface SekretarisAgendaItem {
  id: number
  kode: string
  nama: string
  tanggal_mulai: string
  tanggal_selesai: string
  lokasi: string
  status_key: string
  status: string
  panitia: number
}

export interface SekretarisOverviewData {
  stats: {
    total_anggota: number
    total_anggota_all: number
    anggota_nonaktif: number
    total_kegiatan: number
    kegiatan_selesai: number
    total_sesi: number
    total_absensi: number
    total_arsip: number
    arsip_final: number
    arsip_draft: number
    total_kategori: number
    avg_absensi: number
    draft_lpj_selesai: number
    bulan: string
    bulan_label: string
  }
  drafts: SekretarisArsipItem[]
  attendance_by_cabor: SekretarisAttendanceRow[]
  agenda: SekretarisAgendaItem[]
  recent_activities: Array<{
    type: 'anggota' | 'kegiatan' | 'absensi' | 'arsip'
    title: string
    detail: string
    date: string
  }>
}

export interface SekretarisKegiatanItem {
  id: number
  kode: string
  nama: string
  lokasi: string
  penanggung_jawab: string
  estimasi_dana: number
  tanggal_mulai: string
  tanggal_selesai: string
  status_key: string
  status: string
  divisi: string
  jenis_divisi: string
  id_divisi: number
  panitia: Array<{ id: number; id_anggota: number; nama: string; jabatan: string }>
  dokumen_final: number
  dokumen_target: number
  lengkap: boolean
}

export interface SekretarisKegiatanResponse {
  items: SekretarisKegiatanItem[]
  divisi: Array<{ id: number; nama: string }>
  counts: {
    semua: number
    selesai: number
    berjalan: number
    terjadwal: number
  }
}

export interface SekretarisSesi {
  id: number
  tanggal: string
  lokasi: string
  divisi: string
  hadir: number
  izin: number
  sakit: number
  alpa: number
  total: number
}

export interface SekretarisRekapAnggota {
  id_anggota: number
  nama: string
  divisi: string
  hadir: number
  izin: number
  sakit: number
  alpa: number
  total: number
  persen: number
}

export interface SekretarisCaborRekap {
  id: number
  nama: string
  koordinator: string
  anggota: number
  pertemuan: number
  hadir: number
  izin: number
  sakit: number
  alpa: number
  total: number
  persen: number
}

export interface SekretarisAbsensiResponse {
  bulan: string
  bulan_options: string[]
  sesi: SekretarisSesi[]
  rekap: SekretarisRekapAnggota[]
  cabor: SekretarisCaborRekap[]
  divisi: Array<{ id: number; nama: string }>
}

export interface SekretarisArsipItem {
  id: number
  id_kegiatan: number | null
  id_kategori: number | null
  kode: string
  jenis: string
  jenis_label: string
  kategori: string | null
  status: string
  judul: string
  periode: string
  path: string
  tgl_unggah: string
  halaman: number
  ukuran_bytes: number
  kegiatan: string | null
  kegiatan_status?: string | null
  kode_kegiatan: string | null
  konteks: string
  pengunggah: string | null
  pengunggah_peran: string | null
  file_available: boolean
}

export interface SekretarisKategori {
  id: number
  nama: string
  jenis: string
  urutan: number
  sistem: boolean
  jumlah: number
}

export interface SekretarisArsipEvent {
  id: number
  kode: string
  nama: string
  tanggal_mulai: string
  status: string
  jumlah: number
}

export interface SekretarisArsipResponse {
  items: SekretarisArsipItem[]
  counts: { semua: number; final: number; draft: number; final_pct: number }
  jenis_counts: Record<string, number>
  periode_options: string[]
  kategori: SekretarisKategori[]
  events: SekretarisArsipEvent[]
}

export interface SekretarisAnggotaAccount {
  id_pengguna: number
  username: string
  peran: string
  peran_label: string
  status_aktif: boolean
}

export interface SekretarisAnggotaItem {
  id: number
  nim: string
  nama: string
  program_studi: string
  jabatan: string
  no_hp: string
  tanggal_bergabung: string
  status_aktif: boolean
  id_divisi: number
  divisi: string
  jenis_divisi: string
  account: SekretarisAnggotaAccount | null
}

export interface SekretarisDivisiItem {
  id: number
  nama: string
  jenis: string
  jumlah: number
  aktif: number
  koordinator: string
}

export interface SekretarisAkunItem {
  id_pengguna: number
  id_anggota: number
  username: string
  email: string
  peran: string
  peran_label: string
  status_aktif: boolean
  nama: string
  jabatan: string
  divisi: string
}

export interface SekretarisPeranOption {
  value: string
  label: string
}

export interface AnggotaResponse {
  items: SekretarisAnggotaItem[]
  divisi: SekretarisDivisiItem[]
  accounts: SekretarisAkunItem[]
  jabatan: string[]
  counts: {
    semua: number
    aktif: number
    nonaktif: number
    akun: number
    divisi: number
    jabatan: number
  }
  peran_options: SekretarisPeranOption[]
}

export interface AbsensiResponse {
  items: Array<{
    id: number
    tanggal: string
    id_anggota: number
    status: string
    keterangan: string
    sesi_id: number
    sesi_tgl: string
    sesi_lokasi: string
    divisi: string
    anggota_nama: string
  }>
}

/* ------------------------------------------------------------------ Cabor */

export interface CaborDivisi {
  id: number
  nama: string
}

export interface CaborSession {
  id: number
  pertemuan: number | null
  tanggal: string
  lokasi: string
  agenda: string
  hadir: number
  izin: number
  sakit: number
  alpa: number
  total: number
  persen: number
}

export interface CaborSetoranBukti {
  kode: string | null
  judul: string
  path: string
  ukuran_bytes: number
  tanggal: string | null
  file_available: boolean
}

export interface CaborSetoran {
  id: number
  kode: string
  periode: string
  jumlah: number
  tanggal: string
  keterangan: string
  status: string
  bukti: CaborSetoranBukti | null
}

export interface CaborTrendPoint {
  periode: string
  persen: number
}

export interface CaborOverviewData {
  divisi: CaborDivisi
  bulan: string
  stats: {
    anggota_aktif: number
    kehadiran_persen: number
    total_sesi: number
    total_setoran: number
    setoran_periode: number
    setoran_periode_label: string
    status_setoran: string
    iuran: number
  }
  latest_setoran: CaborSetoran | null
  setoran_history: CaborSetoran[]
  setoran_periods: string[]
  kehadiran_trend: CaborTrendPoint[]
  recent_sessions: CaborSession[]
}

export interface CaborRosterRow {
  id_anggota: number
  nim: string
  nama: string
  program_studi: string
  status: string | null
  keterangan: string
}

export interface CaborRekapRow {
  id_anggota: number
  nim: string
  nama: string
  program_studi: string
  hadir: number
  izin: number
  sakit: number
  alpa: number
  total: number
  persen: number
}

export interface CaborAbsensiData {
  divisi: CaborDivisi
  bulan: string
  bulan_options: string[]
  sesi: CaborSession[]
  active: CaborSession | null
  roster: CaborRosterRow[]
  rekap: CaborRekapRow[]
  next_pertemuan: number
}

export interface CaborAnggotaItem {
  id: number
  nim: string
  nama: string
  program_studi: string
  no_hp: string
  jabatan: string
  tanggal_bergabung: string
  kehadiran_persen: number
  iuran_lunas: boolean
}

export interface CaborAnggotaData {
  divisi: CaborDivisi
  bulan: string
  iuran_periode: string
  iuran_nominal: number
  items: CaborAnggotaItem[]
  summary: {
    total: number
    aktif: number
    rata_kehadiran: number
  }
}

export interface CaborIuranRow {
  id_anggota: number
  nim: string
  nama: string
  program_studi: string
  dibayar: boolean
  jumlah: number
}

export interface CaborKasData {
  divisi: CaborDivisi
  periode: string
  periods: string[]
  iuran: number
  setoran: CaborSetoran[]
  setoran_periode: CaborSetoran[]
  iuran_checklist: CaborIuranRow[]
  summary: {
    total_setoran: number
    setoran_periode: number
    periode_label: string
    target: number
    terkumpul: number
    tunggakan: number
    penyetor: number
    anggota: number
    persen: number
  }
}

export interface CaborCandidate {
  id: number
  nim: string
  nama: string
  program_studi: string
  divisi: string
}

export interface CaborCandidatesData {
  items: CaborCandidate[]
}

export type LaporanResponse =
  | {
      jenis: 'kas'
      periode: { mulai: string; selesai: string; label: string; keterangan: string }
      rows: LaporanKasRow[]
      totals: { masuk: number; keluar: number }
    }
  | {
      jenis: 'realisasi'
      periode: { mulai: string; selesai: string; label: string; keterangan: string }
      rows: LaporanRealisasiRow[]
      totals: { rencana: number; realisasi: number }
    }
  | {
      jenis: 'cabor'
      periode: { mulai: string; selesai: string; label: string; keterangan: string }
      rows: BendaharaCaborRow[]
      totals: { terkumpul: number; target: number; tunggakan: number }
    }
