function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}

function escapeCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value)
  if (/[";\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][],
): void {
  const separator = ';'
  const content = `\uFEFF${[headers, ...rows]
    .map((row) => row.map(escapeCell).join(separator))
    .join('\r\n')}`
  downloadBlob(filename, new Blob([content], { type: 'text/csv;charset=utf-8;' }))
}

export function downloadText(filename: string, text: string): void {
  downloadBlob(filename, new Blob([text], { type: 'text/plain;charset=utf-8;' }))
}

export function downloadGeneratedFile(filename: string, content: string): void {
  downloadText(filename, content)
}

export function downloadHtml(filename: string, html: string): void {
  downloadBlob(filename, new Blob([html], { type: 'text/html;charset=utf-8' }))
}
