import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { BuildingIcon } from '../components/Icons'
import api from '../lib/api'

const Spinner = () => (<Layout><div className="flex items-center justify-center py-32"><div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" /></div></Layout>)

export default function Properties() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', address: '', description: '', total_rooms: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = () => api.get('/properties').then(r => setList(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm({ name: '', address: '', description: '', total_rooms: '' }); setError(''); setModal(true) }
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name, address: p.address, description: p.description || '', total_rooms: p.total_rooms }); setError(''); setModal(true) }

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try { editing ? await api.put(`/properties/${editing.id}`, form) : await api.post('/properties', form); setModal(false); load() }
    catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const del = async (id) => { if (!confirm('Delete this property?')) return; await api.delete(`/properties/${id}`); load() }

  if (loading) return <Spinner />

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3"><BuildingIcon className="w-5 h-5 text-gray-400" /><h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Properties</h1></div>
          <p className="text-sm text-gray-500 mt-1 ml-8">Manage rental property listings</p>
        </div>
        <button onClick={openNew} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-lg transition-colors">Add Property</button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-100 bg-gray-50/50"><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-10">#</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Name</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Address</th><th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Rooms</th><th className="text-right px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-32">Actions</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-sm text-gray-400">No properties yet</td></tr>}
            {list.map((p, i) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3 text-gray-400 text-[13px]">{i + 1}</td>
                <td className="px-6 py-3 font-medium text-gray-900">{p.name}</td>
                <td className="px-6 py-3 text-gray-500 max-w-xs truncate">{p.address}</td>
                <td className="px-6 py-3"><span className="inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-600">{p.total_rooms} rooms</span></td>
                <td className="px-6 py-3 text-right"><button onClick={() => openEdit(p)} className="text-[13px] font-medium text-gray-600 hover:text-gray-900 mr-4 transition-colors">Edit</button><button onClick={() => del(p.id)} className="text-[13px] font-medium text-gray-400 hover:text-red-600 transition-colors">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100"><h3 className="text-sm font-semibold text-gray-900">{editing ? 'Edit Property' : 'Add Property'}</h3><button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button></div>
            <form onSubmit={save}>
              <div className="p-6 space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-lg">{error}</div>}
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Property Name</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Kontrakan Indah Jaya" /></div>
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Address</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required placeholder="Jl. Mawar No. 12..." /></div>
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Description</label><textarea className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Property description..." /></div>
                <div><label className="block text-[13px] font-medium text-gray-700 mb-1.5">Total Rooms</label><input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" type="number" min={1} value={form.total_rooms} onChange={e => setForm({ ...form, total_rooms: e.target.value })} required placeholder="6" /></div>
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl"><button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900 transition-colors">Cancel</button><button type="submit" disabled={saving} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white text-[13px] font-medium rounded-lg transition-colors">{saving ? 'Saving...' : 'Save'}</button></div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
