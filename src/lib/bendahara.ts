import { apiFileUrl } from './api'
import { fileSize } from './format'
import type { ArsipItem, CaborKasItem, KasItem, RabItem, RabStatus } from '../data/bendahara'
import type {
  BendaharaCaborRow,
  BendaharaRabApi,
  BendaharaRabDbStatus,
  BendaharaPosOption,
  DokumenItem,
  KasItem as ApiKasItem,
} from '../types'

function rabStatus(status: BendaharaRabDbStatus, overview = false): RabStatus {
  switch (status) {
    case 'menunggu_verifikasi':
      return 'perlu'
    case 'terverifikasi':
      return overview ? 'terverifikasi' : 'menunggu'
    case 'disetujui':
    case 'dicairkan':
      return 'disetujui'
    case 'ditolak':
      return 'ditolak'
    default:
      return 'menunggu'
  }
}

export function toRabItem(item: BendaharaRabApi, overview = false): RabItem {
  return {
    id: item.id,
    kode: item.kode,
    kegiatan: item.kegiatan,
    tanggal: item.tanggal,
    divisi: item.divisi,
    pos: item.pos,
    nominal: item.nominal,
    sisa: item.sisa,
    status: rabStatus(item.status, overview),
    catatan: item.catatan ?? undefined,
  }
}

export function toKasItem(item: ApiKasItem): KasItem {
  const proof = item.bukti
  const posSuffix =
    item.pos_anggaran && !item.keterangan.includes(`(${item.pos_anggaran.kode})`)
      ? ` (${item.pos_anggaran.kode})`
      : ''

  return {
    id: item.id,
    kode: item.kode,
    tanggal: item.tanggal,
    jenis: item.jenis,
    keterangan: `${item.keterangan}${posSuffix}`.trim(),
    acara: item.pos_anggaran?.nama ?? item.kategori ?? item.divisi,
    pencatat: item.pencatat ?? 'Bendahara Umum',
    nominal: item.nominal,
    bukti: proof?.judul ?? 'Belum ada berkas',
    buktiUrl: proof?.file_available ? apiFileUrl(proof.path) : null,
    catatan: item.catatan ?? undefined,
  }
}

export function toCaborItem(item: BendaharaCaborRow): CaborKasItem {
  return {
    id: item.id,
    cabor: item.nama === 'Voli' ? 'Bola Voli' : item.nama,
    koordinator: item.koordinator,
    terkumpul: item.terkumpul,
    target: item.target,
    status: item.status,
    kurang: item.kurang,
  }
}

export function toArsipItem(item: DokumenItem): ArsipItem {
  const isLaporan = item.jenis === 'laporan_keuangan'
  const filename = item.path.split('/').filter(Boolean).pop() ?? item.path

  return {
    id: item.id,
    kode: item.kode,
    judul: item.judul,
    sub: isLaporan
      ? 'Laporan keuangan organisasi'
      : 'Dokumen pertanggungjawaban kegiatan',
    kategori: isLaporan ? 'Laporan Keuangan' : 'LPJ',
    status: item.status,
    path: filename,
    halaman: item.halaman,
    ukuran: fileSize(item.ukuran_bytes),
    tanggal: item.tgl_unggah.slice(0, 10),
    kegiatan: item.kegiatan ?? undefined,
    fileUrl: item.file_available ? apiFileUrl(item.path) : null,
  }
}

export interface TransaksiPosOption {
  value: string
  label: string
  acara: string
}

export function toPosOptions(items: BendaharaPosOption[]): TransaksiPosOption[] {
  return items.map((item) => ({
    value: String(item.id),
    label: `${item.kode} · ${item.nama}`,
    acara: item.kegiatan,
  }))
}
