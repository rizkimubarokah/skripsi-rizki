import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { DoorIcon } from '../components/Icons'
import api from '../lib/api'

const ST = { tersedia: 'bg-emerald-100 text-emerald-700', ditempati: 'bg-blue-100 text-blue-700', perawatan: 'bg-amber-100 text-amber-700' }
const S_OPTS = [
  { value: 'tersedia', label: 'Tersedia' },
  { value: 'ditempati', label: 'Ditempati' },
  { value: 'perawatan', label: 'Perawatan' },
]
const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const Spinner = () => (<Layout><div className="flex items-center justify-center py-32"><div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" /></div></Layout>)

export default function Rooms() {
  const [list, setList] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ property_id: '', room_number: '', floor: '', monthly_rent: '', status: 'tersedia', description: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = async () => { const [r, p] = await Promise.all([api.get('/rooms'), api.get('/properties')]); setList(r.data); setProperties(p.data); setLoading(false) }
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm({ property_id: '', room_number: '', floor: '', monthly_rent: '', status: 'tersedia', description: '' }); setError(''); setModal(true) }
  const openEdit = (r) => { setEditing(r); setForm({ property_id: r.property_id, room_number: r.room_number, floor: r.floor || '', monthly_rent: r.monthly_rent, status: r.status, description: r.description || '' }); setError(''); setModal(true) }

  const save = async (e) => { e.preventDefault(); setSaving(true); setError(''); try { editing ? await api.put(`/rooms/${editing.id}`, form) : await api.post('/rooms', form); setModal(false); load() } catch (err) { setError(err.response?.data?.message || 'Failed to save.') } finally { setSaving(false) } }
  const del = async (id) => { if (!confirm('Delete this room?')) return; await api.delete(`/rooms/${id}`); load() }

  if (loading) return <Spinner />

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3"><DoorIcon className="w-5 h-5 text-gray-400" /><h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Rooms</h1></div>
          <p className="text-sm text-gray-500 mt-1 ml-8">Manage rooms in each property</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-lg transition-colors">Add Room</button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-100 bg-gray-50/50"><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Room No.</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Property</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Floor</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Monthly Rent</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Status</th><th className="text-right px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-32">Actions</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-sm text-gray-400">No rooms yet</td></tr>}
            {list.map(r => (
              <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3 font-semibold text-gray-900">Room {r.room_number}</td>
                <td className="px-6 py-3 text-gray-600">{r.property?.name}</td>
                <td className="px-6 py-3 text-gray-500">{r.floor || '-'}</td>
                <td className="px-6 py-3 font-medium text-gray-900">{fmt(r.monthly_rent)}</td>
                <td className="px-6 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${ST[r.status] || 'bg-gray-100 text-gray-600'}`}>{r.status}</span></td>
                <td className="px-6 py-3 text-right"><button onClick={() => openEdit(r)} className="text-[13px] font-medium text-gray-600 hover:text-gray-900 mr-4 transition-colors">Edit</button><button onClick={() => del(r.id)} className="text-[13px] font-medium text-gray-400 hover:text-red-600 transition-colors">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100"><h3 className="text-sm font-semibold text-gray-900">{editing ? 'Edit Room' : 'Add Room'}</h3><button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button></div>
            <form onSubmit={save}>
              <div className="p-6 space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-lg">{error}</div>}
                <div className="grid grid-cols-2 gap-4"><div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Property</label><select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.property_id} onChange={e => setForm({ ...form, property_id: e.target.value })} required><option value="">Select</option>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Room Number</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} required placeholder="A1" /></div></div>
                <div className="grid grid-cols-2 gap-4"><div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Floor</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.floor} onChange={e => setForm({ ...form, floor: e.target.value })} placeholder="Floor 1" /></div><div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Monthly Rent (Rp)</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" type="number" min={0} value={form.monthly_rent} onChange={e => setForm({ ...form, monthly_rent: e.target.value })} required placeholder="1500000" /></div></div>
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Status</label><select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{S_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Description</label><textarea className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition resize-none" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Room facilities..." /></div>
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl"><button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900 transition-colors">Cancel</button><button type="submit" disabled={saving} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white text-[13px] font-medium rounded-lg transition-colors">{saving ? 'Saving...' : 'Save'}</button></div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
