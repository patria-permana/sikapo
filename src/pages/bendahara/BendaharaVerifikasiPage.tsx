import { useMemo, useState } from 'react'
import { BendaharaPageHeader } from '../../components/bendahara/BendaharaPageHeader'
import { BendaharaStatCard, Money } from '../../components/bendahara/BendaharaStatCard'
import { BendaharaTabs } from '../../components/bendahara/BendaharaTabs'
import { BendaharaStatus, rabStatusMeta } from '../../components/bendahara/BendaharaStatus'
import { KonfirmasiVerifikasiModal } from '../../components/bendahara/KonfirmasiVerifikasiModal'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { toRabItem } from '../../lib/bendahara'
import { useToast } from '../../context/ToastContext'
import { rupiah, tanggal } from '../../lib/format'
import type { RabItem, RabStatus } from '../../data/bendahara'

type VerifTab = Extract<RabStatus, 'perlu' | 'menunggu' | 'disetujui' | 'ditolak'>

export function BendaharaVerifikasiPage() {
  const { toast } = useToast()
  const query = useApi(() => api.verifikasi(), [])
  const [tab, setTab] = useState<VerifTab>('perlu')
  const [selected, setSelected] = useState<RabItem | null>(null)
  const [intent, setIntent] = useState<'verify' | 'reject'>('verify')
  const [busy, setBusy] = useState(false)

  const items = useMemo(
    () => query.data?.items.map((item) => toRabItem(item)) ?? [],
    [query.data],
  )
  const counts = query.data?.counts ?? {
    perlu: 0,
    menunggu: 0,
    disetujui: 0,
    ditolak: 0,
  }
  const visible = items.filter((item) => item.status === tab)

  const openItem = (item: RabItem, nextIntent: 'verify' | 'reject' = 'verify') => {
    setSelected(item)
    setIntent(nextIntent)
  }

  const handleVerify = async (note: string) => {
    if (!selected) return
    setBusy(true)
    try {
      await api.verifikasiRab(selected.id, 'verifikasi', note)
      toast(`${selected.kode} terverifikasi dan diteruskan ke Ketua Umum.`, 'success')
      setSelected(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Verifikasi belum dapat disimpan.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  const handleReject = async (note: string) => {
    if (!selected) return
    setBusy(true)
    try {
      await api.verifikasiRab(selected.id, 'tolak', note)
      toast(`${selected.kode} dikembalikan ke divisi untuk revisi.`, 'info')
      setSelected(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Penolakan belum dapat disimpan.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }

  if (!query.data && query.loading) {
    return (
      <div className="bh-page">
        <PageLoader label="Memuat antrean verifikasi…" />
      </div>
    )
  }

  if (!query.data && query.error) {
    return (
      <div className="bh-page">
        <BendaharaPageHeader
          title="Verifikasi & Pengelolaan Anggaran"
          subtitle="Periksa kelayakan rincian RAB divisi sebelum diteruskan ke Ketua Umum."
        />
        <ErrorState message={query.error} onRetry={query.refetch} />
      </div>
    )
  }

  return (
    <div className="bh-page">
      <BendaharaPageHeader
        title="Verifikasi & Pengelolaan Anggaran"
        subtitle="Periksa kelayakan rincian RAB divisi sebelum diteruskan ke Ketua Umum."
      />

      <div className="bh-stat-grid bh-stat-grid--3">
        <BendaharaStatCard
          label="Saldo Kas Tersedia"
          value={<Money value={query.data?.saldo ?? 0} />}
          plain
        />
        <BendaharaStatCard label="Perlu Verifikasi" value={counts.perlu} plain />
        <BendaharaStatCard label="Menunggu Ketum" value={counts.menunggu} plain />
      </div>

      <BendaharaTabs
        variant="bar"
        active={tab}
        onChange={(id) => setTab(id as VerifTab)}
        ariaLabel="Status verifikasi RAB"
        className="bh-verif-tabs"
        items={[
          { id: 'perlu', label: 'Perlu Verifikasi', count: counts.perlu },
          { id: 'menunggu', label: 'Menunggu Ketum', count: counts.menunggu },
          { id: 'disetujui', label: 'Disetujui Ketum', count: counts.disetujui },
          { id: 'ditolak', label: 'Ditolak / Revisi', count: counts.ditolak },
        ]}
      />

      <section className="bh-panel bh-panel--verif">
        <div className="bh-table-wrap">
          <table className="bh-table bh-verif__table">
            <colgroup>
              <col style={{ width: '7%' }} />
              <col style={{ width: '19%' }} />
              <col style={{ width: '21%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '17%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>ID RAB</th>
                <th>Nama Acara</th>
                <th>Pos Anggaran</th>
                <th>Jumlah Rencana</th>
                <th>Sisa Saldo UKM</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="bh-empty">Tidak ada RAB pada status ini.</div>
                  </td>
                </tr>
              ) : (
                visible.map((item) => {
                  const meta = rabStatusMeta(item.status)
                  return (
                    <tr key={item.id}>
                      <td className="bh-cell-code">{item.kode}</td>
                      <td>
                        <div className="bh-cell-title">{item.kegiatan}</div>
                        <div className="bh-cell-sub">{tanggal(item.tanggal)}</div>
                      </td>
                      <td>{item.pos}</td>
                      <td className="bh-cell-strong">{rupiah(item.nominal)}</td>
                      <td
                        className={
                          item.sisa === 'Mencukupi'
                            ? 'bh-text--green bh-cell-strong'
                            : 'bh-text--red bh-cell-strong'
                        }
                      >
                        {item.sisa}
                      </td>
                      <td>
                        <BendaharaStatus tone={meta.tone}>{meta.label}</BendaharaStatus>
                      </td>
                      <td>
                        {item.status === 'perlu' ? (
                          <div className="bh-row-actions">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openItem(item)}
                            >
                              Verifikasi
                            </Button>
                            <Button
                              variant="danger-outline"
                              size="sm"
                              onClick={() => openItem(item, 'reject')}
                            >
                              Tolak
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openItem(item)}
                          >
                            Lihat Detail
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="bh-authority" aria-hidden="true" />

      {selected ? (
        <KonfirmasiVerifikasiModal
          item={selected}
          saldo={query.data?.saldo ?? 0}
          intent={intent}
          readOnly={selected.status !== 'perlu'}
          busy={busy}
          onClose={() => {
            if (!busy) setSelected(null)
          }}
          onVerify={handleVerify}
          onReject={handleReject}
        />
      ) : null}
    </div>
  )
}
