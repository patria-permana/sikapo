import { useState } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'

interface TambahAnggotaModalProps {
  onClose: () => void
  onSave: (payload: any) => Promise<void>
  busy: boolean
}

export function TambahAnggotaModal({ onClose, onSave, busy }: TambahAnggotaModalProps) {
  const [formData, setFormData] = useState({
    nama: '',
    nim: '',
    jabatan: '',
    program_studi: '',
    divisi: '',
    tanggal_bergabung: ''
  })

  return (
    <Modal title="Tambah Anggota" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
        <input placeholder="Nama" value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} required />
        <input placeholder="NIM" value={formData.nim} onChange={e => setFormData({...formData, nim: e.target.value})} required />
        <input placeholder="Jabatan" value={formData.jabatan} onChange={e => setFormData({...formData, jabatan: e.target.value})} required />
        <input placeholder="Program Studi" value={formData.program_studi} onChange={e => setFormData({...formData, program_studi: e.target.value})} required />
        {/* <input placeholder='Divisi' value={formData.divisi} */}
        <input type="date" value={formData.tanggal_bergabung} onChange={e => setFormData({...formData, tanggal_bergabung: e.target.value})} required />
        
        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button type="submit" variant="primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</Button>
        </div>
      </form>
    </Modal>
  )
}