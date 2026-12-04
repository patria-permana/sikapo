import { useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { ErrorState, PageLoader } from '../../components/States'
import { useApi } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { angka } from '../../lib/format'
import { downloadCsv } from '../../lib/csv'
import { useToast } from '../../context/ToastContext'
import {
  SekretarisEmpty,
  SekretarisHeader,
  SekretarisPage,
  SekretarisStatus,
  SekretarisTabs,
} from '../../components/sekretaris/SekretarisUI'
import {
  EditAnggotaSekretarisModal,
  KelolaAkunModal,
  MasterDataModal,
  TambahAnggotaSekretarisModal,
} from '../../components/sekretaris/SekretarisMemberModals'
import { SekretarisNoticeModal } from '../../components/sekretaris/SekretarisNoticeModal'
import type {
  SekretarisAnggotaItem,
  SekretarisDivisiItem,
} from '../../types'

type MemberTab = 'anggota' | 'divisi' | 'akun'

const JENIS_DIVISI_LABEL: Record<string, string> = {
  bph: 'Badan Pengurus Harian',
  cabor: 'Cabang Olahraga',
  pengurus: 'Pengurus',
}

function roleSummary(labels: string[]): string {
  return labels.join(' · ')
}

export function SekretarisAnggotaPage() {
  const { toast } = useToast()
  const query = useApi(() => api.sekretarisAnggota(), [])
  const [tab, setTab] = useState<MemberTab>('anggota')
  const [q, setQ] = useState('')
  const [divisiFilter, setDivisiFilter] = useState('semua')
  const [statusFilter, setStatusFilter] = useState('semua')

  const [memberOpen, setMemberOpen] = useState(false)
  const [editMember, setEditMember] = useState<SekretarisAnggotaItem | null>(null)
  const [accountMember, setAccountMember] = useState<SekretarisAnggotaItem | null>(null)
  const [masterOpen, setMasterOpen] = useState<
    { mode: 'divisi' | 'jabatan'; division?: SekretarisDivisiItem | null } | null
  >(null)
  const [deleteDivision, setDeleteDivision] = useState<SekretarisDivisiItem | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  const data = query.data
  const members = data?.items ?? []
  const divisions = data?.divisi ?? []
  const accounts = data?.accounts ?? []
  const counted = data?.counts

  const filteredMembers = useMemo(() => {
    const term = q.trim().toLowerCase()
    return members.filter((member) => {
      if (term) {
        const haystack = `${member.nim} ${member.nama} ${member.program_studi} ${member.jabatan} ${member.divisi}`.toLowerCase()
        if (!haystack.includes(term)) return false
      }
      if (divisiFilter !== 'semua' && String(member.id_divisi) !== divisiFilter) return false
      if (statusFilter === 'aktif' && !member.status_aktif) return false
      if (statusFilter === 'nonaktif' && member.status_aktif) return false
      return true
    })
  }, [members, q, divisiFilter, statusFilter])

  const filteredAccounts = useMemo(() => {
    const term = q.trim().toLowerCase()
    return accounts.filter((account) => {
      if (!term) return true
      return `${account.nama} ${account.username} ${account.peran_label} ${account.divisi}`
        .toLowerCase()
        .includes(term)
    })
  }, [accounts, q])

  if (query.loading && !data) return <PageLoader label="Memuat data keanggotaan…" />
  if (query.error) return <ErrorState message={query.error} onRetry={query.refetch} />
  if (!data) return null

  const resetFilters = () => {
    setQ('')
    setDivisiFilter('semua')
    setStatusFilter('semua')
  }

  const exportMembers = () => {
    const rows = filteredMembers.map((member) => [
      member.nim,
      member.nama,
      member.program_studi,
      member.divisi,
      member.jabatan,
      member.no_hp,
      member.status_aktif ? 'Aktif' : 'Nonaktif',
      member.account?.username ?? '-',
      member.account?.peran_label ?? '-',
    ])
    downloadCsv(
      `daftar-anggota-sikapo-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'NIM',
        'Nama',
        'Program Studi',
        'Divisi',
        'Jabatan',
        'No. HP',
        'Status Anggota',
        'Username',
        'Peran Akun',
      ],
      rows,
    )
    toast(`${rows.length} data anggota berhasil diekspor.`, 'success')
    setExportOpen(false)
  }

  const openAccount = (member: SekretarisAnggotaItem) => {
    setAccountMember(member)
  }

  const removeDivision = async () => {
    if (!deleteDivision) return
    setDeleteBusy(true)
    try {
      await api.deleteDivisi(deleteDivision.id)
      toast(`Divisi ${deleteDivision.nama} berhasil dihapus.`, 'success')
      setDeleteDivision(null)
      query.refetch()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menghapus divisi.', 'error')
    } finally {
      setDeleteBusy(false)
    }
  }

  const accountTarget = accountMember
    ? accounts.find((item) => item.id_anggota === accountMember.id) ?? null
    : null

  return (
    <SekretarisPage className="sk-members">
      <SekretarisHeader
        title="Data Master Keanggotaan & Akun Pengguna"
        subtitle="Kelola buku induk anggota, divisi, jabatan, dan hak akses login."
        actions={
          <Button variant="outline" icon="plus" onClick={() => setMemberOpen(true)}>
            Tambah Anggota
          </Button>
        }
      />

      <SekretarisTabs
        active={tab}
        onChange={(id) => {
          setTab(id as MemberTab)
          setQ('')
        }}
        label="Bagian data keanggotaan"
        items={[
          { id: 'anggota', label: 'Data Anggota' },
          { id: 'divisi', label: 'Divisi & Jabatan' },
          { id: 'akun', label: 'Akun Pengguna' },
        ]}
      />

      <div className="sk-member-stats">
        <article className="sk-member-stat">
          <span>Anggota Aktif</span>
          <div>
            <strong>{angka(counted?.aktif ?? 0)}</strong>
            <small>Anggota dengan status aktif</small>
          </div>
        </article>
        <article className="sk-member-stat">
          <span>Total Anggota</span>
          <div>
            <strong>{angka(counted?.semua ?? 0)}</strong>
            <small>Seluruh status keanggotaan</small>
          </div>
        </article>
        <article className="sk-member-stat">
          <span>Hak Akses Pengguna</span>
          <div>
            <strong>{data.peran_options.length} peran</strong>
            <small>{roleSummary(data.peran_options.map((item) => item.label))}</small>
          </div>
        </article>
      </div>

      {tab === 'anggota' ? (
        <section className="bh-panel sk-member-panel">
          <div className="sk-panel__head">
            <div>
              <h2 className="sk-panel__title">Buku Induk Anggota</h2>
              <p className="sk-panel__sub">
                {filteredMembers.length} dari {members.length} anggota ditampilkan · data langsung
                dari basis data.
              </p>
            </div>
          </div>

          <div className="sk-member-toolbar">
            <label className="sk-search">
              <span className="sr-only">Cari anggota</span>
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Cari NIM / nama anggota…"
              />
            </label>
            <div className="bh-select-wrap sk-toolbar-select">
              <select
                className="bh-select"
                value={divisiFilter}
                onChange={(event) => setDivisiFilter(event.target.value)}
              >
                <option value="semua">Semua divisi</option>
                {divisions.map((division) => (
                  <option key={division.id} value={division.id}>
                    {division.nama}
                  </option>
                ))}
              </select>
            </div>
            <div className="bh-select-wrap sk-toolbar-select">
              <select
                className="bh-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="semua">Semua status</option>
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset filter
            </Button>
            <Button variant="outline" size="sm" onClick={() => setExportOpen(true)}>
              Ekspor Anggota
            </Button>
          </div>

          <div className="bh-table-wrap">
            <table className="bh-table sk-member-table">
              <colgroup>
                <col style={{ width: '9%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '14%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>NIM</th>
                  <th>Nama Lengkap</th>
                  <th>Program Studi</th>
                  <th>Divisi</th>
                  <th>Jabatan</th>
                  <th>No. HP</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <span className="sk-code">{member.nim}</span>
                    </td>
                    <td>
                      <p className="bh-cell-title">{member.nama}</p>
                    </td>
                    <td>{member.program_studi || '—'}</td>
                    <td>{member.divisi}</td>
                    <td>{member.jabatan || 'Anggota'}</td>
                    <td>{member.no_hp || '—'}</td>
                    <td>
                      <SekretarisStatus tone={member.status_aktif ? 'green' : 'neutral'}>
                        {member.status_aktif ? 'Aktif' : 'Nonaktif'}
                      </SekretarisStatus>
                    </td>
                    <td>
                      <div className="sk-table-actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditMember(member)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openAccount(member)}
                        >
                          Akun
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <SekretarisEmpty>
                        Tidak ada anggota yang cocok dengan pencarian atau filter.
                      </SekretarisEmpty>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="sk-panel__foot">
            <p>
              Pencarian dan filter menggunakan data keanggotaan terkini. Perubahan data anggota
              langsung tersimpan pada basis data.
            </p>
            <p>
              Anggota dengan akun login dapat mengakses ruang kerja sesuai peran yang diberikan.
            </p>
          </div>
        </section>
      ) : null}

      {tab === 'divisi' ? (
        <div className="sk-master-grid">
          <section className="bh-panel sk-member-panel">
            <div className="sk-panel__head">
              <div>
                <h2 className="sk-panel__title">Divisi Organisasi</h2>
                <p className="sk-panel__sub">
                  {divisions.length} divisi terdaftar · {counted?.jabatan ?? 0} jabatan master.
                </p>
              </div>
              <div className="sk-panel__trailing">
                <Button
                  variant="outline"
                  size="sm"
                  icon="plus"
                  onClick={() => setMasterOpen({ mode: 'divisi' })}
                >
                  Tambah Divisi
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon="plus"
                  onClick={() => setMasterOpen({ mode: 'jabatan' })}
                >
                  Tambah Jabatan
                </Button>
              </div>
            </div>

            <div className="bh-table-wrap">
              <table className="bh-table sk-member-table sk-division-table">
                <thead>
                  <tr>
                    <th>Divisi</th>
                    <th>Jenis</th>
                    <th>Anggota</th>
                    <th>Koordinator</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {divisions.map((division) => (
                    <tr key={division.id}>
                      <td>
                        <p className="bh-cell-title">{division.nama}</p>
                      </td>
                      <td>{JENIS_DIVISI_LABEL[division.jenis] ?? division.jenis}</td>
                      <td>
                        {division.aktif} aktif / {division.jumlah}
                      </td>
                      <td>{division.koordinator || '—'}</td>
                      <td>
                        <div className="sk-table-actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setMasterOpen({ mode: 'divisi', division })
                            }
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger-outline"
                            size="sm"
                            onClick={() => setDeleteDivision(division)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {divisions.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <SekretarisEmpty>Belum ada divisi.</SekretarisEmpty>
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div className="sk-panel__foot">
              Divisi yang masih memiliki anggota, acara, atau sesi latihan tidak dapat dihapus.
            </div>
          </section>

          <section className="bh-panel sk-jabatan-panel">
            <div className="sk-panel__head">
              <div>
                <h2 className="sk-panel__title">Master Jabatan</h2>
                <p className="sk-panel__sub">Daftar jabatan untuk formulir anggota dan panitia.</p>
              </div>
            </div>
            <div className="sk-jabatan-list">
              {(data.jabatan ?? []).map((item) => (
                <span key={item} className="sk-jabatan-chip">
                  {item}
                </span>
              ))}
              {(data.jabatan ?? []).length === 0 ? (
                <SekretarisEmpty>Belum ada jabatan master.</SekretarisEmpty>
              ) : null}
            </div>
            <div className="sk-panel__foot">
              Jabatan master dipakai sebagai pilihan, sementara jabatan kepanitiaan tetap dapat
              diisi bebas.
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'akun' ? (
        <section className="bh-panel sk-member-panel">
          <div className="sk-panel__head">
            <div>
              <h2 className="sk-panel__title">Akun Pengguna</h2>
              <p className="sk-panel__sub">
                {filteredAccounts.length} akun terhubung dengan data anggota.
              </p>
            </div>
            <button
              type="button"
              className="sk-text-link"
              onClick={() => {
                const candidate = members.find((member) => !member.account)
                if (candidate) {
                  setAccountMember(candidate)
                } else {
                  toast('Semua anggota sudah memiliki akun pengguna.', 'info')
                }
              }}
            >
              Buat akun anggota tanpa akun
            </button>
          </div>

          <div className="sk-member-toolbar sk-member-toolbar--account">
            <label className="sk-search">
              <span className="sr-only">Cari akun</span>
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Cari nama, username, atau peran…"
              />
            </label>
          </div>

          <div className="bh-table-wrap">
            <table className="bh-table sk-member-table">
              <thead>
                <tr>
                  <th>Nama Anggota</th>
                  <th>Username</th>
                  <th>Peran</th>
                  <th>Divisi</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((account) => {
                  const member = members.find((item) => item.id === account.id_anggota)
                  return (
                    <tr key={account.id_pengguna}>
                      <td>
                        <p className="bh-cell-title">{account.nama}</p>
                        <span className="sk-cell-sub">{account.jabatan || 'Anggota'}</span>
                      </td>
                      <td>
                        <span className="sk-code">{account.username}</span>
                      </td>
                      <td>{account.peran_label}</td>
                      <td>{account.divisi}</td>
                      <td>
                        <SekretarisStatus
                          tone={account.status_aktif ? 'green' : 'neutral'}
                        >
                          {account.status_aktif ? 'Aktif' : 'Nonaktif'}
                        </SekretarisStatus>
                      </td>
                      <td>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (member) setAccountMember(member)
                          }}
                          disabled={!member}
                        >
                          Kelola Akun
                        </Button>
                      </td>
                    </tr>
                  )
                })}
                {filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <SekretarisEmpty>Tidak ada akun yang cocok.</SekretarisEmpty>
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <div className="sk-panel__foot">
            Reset kata sandi dilakukan dari menu Kelola Akun. Kata sandi tidak pernah ditampilkan
            pada tabel.
          </div>
        </section>
      ) : null}

      {memberOpen ? (
        <TambahAnggotaSekretarisModal
          divisi={divisions}
          jabatan={data.jabatan}
          peranOptions={data.peran_options}
          onClose={() => setMemberOpen(false)}
          onSaved={query.refetch}
        />
      ) : null}

      {editMember ? (
        <EditAnggotaSekretarisModal
          member={editMember}
          divisi={divisions}
          jabatan={data.jabatan}
          onClose={() => setEditMember(null)}
          onSaved={query.refetch}
        />
      ) : null}

      {accountMember ? (
        <KelolaAkunModal
          member={accountMember}
          account={accountTarget}
          peranOptions={data.peran_options}
          onClose={() => setAccountMember(null)}
          onSaved={query.refetch}
        />
      ) : null}

      {masterOpen ? (
        <MasterDataModal
          mode={masterOpen.mode}
          division={masterOpen.division}
          divisions={divisions}
          jabatan={data.jabatan}
          onClose={() => setMasterOpen(null)}
          onSaved={query.refetch}
        />
      ) : null}

      {deleteDivision ? (
        <SekretarisNoticeModal
          title="Hapus Divisi"
          confirmLabel="Hapus Divisi"
          onClose={() => setDeleteDivision(null)}
          onConfirm={() => void removeDivision()}
          loading={deleteBusy}
        >
          <p>
            Divisi <strong>{deleteDivision.nama}</strong> akan dihapus permanen. Divisi yang masih
            memiliki anggota, acara, atau sesi latihan akan ditolak oleh sistem.
          </p>
        </SekretarisNoticeModal>
      ) : null}

      {exportOpen ? (
        <SekretarisNoticeModal
          title="Ekspor Daftar Anggota"
          confirmLabel="Unduh Berkas CSV"
          onClose={() => setExportOpen(false)}
          onConfirm={exportMembers}
        >
          <p>
            {filteredMembers.length} anggota sesuai filter aktif akan diunduh sebagai berkas CSV
            yang kompatibel dengan Excel. Data akun disertakan tanpa kata sandi.
          </p>
        </SekretarisNoticeModal>
      ) : null}
    </SekretarisPage>
  )
}
