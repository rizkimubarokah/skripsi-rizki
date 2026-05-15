import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import api from '../lib/api'

const STATUS = {
  aktif: 'bg-emerald-100 text-emerald-700',
  'tidak aktif': 'bg-gray-100 text-gray-600',
}

const fmt = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const Spinner = () => (
  <Layout>
    <div className="flex items-center justify-center py-32">
      <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
    </div>
  </Layout>
)

export default function Tenants() {
  const [list, setList] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ room_id: '', name: '', phone: '', ktp_number: '', email: '', move_in_date: '', move_out_date: '', status: 'aktif', notes: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    const [t, r] = await Promise.all([api.get('/tenants'), api.get('/rooms')])
    setList(t.data); setRooms(r.data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm({ room_id: '', name: '', phone: '', ktp_number: '', email: '', move_in_date: '', move_out_date: '', status: 'aktif', notes: '' }); setError(''); setModal(true) }
  const openEdit = (t) => {
    setEditing(t)
    setForm({ room_id: t.room_id || '', name: t.name, phone: t.phone || '', ktp_number: t.ktp_number || '', email: t.email || '', move_in_date: t.move_in_date?.slice(0, 10) || '', move_out_date: t.move_out_date?.slice(0, 10) || '', status: t.status, notes: t.notes || '' })
    setError(''); setModal(true)
  }

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      const payload = { ...form, move_out_date: form.move_out_date || null }
      if (editing) await api.put(`/tenants/${editing.id}`, payload)
      else await api.post('/tenants', payload)
      setModal(false); load()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const del = async (id) => { if (!confirm('Delete this tenant?')) return; await api.delete(`/tenants/${id}`); load() }

  const availRooms = rooms.filter(r => r.status === 'tersedia' || (editing && r.id === editing.room_id))

  if (loading) return <Spinner />

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Tenants</h1>
          <p className="text-sm text-gray-500 mt-1">Manage tenant records</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-lg transition-colors">
          Add Tenant
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Name</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Room</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Phone</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Move In</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Status</th>
              <th className="text-right px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-sm text-gray-400">No tenants yet</td></tr>
            )}
            {list.map(t => (
              <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3">
                  <div className="font-medium text-gray-900">{t.name}</div>
                  <div className="text-[12px] text-gray-400">{t.email}</div>
                </td>
                <td className="px-6 py-3 text-gray-600">
                  {t.room ? `${t.room.room_number} - ${t.room.property?.name}` : <span className="text-gray-400">-</span>}
                </td>
                <td className="px-6 py-3 text-gray-500">{t.phone || '-'}</td>
                <td className="px-6 py-3 text-gray-500">{fmt(t.move_in_date)}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${STATUS[t.status] || 'bg-gray-100 text-gray-600'}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-6 py-3 text-right">
                  <button onClick={() => openEdit(t)} className="text-[13px] font-medium text-gray-600 hover:text-gray-900 mr-4 transition-colors">Edit</button>
                  <button onClick={() => del(t.id)} className="text-[13px] font-medium text-gray-400 hover:text-red-600 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">{editing ? 'Edit Tenant' : 'Add Tenant'}</h3>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={save}>
              <div className="p-6 space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-lg">{error}</div>}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Full Name</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Budi Santoso" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Phone</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="081234567890" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Email</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="budi@email.com" />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">KTP Number</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.ktp_number} onChange={e => setForm({ ...form, ktp_number: e.target.value })} placeholder="3171..." />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Room</label>
                  <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })}>
                    <option value="">Select Room</option>
                    {availRooms.map(r => <option key={r.id} value={r.id}>Room {r.room_number} - {r.property?.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Move In Date</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="date" value={form.move_in_date} onChange={e => setForm({ ...form, move_in_date: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Move Out Date</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="date" value={form.move_out_date} onChange={e => setForm({ ...form, move_out_date: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Status</label>
                  <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="aktif">Active</option>
                    <option value="tidak aktif">Inactive</option>
                    <option value="tidak aktif">Moved Out</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Notes</label>
                  <textarea className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition resize-none" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes..." />
                </div>
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white text-[13px] font-medium rounded-lg transition-colors">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
