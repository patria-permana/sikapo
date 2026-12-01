import type { KegiatanDoc, KegiatanItem } from '../types'
import { fileSize, slugify, tanggal } from './format'
import { downloadHtml } from './csv'

export interface PreviewDocument {
  id: number
  kode: string
  judul: string
  jenis: string
  jenis_label: string
  status: 'final' | 'draft'
  path: string
  halaman: number
  ukuran_bytes: number
  tgl_unggah: string
  pengunggah: string | null
  pengunggah_peran: string | null
  kegiatan: string | null
  konteks: string | null
}

export const REQUIRED_DOCUMENTS: { key: 'proposal' | 'notulen' | 'lpj'; label: string; short: string }[] = [
  { key: 'proposal', label: 'Proposal Kegiatan', short: 'Proposal' },
  { key: 'notulen', label: 'Notulen Evaluasi', short: 'Notulen' },
  { key: 'lpj', label: 'Laporan Pertanggungjawaban (LPJ)', short: 'LPJ' },
]

export function previewFromKegiatanDoc(
  doc: KegiatanDoc,
  jenis: 'proposal' | 'notulen' | 'lpj',
  event: KegiatanItem,
): PreviewDocument {
  const label = REQUIRED_DOCUMENTS.find((entry) => entry.key === jenis)?.short ?? 'Dokumen'
  return {
    id: doc.id,
    kode: doc.kode,
    judul: doc.judul,
    jenis,
    jenis_label: label,
    status: doc.status,
    path: doc.path,
    halaman: doc.halaman,
    ukuran_bytes: doc.ukuran_bytes,
    tgl_unggah: doc.tgl_unggah,
    pengunggah: doc.pengunggah,
    pengunggah_peran: doc.pengunggah_peran,
    kegiatan: event.nama,
    konteks: `${event.kode} · ${event.divisi}`,
  }
}

export function documentKind(jenis: string): string {
  switch (jenis) {
    case 'proposal':
      return 'PROPOSAL'
    case 'notulen':
      return 'NOTULEN'
    case 'lpj':
      return 'LPJ'
    case 'bukti_transaksi':
      return 'BUKTI'
    case 'laporan_keuangan':
      return 'LAPORAN'
    default:
      return 'DOKUMEN'
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function downloadDocumentCopy(doc: PreviewDocument): void {
  const status = doc.status === 'final' ? 'Final' : 'Draft'
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(doc.kode)} — ${escapeHtml(doc.judul)}</title>
<style>
  body { font-family: Inter, Arial, sans-serif; margin: 0; padding: 48px; background: #eef2f7; color: #18243d; }
  main { max-width: 760px; margin: 0 auto; background: #fff; padding: 56px 64px; box-shadow: 0 20px 60px rgba(15,23,42,.12); }
  .org { color: #31539d; font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; text-align: center; }
  .rule { width: 64px; height: 3px; background: #31539d; margin: 12px auto 36px; }
  h1 { font-size: 24px; margin: 0 0 8px; text-align: center; }
  .kind { text-align: center; font-size: 46px; font-weight: 800; letter-spacing: -.02em; }
  .meta { display: grid; grid-template-columns: 170px 1fr; gap: 8px 16px; margin: 34px 0; font-size: 13px; }
  .meta dt { color: #64748b; }
  .meta dd { margin: 0; font-weight: 600; }
  .status { display: inline-block; padding: 4px 10px; border-radius: 6px; background: ${doc.status === 'final' ? '#dcfce7' : '#fef3c7'}; color: ${doc.status === 'final' ? '#166534' : '#92400e'}; font-size: 12px; }
  .sample { border-top: 1px dashed #cbd5e1; padding-top: 24px; color: #64748b; font-size: 12px; line-height: 1.7; }
  footer { margin-top: 42px; color: #94a3b8; font-size: 11px; text-align: center; }
</style>
</head>
<body>
<main>
  <p class="org">UKM Persatuan Olahraga Politeknik Indramayu</p>
  <div class="rule"></div>
  <p class="kind">${escapeHtml(documentKind(doc.jenis))}</p>
  <h1>${escapeHtml(doc.judul)}</h1>
  <dl class="meta">
    <dt>Kode arsip</dt><dd>${escapeHtml(doc.kode)}</dd>
    <dt>Kegiatan</dt><dd>${escapeHtml(doc.kegiatan ?? doc.konteks ?? 'Arsip umum')}</dd>
    <dt>Status</dt><dd><span class="status">${status}</span></dd>
    <dt>Jumlah halaman</dt><dd>${doc.halaman} halaman</dd>
    <dt>Ukuran berkas</dt><dd>${fileSize(doc.ukuran_bytes)}</dd>
    <dt>Diunggah</dt><dd>${tanggal(doc.tgl_unggah)}</dd>
    <dt>Pengunggah</dt><dd>${escapeHtml(doc.pengunggah ?? 'Pengurus UKM')}${doc.pengunggah_peran ? ` (${escapeHtml(doc.pengunggah_peran)})` : ''}</dd>
    <dt>Lokasi arsip</dt><dd>${escapeHtml(doc.path)}</dd>
  </dl>
  <p class="sample">Salinan ini dihasilkan dari arsip digital SIKAPO. Berkas asli tersimpan pada repositori organisasi. Gunakan data pada halaman ini sebagai ringkasan administrasi.</p>
  <footer>SIKAPO — Sistem Keuangan &amp; Pengarsipan UKM</footer>
</main>
</body>
</html>`

  downloadHtml(`${doc.kode}-${slugify(doc.judul)}.html`, html)
}
