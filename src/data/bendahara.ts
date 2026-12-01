export type RabStatus = 'perlu' | 'menunggu' | 'disetujui' | 'ditolak' | 'terverifikasi'

export interface RabItem {
  id: number
  kode: string
  kegiatan: string
  tanggal: string
  divisi: string
  pos: string
  nominal: number
  sisa: 'Mencukupi' | 'Tidak mencukupi'
  status: RabStatus
  catatan?: string
}

export type KasJenis = 'masuk' | 'keluar'

export interface KasItem {
  id: number
  kode: string
  tanggal: string
  jenis: KasJenis
  keterangan: string
  acara: string
  pencatat: string
  nominal: number
  bukti: string
  buktiUrl?: string | null
  catatan?: string
}

export interface CaborKasItem {
  id: number
  cabor: string
  koordinator: string
  terkumpul: number
  target: number
  status: 'lunas' | 'kurang'
  kurang: number
}

export type ArsipKategori = 'LPJ' | 'Laporan Keuangan'
export type ArsipStatus = 'final' | 'draft'

export interface ArsipItem {
  id: number
  kode: string
  judul: string
  sub: string
  kategori: ArsipKategori
  status: ArsipStatus
  path: string
  halaman: number
  ukuran: string
  tanggal: string
  kegiatan?: string
  fileUrl?: string | null
}

export const overviewRabSeed: RabItem[] = [
  {
    id: 19,
    kode: 'ANG-019',
    kegiatan: 'Kejuaraan Badminton Internal',
    tanggal: '2026-12-12',
    divisi: 'Cabor Badminton',
    pos: 'Sewa Lapangan & Shuttlecock',
    nominal: 2_200_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 20,
    kode: 'ANG-020',
    kegiatan: 'Kejuaraan Badminton Internal',
    tanggal: '2026-12-12',
    divisi: 'Cabor Badminton',
    pos: 'Konsumsi Wasit & Trofi',
    nominal: 1_000_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 21,
    kode: 'ANG-021',
    kegiatan: 'Publikasi & Dokumentasi Akhir Tahun',
    tanggal: '2026-12-20',
    divisi: 'Divisi Infokom',
    pos: 'Sewa Kamera & Cetak Majalah',
    nominal: 750_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 22,
    kode: 'ANG-022',
    kegiatan: 'Pengadaan Peralatan Latihan',
    tanggal: '2026-11-01',
    divisi: 'Divisi Perlengkapan',
    pos: 'Pembelian Bola Basket & Futsal',
    nominal: 1_800_000,
    sisa: 'Mencukupi',
    status: 'terverifikasi',
  },
]

export const verifikasiRabSeed: RabItem[] = [
  {
    id: 16,
    kode: 'ANG-016',
    kegiatan: 'Kejuaraan Badminton Internal',
    tanggal: '2026-12-12',
    divisi: 'Cabor Badminton',
    pos: 'Sewa Lapangan GOR (2 Hari)',
    nominal: 1_500_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 17,
    kode: 'ANG-017',
    kegiatan: 'Kejuaraan Badminton Internal',
    tanggal: '2026-12-12',
    divisi: 'Cabor Badminton',
    pos: 'Shuttlecock & Net Standar',
    nominal: 700_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 18,
    kode: 'ANG-018',
    kegiatan: 'Publikasi Akhir Tahun',
    tanggal: '2026-12-20',
    divisi: 'Divisi Infokom',
    pos: 'Sewa Lensa & Cetak Buletin',
    nominal: 750_000,
    sisa: 'Mencukupi',
    status: 'perlu',
  },
  {
    id: 12,
    kode: 'ANG-012',
    kegiatan: 'Turnamen Futsal Antar Kampus',
    tanggal: '2026-11-20',
    divisi: 'Cabor Futsal',
    pos: 'Sewa Lapangan & Wasit',
    nominal: 2_500_000,
    sisa: 'Mencukupi',
    status: 'menunggu',
  },
  {
    id: 13,
    kode: 'ANG-013',
    kegiatan: 'Turnamen Futsal Antar Kampus',
    tanggal: '2026-11-20',
    divisi: 'Cabor Futsal',
    pos: 'Konsumsi & P3K Pertandingan',
    nominal: 1_200_000,
    sisa: 'Mencukupi',
    status: 'menunggu',
  },
  {
    id: 14,
    kode: 'ANG-014',
    kegiatan: 'Sparring Basket & Voli',
    tanggal: '2026-11-08',
    divisi: 'Cabor Basket',
    pos: 'Sewa GOR & Bola Pertandingan',
    nominal: 2_000_000,
    sisa: 'Mencukupi',
    status: 'menunggu',
  },
  {
    id: 15,
    kode: 'ANG-015',
    kegiatan: 'Diklat Anggota Baru',
    tanggal: '2026-10-25',
    divisi: 'Divisi Kaderisasi',
    pos: 'Konsumsi & Materi Diklat',
    nominal: 800_000,
    sisa: 'Mencukupi',
    status: 'menunggu',
  },
  {
    id: 1,
    kode: 'ANG-001',
    kegiatan: 'Pengadaan Peralatan Latihan',
    tanggal: '2026-11-01',
    divisi: 'Divisi Perlengkapan',
    pos: 'Pembelian Bola Basket & Futsal',
    nominal: 1_800_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 2,
    kode: 'ANG-002',
    kegiatan: 'Turnamen Futsal Antar Kampus',
    tanggal: '2026-11-20',
    divisi: 'Cabor Futsal',
    pos: 'Pendaftaran Tim & Lisensi',
    nominal: 1_000_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 3,
    kode: 'ANG-003',
    kegiatan: 'Sparring Basket & Voli',
    tanggal: '2026-11-08',
    divisi: 'Cabor Basket',
    pos: 'Wasit & Pencatat Skor',
    nominal: 750_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 4,
    kode: 'ANG-004',
    kegiatan: 'Diklat Anggota Baru',
    tanggal: '2026-10-25',
    divisi: 'Divisi Kaderisasi',
    pos: 'Sewa Ruang & Sound System',
    nominal: 600_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 5,
    kode: 'ANG-005',
    kegiatan: 'Publikasi Akhir Tahun',
    tanggal: '2026-12-20',
    divisi: 'Divisi Infokom',
    pos: 'Cetak Majalah & Banner',
    nominal: 900_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 6,
    kode: 'ANG-006',
    kegiatan: 'Kejuaraan Badminton Internal',
    tanggal: '2026-12-12',
    divisi: 'Cabor Badminton',
    pos: 'Hadiah & Medali Juara',
    nominal: 1_100_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 7,
    kode: 'ANG-007',
    kegiatan: 'Rapat Kerja Pengurus',
    tanggal: '2026-09-30',
    divisi: 'Sekretaris',
    pos: 'Konsumsi Rapat & ATK',
    nominal: 450_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 8,
    kode: 'ANG-008',
    kegiatan: 'Open Recruitment Anggota',
    tanggal: '2026-09-15',
    divisi: 'Divisi Kaderisasi',
    pos: 'Publikasi & Formulir',
    nominal: 350_000,
    sisa: 'Mencukupi',
    status: 'disetujui',
  },
  {
    id: 11,
    kode: 'ANG-011',
    kegiatan: 'Kunjungan Studi Banding',
    tanggal: '2026-08-22',
    divisi: 'Divisi Hubungan',
    pos: 'Transportasi & Konsumsi',
    nominal: 1_250_000,
    sisa: 'Tidak mencukupi',
    status: 'ditolak',
    catatan: 'Rincian transportasi belum dilampirkan. Lengkapi nota dan ajukan ulang.',
  },
]

export const kasSeed: KasItem[] = [
  {
    id: 48,
    kode: 'KAS-048',
    tanggal: '2026-11-24',
    jenis: 'masuk',
    keterangan: 'Setoran Kas Rutin Cabor Futsal (Nov)',
    acara: 'Kas Cabor',
    pencatat: 'Rizky Pratama',
    nominal: 450_000,
    bukti: 'nota_kas_futsal.jpg',
    catatan: 'Setoran rutin',
  },
  {
    id: 47,
    kode: 'KAS-047',
    tanggal: '2026-11-20',
    jenis: 'masuk',
    keterangan: 'Laba Penjualan Danus & Merchandise',
    acara: 'Danus',
    pencatat: 'Siti Nurhaliza',
    nominal: 850_000,
    bukti: 'rekap_danus_nov.pdf',
    catatan: 'Laba danus',
  },
  {
    id: 46,
    kode: 'KAS-046',
    tanggal: '2026-11-15',
    jenis: 'keluar',
    keterangan: 'Beli 4 Bola Futsal & 3 Basket (ANG-010)',
    acara: 'Pengadaan Peralatan Latihan',
    pencatat: 'Alya Putri (Bend. 1)',
    nominal: 1_150_000,
    bukti: 'nota_toko_sport.jpg',
    catatan: 'Pembelian peralatan',
  },
  {
    id: 45,
    kode: 'KAS-045',
    tanggal: '2026-11-10',
    jenis: 'masuk',
    keterangan: 'Setoran Kas Rutin Cabor Basket (Nov)',
    acara: 'Kas Cabor',
    pencatat: 'Dimas Saputra',
    nominal: 400_000,
    bukti: 'bukti_tf_basket.jpg',
    catatan: 'Setoran rutin',
  },
]

export const caborKasSeed: CaborKasItem[] = [
  {
    id: 1,
    cabor: 'Futsal',
    koordinator: 'Rizky Pratama',
    terkumpul: 2_700_000,
    target: 2_700_000,
    status: 'lunas',
    kurang: 0,
  },
  {
    id: 2,
    cabor: 'Basket',
    koordinator: 'Dimas Saputra',
    terkumpul: 2_400_000,
    target: 2_400_000,
    status: 'lunas',
    kurang: 0,
  },
  {
    id: 3,
    cabor: 'Bola Voli',
    koordinator: 'Hendra Wijaya',
    terkumpul: 2_100_000,
    target: 2_100_000,
    status: 'lunas',
    kurang: 0,
  },
  {
    id: 4,
    cabor: 'Badminton',
    koordinator: 'Nabila Zahra',
    terkumpul: 2_000_000,
    target: 2_400_000,
    status: 'kurang',
    kurang: 400_000,
  },
  {
    id: 5,
    cabor: 'Tenis Meja',
    koordinator: 'Kevin Pratama',
    terkumpul: 1_250_000,
    target: 1_500_000,
    status: 'kurang',
    kurang: 250_000,
  },
]

export const arsipSeed: ArsipItem[] = [
  {
    id: 14,
    kode: 'BRK-014',
    judul: 'LPJ Turnamen Futsal',
    sub: 'Dokumen pertanggungjawaban kegiatan',
    kategori: 'LPJ',
    status: 'final',
    path: 'lpj_turnamen_futsal.pdf',
    halaman: 12,
    ukuran: '1.8 MB',
    tanggal: '2026-11-20',
    kegiatan: 'Turnamen Futsal',
  },
  {
    id: 7,
    kode: 'BRK-007',
    judul: 'LPJ Sparring Basket & Voli',
    sub: 'Dokumen pertanggungjawaban kegiatan',
    kategori: 'LPJ',
    status: 'final',
    path: 'lpj_sparring_basket_voli.pdf',
    halaman: 8,
    ukuran: '1.2 MB',
    tanggal: '2026-10-18',
    kegiatan: 'Sparring Basket & Voli',
  },
  {
    id: 4,
    kode: 'BRK-004',
    judul: 'LPJ Diklat Anggota',
    sub: 'Dokumen pertanggungjawaban kegiatan',
    kategori: 'LPJ',
    status: 'draft',
    path: 'lpj_diklat_anggota.pdf',
    halaman: 6,
    ukuran: '950 KB',
    tanggal: '2026-09-12',
    kegiatan: 'Diklat Anggota',
  },
]

export const kasHeadline = {
  saldo: 5_450_000,
  pemasukan: 2_650_000,
  pengeluaran: 1_500_000,
}

export const chartMonths = [
  { label: 'Jun', masuk: 1_850_000, keluar: 1_200_000 },
  { label: 'Jul', masuk: 2_100_000, keluar: 1_450_000 },
  { label: 'Agu', masuk: 3_500_000, keluar: 2_800_000 },
  { label: 'Sep', masuk: 2_400_000, keluar: 1_950_000 },
  { label: 'Okt', masuk: 5_200_000, keluar: 4_650_000 },
  { label: 'Nov', masuk: 2_650_000, keluar: 1_500_000 },
]

export type ReportType = 'kas' | 'realisasi' | 'cabor'

export const reportTypes: { id: ReportType; title: string; desc: string }[] = [
  {
    id: 'kas',
    title: 'Buku Kas Umum Bulanan',
    desc: 'Rekap semua transaksi masuk dan keluar dalam periode.',
  },
  {
    id: 'realisasi',
    title: 'Laporan Realisasi Anggaran per Acara',
    desc: 'Bandingkan rencana anggaran dengan realisasi kegiatan.',
  },
  {
    id: 'cabor',
    title: 'Rekap Kas Cabang Olahraga',
    desc: 'Rincian setoran kas rutin seluruh cabang olahraga.',
  },
]

export const reportPresets = [
  {
    id: 'nov',
    label: 'November 2026',
    range: '01 Nov 2026 — 30 Nov 2026',
    mulai: '2026-11-01',
    selesai: '2026-11-30',
  },
  {
    id: 'jun-nov',
    label: 'Jun – Nov 2026',
    range: '01 Jun 2026 — 30 Nov 2026',
    mulai: '2026-06-01',
    selesai: '2026-11-30',
  },
]

export const realisasiRows = [
  {
    kegiatan: 'Pengadaan Peralatan Latihan',
    rencana: 1_800_000,
    realisasi: 1_150_000,
    sisa: 650_000,
    persen: 64,
  },
  {
    kegiatan: 'Turnamen Futsal Antar Kampus',
    rencana: 3_700_000,
    realisasi: 2_950_000,
    sisa: 750_000,
    persen: 80,
  },
]
