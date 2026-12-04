import { useMemo, useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import { useToast } from '../../context/ToastContext'
import { bulanPanjang, initials, persen } from '../../lib/format'
import { downloadCsv } from '../../lib/csv'
import { openPrintDocument, reportTable } from '../../lib/printReport'
import type {
  SekretarisAbsensiResponse,
  SekretarisCaborRekap,
  SekretarisRekapAnggota,
} from '../../types'

function memberPercent(member: SekretarisRekapAnggota): number {
  if (member.total <= 0) return 0
  return Math.round((member.hadir / member.total) * 1000) / 10
}

export function RincianAbsensiModal({
  cabor,
  rekap,
  bulan,
  onClose,
}: {
  cabor: SekretarisCaborRekap
  rekap: SekretarisRekapAnggota[]
  bulan: string
  onClose: () => void
}) {
  const members = useMemo(
    () => rekap.filter((item) => item.divisi === cabor.nama),
    [rekap, cabor.nama],
  )

  return (
    <Modal
      title="Rincian Absensi Cabor"
      subtitle={`${cabor.nama} · ${bulanPanjang(bulan)}`}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--attendance"
      hideClose
      footer={
        <Button variant="primary" onClick={onClose}>
          Mengerti
        </Button>
      }
    >
      <div className="sk-attendance-summary">
        <div className="sk-attendance-summary__head">
          <span className="sk-avatar-preview sk-avatar-preview--sm">
            {initials(cabor.koordinator || cabor.nama)}
          </span>
          <div>
            <span className="sk-eyebrow">Koordinator Cabor</span>
            <strong>{cabor.koordinator || 'Belum ditentukan'}</strong>
          </div>
        </div>
        <div className="sk-attendance-stats">
          <div>
            <small>Anggota</small>
            <strong>{cabor.anggota}</strong>
          </div>
          <div>
            <small>Pertemuan</small>
            <strong>{cabor.pertemuan}</strong>
          </div>
          <div>
            <small>Hadir</small>
            <strong>{cabor.hadir}</strong>
          </div>
          <div>
            <small>Persentase</small>
            <strong>{persen(cabor.persen)}</strong>
          </div>
        </div>
      </div>

      <div className="sk-attendance-breakdown">
        <span className="sk-eyebrow">Rekap Status Kehadiran</span>
        <div className="sk-attendance-breakdown__grid">
          <span>
            <small>Hadir</small>
            <strong className="is-green">{cabor.hadir}</strong>
          </span>
          <span>
            <small>Izin</small>
            <strong className="is-amber">{cabor.izin}</strong>
          </span>
          <span>
            <small>Sakit</small>
            <strong className="is-red">{cabor.sakit}</strong>
          </span>
          <span>
            <small>Alpa</small>
            <strong className="is-red">{cabor.alpa}</strong>
          </span>
        </div>
      </div>

      <div className="sk-attendance-members">
        <div className="sk-attendance-members__head">
          <span className="sk-eyebrow">Rincian Individu</span>
          <small>{members.length} anggota</small>
        </div>
        <div className="sk-attendance-member-list">
          {members.length === 0 ? (
            <p className="sk-picker-empty">Belum ada absensi anggota pada bulan ini.</p>
          ) : (
            members.map((member) => (
              <div key={member.id_anggota} className="sk-attendance-member">
                <span className="sk-attendance-member__avatar">{initials(member.nama)}</span>
                <span className="sk-attendance-member__name">{member.nama}</span>
                <span className="sk-attendance-member__counts">
                  H {member.hadir} · I {member.izin} · S {member.sakit} · A {member.alpa}
                </span>
                <strong>{persen(memberPercent(member))}</strong>
              </div>
            ))
          )}
        </div>
      </div>

      <p className="sk-preview-note">
        Persentase dihitung dari jumlah kehadiran dibagi total catatan absensi yang tersedia pada
        bulan terpilih.
      </p>
    </Modal>
  )
}

export function EksporAbsensiModal({
  data,
  onClose,
}: {
  data: SekretarisAbsensiResponse
  onClose: () => void
}) {
  const { toast } = useToast()
  const [format, setFormat] = useState<'pdf' | 'excel'>('pdf')
  const [busy, setBusy] = useState(false)

  const exportData = () => {
    setBusy(true)
    try {
      const rows = data.cabor.map((item) => [
        item.nama,
        item.koordinator || '-',
        item.anggota,
        item.pertemuan,
        item.hadir,
        item.izin,
        item.sakit,
        item.alpa,
        `${item.persen}%`,
      ])

      if (format === 'excel') {
        downloadCsv(
          `rekap-absensi-${data.bulan}.csv`,
          [
            'Cabang Olahraga',
            'Koordinator',
            'Anggota',
            'Pertemuan',
            'Hadir',
            'Izin',
            'Sakit',
            'Alpa',
            'Persentase',
          ],
          rows,
        )
      } else {
        openPrintDocument(
          `Rekap Absensi ${bulanPanjang(data.bulan)}`,
          `<p>Periode ${bulanPanjang(data.bulan)} · ${data.cabor.length} cabang olahraga.</p>${reportTable(
            [
              'Cabor',
              'Koordinator',
              'Anggota',
              'Pertemuan',
              'Hadir',
              'Izin',
              'Sakit',
              'Alpa',
              'Persentase',
            ],
            rows,
          )}`,
        )
      }

      toast(
        format === 'excel'
          ? 'Rekap absensi diunduh dalam format Excel (CSV).'
          : 'Rekap absensi dibuka untuk dicetak sebagai PDF.',
        'success',
      )
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal mengekspor rekap.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Ekspor Rekap Absensi"
      subtitle={`Periode ${bulanPanjang(data.bulan)} · ${data.cabor.length} cabang olahraga`}
      onClose={onClose}
      className="bh-modal sk-modal sk-modal--export-attendance"
      hideClose
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batalkan
          </Button>
          <Button variant="primary" onClick={exportData} loading={busy}>
            Ekspor Rekap
          </Button>
        </>
      }
    >
      <div className="bh-field">
        <span className="bh-label">Pilih format laporan</span>
        <div className="sk-choice-row">
          <button
            type="button"
            className={format === 'pdf' ? 'is-active' : ''}
            onClick={() => setFormat('pdf')}
          >
            PDF
          </button>
          <button
            type="button"
            className={format === 'excel' ? 'is-active' : ''}
            onClick={() => setFormat('excel')}
          >
            Excel
          </button>
        </div>
      </div>
      <p className="bh-modal-note">
        {format === 'pdf'
          ? 'Laporan akan dibuka pada jendela cetak browser. Pilih “Simpan sebagai PDF” untuk menyimpan berkas.'
          : 'Berkas CSV memuat ringkasan per cabang olahraga dan dapat dibuka di Excel.'}
      </p>
    </Modal>
  )
}
