const currency = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const monthLong = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

function toDate(value: string): Date | null {
  if (!value) return null
  const normalized = value.length <= 10 ? `${value}T00:00:00` : value.replace(' ', 'T')
  const date = new Date(normalized)
  return Number.isNaN(date.getTime()) ? null : date
}

export function rupiah(value: number): string {
  return currency.format(Number.isFinite(value) ? value : 0).replace(/\u00a0/g, ' ')
}

export function angka(value: number): string {
  return number.format(Number.isFinite(value) ? value : 0)
}

export function persen(value: number): string {
  const formatted = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value)
  return `${formatted}%`
}

export function tanggal(value: string): string {
  const date = toDate(value)
  if (!date) return value
  return `${date.getDate()} ${monthShort[date.getMonth()]} ${date.getFullYear()}`
}

export function tanggalPanjang(value: string): string {
  const date = toDate(value)
  if (!date) return value
  return `${date.getDate()} ${monthLong[date.getMonth()]} ${date.getFullYear()}`
}

export function tanggalWaktu(value: string): string {
  return tanggal(value)
}

export function rentangTanggal(mulai: string, selesai?: string | null): string {
  const start = toDate(mulai)
  const end = selesai ? toDate(selesai) : null
  if (!start) return mulai
  if (!end || start.toDateString() === end.toDateString()) {
    return tanggalPanjang(mulai)
  }
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} – ${end.getDate()} ${monthLong[end.getMonth()]} ${end.getFullYear()}`
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} ${monthShort[start.getMonth()]} – ${end.getDate()} ${monthShort[end.getMonth()]} ${end.getFullYear()}`
  }
  return `${tanggalPanjang(mulai)} – ${tanggalPanjang(selesai ?? mulai)}`
}

export function rentangPendek(mulai: string, selesai?: string | null): string {
  const start = toDate(mulai)
  const end = selesai ? toDate(selesai) : null
  if (!start) return mulai
  if (!end || start.toDateString() === end.toDateString()) return tanggal(mulai)
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${monthShort[end.getMonth()]} ${end.getFullYear()}`
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${start.getDate()} ${monthShort[start.getMonth()]}–${end.getDate()} ${monthShort[end.getMonth()]} ${end.getFullYear()}`
  }
  return `${tanggal(mulai)} – ${tanggal(selesai ?? mulai)}`
}

export function bulanDariKey(key: string): { short: string; long: string; year: string } {
  const [year, month] = key.split('-')
  const index = Math.max(0, Math.min(11, Number(month) - 1))
  return { short: monthShort[index], long: monthLong[index], year: year ?? '' }
}

export function bulanPendek(key: string): string {
  const { short, year } = bulanDariKey(key)
  return `${short} ${year}`
}

export function bulanPanjang(key: string): string {
  const { long, year } = bulanDariKey(key)
  return `${long} ${year}`
}

export function fileSize(bytes: number): string {
  if (!bytes) return '0 KB'
  if (bytes >= 1_000_000) {
    return `${(bytes / 1_000_000).toFixed(1).replace('.', ',')} MB`
  }
  if (bytes >= 1_000) {
    return `${Math.round(bytes / 1_000)} KB`
  }
  return `${bytes} B`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function peranLabel(peran: string): string {
  switch (peran) {
    case 'ketua':
      return 'Ketua Umum'
    case 'wakil_ketua':
      return 'Wakil Ketua'
    case 'bendahara':
      return 'Bendahara Umum'
    case 'sekretaris':
      return 'Sekretaris Umum'
    case 'koordinator_cabor':
      return 'Koordinator Cabor'
    default:
      return 'Pengurus Divisi'
  }
}

export function isWithinRange(date: string, mulai: string, selesai: string): boolean {
  return date >= mulai && date <= selesai
}
