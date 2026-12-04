function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function openPrintDocument(title: string, contentHtml: string): void {
  const report = window.open('', '_blank', 'width=1120,height=800')
  if (!report) return

  report.document.write(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 40px; color: #0f172a; font-family: Inter, Arial, sans-serif; font-size: 12px; }
  header { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 28px; padding-bottom: 18px; border-bottom: 2px solid #193366; }
  h1 { margin: 0; font-size: 22px; }
  h2 { margin: 24px 0 10px; font-size: 15px; }
  p { margin: 4px 0; color: #475569; line-height: 1.5; }
  .brand { color: #193366; font-size: 20px; font-weight: 800; letter-spacing: 0.08em; }
  .meta { text-align: right; color: #64748b; line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th { padding: 9px 10px; border: 1px solid #cbd5e1; background: #193366; color: #fff; font-size: 10px; letter-spacing: 0.04em; text-align: left; text-transform: uppercase; }
  td { padding: 8px 10px; border: 1px solid #dbe3ed; vertical-align: top; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #dbe3ed; color: #64748b; font-size: 10px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
<header>
  <div>
    <div class="brand">SIKAPO</div>
    <h1>${escapeHtml(title)}</h1>
    <p>Sistem Informasi Kegiatan dan Administrasi Organisasi</p>
  </div>
  <div class="meta">
    <div>Dicetak: ${escapeHtml(new Date().toLocaleString('id-ID'))}</div>
    <div>Ruang kerja: Sekretaris Umum</div>
  </div>
</header>
${contentHtml}
<footer>Dokumen ini dihasilkan oleh SIKAPO dari data organisasi terkini.</footer>
<scr${'ipt'}>\nwindow.addEventListener('load', function () { setTimeout(function () { window.print(); }, 450); });\n</scr${'ipt'}>
</body>
</html>`)
  report.document.close()
}

export function reportTable(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
): string {
  return `<table><thead><tr>${headers
    .map((header) => `<th>${escapeHtml(header)}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td>${escapeHtml(cell === null || cell === undefined ? '-' : String(cell))}</td>`)
          .join('')}</tr>`,
    )
    .join('')}</tbody></table>`
}
