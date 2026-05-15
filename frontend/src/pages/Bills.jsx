import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

const STATUS = {
  lunas: 'bg-emerald-100 text-emerald-700',
  'belum bayar': 'bg-amber-100 text-amber-700',
  terlambat: 'bg-red-100 text-red-700',
}

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const fmtD = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const Spinner = () => (
  <Layout>
    <div className="flex items-center justify-center py-32">
      <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
    </div>
  </Layout>
)

export default function Bills() {
  const { isAdmin } = useAuth()
  const [list, setList] = useState([])
  const [tenants, setTenants] = useState([])
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ tenant_id: '', room_id: '', bill_date: '', due_date: '', amount: '', description: '', status: 'belum bayar' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)

  const load = async () => {
    const [b, t, r] = await Promise.all([
      api.get('/bills'),
      api.get('/tenants').catch(() => ({ data: [] })),
      api.get('/rooms').catch(() => ({ data: [] })),
    ])
    setList(b.data); setTenants(t.data); setRooms(r.data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const openNew = () => { setEditing(null); setForm({ tenant_id: '', room_id: '', bill_date: '', due_date: '', amount: '', description: '', status: 'belum bayar' }); setError(''); setModal(true) }
  const openEdit = (b) => { setEditing(b); setForm({ tenant_id: b.tenant_id, room_id: b.room_id, bill_date: b.bill_date?.slice(0, 10) || '', due_date: b.due_date?.slice(0, 10) || '', amount: b.amount, description: b.description || '', status: b.status }); setError(''); setModal(true) }

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await api.put(`/bills/${editing.id}`, form)
      else await api.post('/bills', form)
      setModal(false); load()
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.') }
    finally { setSaving(false) }
  }

  const del = async (id) => { if (!confirm('Delete this bill?')) return; await api.delete(`/bills/${id}`); load() }

  const generate = async () => {
    setGenerating(true)
    try { const r = await api.post('/bills/generate-monthly'); alert(r.data.message); load() }
    catch { alert('Failed to generate bills.') }
    finally { setGenerating(false) }
  }

  const markOverdue = async () => { const r = await api.post('/bills/mark-overdue'); alert(r.data.message); load() }

  if (loading) return <Spinner />

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Bills</h1>
          <p className="text-sm text-gray-500 mt-1">Manage monthly rental bills</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2 flex-wrap">
            <button onClick={markOverdue} className="px-3 py-1.5 text-[12px] font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md transition-colors">
              Mark Overdue
            </button>
            <button onClick={generate} disabled={generating} className="px-3 py-1.5 text-[12px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors disabled:opacity-50">
              {generating ? 'Generating...' : 'Generate Monthly'}
            </button>
            <button onClick={openNew} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-lg transition-colors">
              Add Bill
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Tenant</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Room</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Description</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Amount</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Due Date</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Status</th>
              {isAdmin && <th className="text-right px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-32">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={isAdmin ? 7 : 6} className="text-center py-12 text-sm text-gray-400">No bills yet</td></tr>
            )}
            {list.map(b => (
              <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3 font-medium text-gray-900">{b.tenant?.name}</td>
                <td className="px-6 py-3 text-gray-500">{b.room?.room_number}</td>
                <td className="px-6 py-3 text-gray-500 max-w-48 truncate">{b.description}</td>
                <td className="px-6 py-3 font-medium text-gray-900">{fmt(b.amount)}</td>
                <td className={`px-6 py-3 ${b.status === 'terlambat' ? 'text-red-600 font-medium' : 'text-gray-500'}`}>{fmtD(b.due_date)}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium ${STATUS[b.status] || 'bg-gray-100 text-gray-600'}`}>
                    {b.status}
                  </span>
                </td>
                {isAdmin && (
                  <td className="px-6 py-3 text-right">
                    <button onClick={() => openEdit(b)} className="text-[13px] font-medium text-gray-600 hover:text-gray-900 mr-4 transition-colors">Edit</button>
                    <button onClick={() => del(b.id)} className="text-[13px] font-medium text-gray-400 hover:text-red-600 transition-colors">Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">{editing ? 'Edit Bill' : 'Add Bill'}</h3>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={save}>
              <div className="p-6 space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-lg">{error}</div>}
                {!editing && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Tenant</label>
                      <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.tenant_id} onChange={e => setForm({ ...form, tenant_id: e.target.value })} required>
                        <option value="">Select</option>
                        {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Room</label>
                      <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })} required>
                        <option value="">Select</option>
                        {rooms.map(r => <option key={r.id} value={r.id}>Room {r.room_number}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Bill Date</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="date" value={form.bill_date} onChange={e => setForm({ ...form, bill_date: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Due Date</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Amount (Rp)</label>
                    <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" type="number" min={0} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Status</label>
                    <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option value="belum bayar">Unpaid</option>
                      <option value="lunas">Paid</option>
                      <option value="terlambat">Overdue</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Description</label>
                  <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Monthly rent May 2026" />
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
