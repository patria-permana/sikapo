import { useMemo, useState } from 'react'
import { BendaharaPageHeader } from '../../components/bendahara/BendaharaPageHeader'
import { BendaharaStatCard, Money } from '../../components/bendahara/BendaharaStatCard'
import { BendaharaTabs } from '../../components/bendahara/BendaharaTabs'
import { BendaharaStatus } from '../../components/bendahara/BendaharaStatus'
import {
  CatatTransaksiModal,
  type TransaksiDraft,
} from '../../components/bendahara/CatatTransaksiModal'
import { PratinjauBuktiModal } from '../../components/bendahara/PratinjauBuktiModal'
import { EditCatatanModal } from '../../components/bendahara/EditCatatanModal'
import { SimulasiDokumenModal } from '../../components/bendahara/SimulasiDokumenModal'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { SelectField } from '../../components/SelectField'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { toCaborItem, toKasItem, toPosOptions } from '../../lib/bendahara'
import { useToast } from '../../context/ToastContext'
import { angka, rupiah, tanggal } from '../../lib/format'
import type { CaborKasItem, KasItem } from '../../data/bendahara'

type KasTab = 'kas' | 'setoran'
type JenisFilter = 'semua' | 'masuk' | 'keluar'

interface TransaksiPreset {
  jenis?: 'masuk' | 'keluar'
  keterangan?: string
  acara?: string
  pencatat?: string
  nominal?: number
  bukti?: string
  catatan?: string
}

const PERIODE_MULAI = '2026-11-01'
const PERIODE_SELESAI = '2026-11-30'
const PERIODE_LABEL = 'November 2026'

export function BendaharaKasPage() {
  const { toast } = useToast()
  const query = useApi(
    () => api.bendaharaKas(PERIODE_MULAI, PERIODE_SELESAI),
    [],
  )
  const [tab, setTab] = useState<KasTab>('kas')
  const [jenisFilter, setJenisFilter] = useState<JenisFilter>('semua')
  const [acaraFilter, setAcaraFilter] = useState('semua')
  const [transaksiOpen, setTransaksiOpen] = useState(false)
  const [mode, setMode] = useState<'kas' | 'setoran'>('kas')
  const [preset, setPreset] = useState<TransaksiPreset | undefined>(undefined)
  const [setoranCabor, setSetoranCabor] = useState<CaborKasItem | null>(null)
  const [buktiItem, setBuktiItem] = useState<KasItem | null>(null)
  const [editItem, setEditItem] = useState<KasItem | null>(null)
  const [simulasiOpen, setSimulasiOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [noteBusy, setNoteBusy] = useState(false)

  const items = useMemo(
    () => query.data?.items.map(toKasItem) ?? [],
    [query.data],
  )
  const caborRows = useMemo(
    () => query.data?.cabor.rows.map(toCaborItem) ?? [],
    [query.data],
  )
  const posOptions = useMemo(
    () => toPosOptions(query.data?.pos_options ?? []),
    [query.data],
  )

  const acaraOptions = useMemo(
    () => [
      { value: 'semua', label: 'Semua acara' },
      ...Array.from(new Set(items.map((item) => item.acara))).map((acara) => ({
        value: acara,
        label: acara,
      })),
    ],
    [items],
  )

  const visibleItems = items.filter((item) => {
    if (jenisFilter !== 'semua' && item.jenis !== jenisFilter) return false
    if (acaraFilter !== 'semua' && item.acara !== acaraFilter) return false
    return true
  })

  const saldo = query.data?.saldo ?? 0
  const pemasukan = query.data?.totals.masuk ?? 0
  const pengeluaran = query.data?.totals.keluar ?? 0
  const nextKode = query.data?.next_kode ?? 'KAS-048'
  const tunggakan = caborRows.reduce((total, item) => total + item.kurang, 0)

  const openKas = () => {
    setSetoranCabor(null)
    setPreset(undefined)
    setMode('kas')
    setTransaksiOpen(true)
  }

  const openSetoran = (item: CaborKasItem) => {
    setSetoranCabor(item)
    setPreset({
      jenis: 'masuk',
      keterangan: `Setoran Kas Rutin Cabor ${item.cabor} (Nov)`,
      acara: 'Kas Cabor',
      pencatat: item.koordinator,
      nominal: item.kurang,
      catatan: 'Setoran rutin',
    })
    setMode('setoran')
    setTransaksiOpen(true)
  }

  const handleSave = async (draft: TransaksiDraft) => {
    setSaving(true)
    try {
      if (setoranCabor) {
        const result = await api.createSetoran(
          {
            id_divisi: setoranCabor.id,
            tanggal: draft.tanggal,
            keterangan: draft.keterangan,
            nominal: draft.nominal,
            periode: '2026-11',
            catatan: draft.catatan,
          },
          draft.file,
        )
        toast(`${result.kode} setoran ${setoranCabor.cabor} tersimpan.`, 'success')
      } else {
        const result = await api.createKas(
          {
            jenis: draft.jenis,
            tanggal: draft.tanggal,
            keterangan: draft.keterangan,
            nominal: draft.nominal,
            id_pengajuan: draft.pos_id ?? null,
            catatan: draft.catatan,
          },
          draft.file,
        )
        toast(`${result.kode} tersimpan pada buku kas.`, 'success')
      }

      setTransaksiOpen(false)
      setSetoranCabor(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Transaksi belum dapat disimpan.',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEditNote = async (note: string) => {
    if (!editItem) return
    setNoteBusy(true)
    try {
      await api.updateKasCatatan(editItem.id, note)
      toast(`Catatan ${editItem.kode} diperbarui.`, 'success')
      setEditItem(null)
      query.refetch()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Catatan belum dapat disimpan.',
        'error',
      )
    } finally {
      setNoteBusy(false)
    }
  }

  if (!query.data && query.loading) {
    return (
      <div className="bh-page">
        <PageLoader label="Memuat buku kas…" />
      </div>
    )
  }

  if (!query.data && query.error) {
    return (
      <div className="bh-page">
        <BendaharaPageHeader
          title="Buku Kas & Transaksi Keuangan"
          subtitle="Catat arus kas, simpan bukti transaksi, dan pantau setoran rutin cabang olahraga."
        />
        <ErrorState message={query.error} onRetry={query.refetch} />
      </div>
    )
  }

  return (
    <div className="bh-page">
      <BendaharaPageHeader
        title="Buku Kas & Transaksi Keuangan"
        subtitle="Catat arus kas, simpan bukti transaksi, dan pantau setoran rutin cabang olahraga."
        actions={
          <Button variant="primary" icon="plus" className="bh-kas__cta" onClick={openKas}>
            Catat Transaksi Baru
          </Button>
        }
      />

      <BendaharaTabs
        variant="solid"
        active={tab}
        onChange={(id) => setTab(id as KasTab)}
        ariaLabel="Bagian buku kas"
        className="bh-kas-tabs"
        items={[
          { id: 'kas', label: 'Semua Transaksi Kas' },
          { id: 'setoran', label: 'Setoran Kas Cabor' },
        ]}
      />

      <div className="bh-stat-grid bh-stat-grid--3 bh-kas-stats">
        <BendaharaStatCard
          label="Saldo Kas Aktif"
          value={<Money value={saldo} />}
          note="Saldo diperbarui setelah pencatatan"
          accent="brand"
          compact
        />
        <BendaharaStatCard
          label="Pemasukan November"
          value={<Money value={pemasukan} prefix="+Rp" />}
          note="Kas rutin, danus, dan pendapatan lain"
          accent="green"
          compact
        />
        <BendaharaStatCard
          label="Pengeluaran November"
          value={<Money value={pengeluaran} prefix="-Rp" />}
          note="Seluruh transaksi dilengkapi bukti nota"
          accent="amber"
          compact
        />
      </div>

      {tab === 'kas' ? (
        <section className="bh-panel bh-panel--kas">
          <div className="bh-kas__head">
            <h2 className="bh-panel__title">Daftar transaksi kas</h2>
            <p className="bh-panel__sub">
              Pembukuan {PERIODE_LABEL} · bukti tersimpan untuk setiap transaksi.
            </p>
          </div>

          <div className="bh-kas__toolbar">
            <div className="bh-kas__chips">
              {(
                [
                  ['semua', 'Semua'],
                  ['masuk', 'Masuk'],
                  ['keluar', 'Keluar'],
                ] as [JenisFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`bh-kas__chip${jenisFilter === value ? ' is-active' : ''}`}
                  onClick={() => setJenisFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <SelectField
              label="Filter acara"
              value={acaraFilter}
              options={acaraOptions}
              onChange={setAcaraFilter}
              className="bh-kas__select"
            />
          </div>

          <div className="bh-table-wrap bh-kas__table-wrap">
            <table className="bh-table bh-kas__table">
              <colgroup>
                <col style={{ width: '7%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '26%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '10%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>ID KAS</th>
                  <th>Tanggal</th>
                  <th>Jenis</th>
                  <th>Keterangan &amp; Relasi</th>
                  <th>Dicatat Oleh</th>
                  <th>Nominal</th>
                  <th>Bukti</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="bh-empty">Tidak ada transaksi yang cocok dengan filter.</div>
                    </td>
                  </tr>
                ) : (
                  visibleItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="bh-cell-code">{item.kode}</div>
                      </td>
                      <td>{tanggal(item.tanggal)}</td>
                      <td>
                        <BendaharaStatus tone={item.jenis === 'masuk' ? 'green' : 'red'}>
                          {item.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                        </BendaharaStatus>
                      </td>
                      <td>
                        <div className="bh-cell-title">{item.keterangan}</div>
                      </td>
                      <td>{item.pencatat}</td>
                      <td className={item.jenis === 'masuk' ? 'bh-cash-in' : 'bh-cash-out'}>
                        {item.jenis === 'masuk' ? '+' : '−'}
                        {rupiah(item.nominal)}
                      </td>
                      <td>
                        <span className="bh-kas__file">{item.bukti}</span>
                      </td>
                      <td>
                        <div className="bh-kas__row-actions">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setBuktiItem(item)}
                          >
                            Nota
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setEditItem(item)}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bh-kas__foot">
            <span className="bh-kas__foot-hint">
              {items.length} transaksi {PERIODE_LABEL} · baris {nextKode} berikutnya.
              Data tersimpan di basis data.
            </span>
          </div>
        </section>
      ) : (
        <section className="bh-panel bh-panel--kas">
          <div className="bh-kas__head">
            <h2 className="bh-panel__title">Setoran Kas Rutin Cabang Olahraga</h2>
            <p className="bh-panel__sub">
              Pantau setoran kas rutin dan tunggakan seluruh cabang olahraga.
            </p>
          </div>

          <div className="bh-kas__toolbar">
            <div className="bh-kas__chips">
              <span className="bh-kas__chip is-active">Semua cabor</span>
            </div>
            <span className="bh-kas__toolbar-note">
              {caborRows.length} cabor terdaftar · {PERIODE_LABEL}
            </span>
          </div>

          <div className="bh-table-wrap bh-kas__table-wrap">
            <table className="bh-table bh-kas__table bh-setoran__table">
              <colgroup>
                <col style={{ width: '30%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '18%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Cabor / Koordinator</th>
                  <th>Terkumpul</th>
                  <th>Target</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {caborRows.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="bh-empty">Belum ada target kas cabor untuk periode ini.</div>
                    </td>
                  </tr>
                ) : (
                  caborRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <div className="bh-cell-title">Cabor {row.cabor}</div>
                        <div className="bh-cell-sub">{row.koordinator}</div>
                      </td>
                      <td className="bh-cell-strong">{rupiah(row.terkumpul)}</td>
                      <td>{rupiah(row.target)}</td>
                      <td>
                        <BendaharaStatus
                          tone={row.status === 'lunas' ? 'green' : 'amber'}
                          small
                        >
                          {row.status === 'lunas'
                            ? 'Lunas'
                            : `Kurang Rp ${angka(row.kurang / 1000)}rb`}
                        </BendaharaStatus>
                      </td>
                      <td>
                        {row.status === 'kurang' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => openSetoran(row)}
                          >
                            Catat Setoran Cabor
                          </Button>
                        ) : (
                          <span className="bh-setoran__done">
                            <Icon name="check-circle" size={16} /> Setoran tercatat
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bh-kas__foot bh-kas__foot--setoran">
            <span>Total tunggakan kas cabor</span>
            <strong>{rupiah(tunggakan)}</strong>
          </div>
        </section>
      )}

      {transaksiOpen ? (
        <CatatTransaksiModal
          mode={mode}
          preset={preset}
          posOptions={posOptions}
          busy={saving}
          onClose={() => {
            if (!saving) {
              setTransaksiOpen(false)
              setSetoranCabor(null)
            }
          }}
          onSave={handleSave}
        />
      ) : null}

      {buktiItem ? (
        <PratinjauBuktiModal
          item={buktiItem}
          onClose={() => setBuktiItem(null)}
          onSimulate={() => setSimulasiOpen(true)}
        />
      ) : null}

      {editItem ? (
        <EditCatatanModal
          item={editItem}
          onClose={() => {
            if (!noteBusy) setEditItem(null)
          }}
          onSave={handleEditNote}
          busy={noteBusy}
        />
      ) : null}

      {simulasiOpen ? <SimulasiDokumenModal onClose={() => setSimulasiOpen(false)} /> : null}
    </div>
  )
}
