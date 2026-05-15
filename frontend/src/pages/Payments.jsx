import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { PaymentIcon } from '../components/Icons'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const fmtD = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const METHODS = [
  { value: 'midtrans', label: 'Bayar Online', desc: 'Bank Transfer, QRIS, GoPay, ShopeePay', icon: '💳', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { value: 'transfer', label: 'Bank Transfer (Manual)', desc: 'Transfer manual, perlu verifikasi admin', icon: '🏦', color: 'bg-slate-50 border-slate-200 text-slate-700' },
  { value: 'qris', label: 'QRIS (Manual)', desc: 'Scan QRIS manual, perlu verifikasi admin', icon: '📱', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { value: 'tunai', label: 'Tunai / Cash', desc: 'Bayar langsung ke admin', icon: '💵', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
]

const Spinner = () => (
  <Layout>
    <div className="flex items-center justify-center py-32">
      <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
    </div>
  </Layout>
)

export default function Payments() {
  const { isAdmin } = useAuth()
  const [list, setList] = useState([])
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ bill_id: '', amount: '', payment_method: 'midtrans', notes: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [snapLoading, setSnapLoading] = useState(false)

  const load = async () => {
    const [p, b] = await Promise.all([
      api.get('/payments'),
      api.get('/bills').catch(() => ({ data: [] })),
    ])
    setList(p.data)
    setBills(b.data.filter(x => x.status === 'belum bayar' || x.status === 'terlambat'))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const openPay = () => {
    setForm({ bill_id: '', amount: '', payment_method: 'midtrans', notes: '' })
    setError('')
    setModal(true)
  }

  const handleSnapPay = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSnapLoading(true)
    setError('')
    try {
      if (!window.snap) {
        setError('Midtrans Snap belum siap. Coba refresh halaman atau pilih metode manual.')
        setSaving(false)
        setSnapLoading(false)
        return
      }

      const { data: payment } = await api.post('/payments', { ...form })
      const { data: snap } = await api.post(`/payments/${payment.id}/snap-token`)

      setSnapLoading(false)
      window.snap.pay(snap.snap_token, {
        onSuccess: () => { setModal(false); setSaving(false); load() },
        onPending: () => { setModal(false); setSaving(false); load() },
        onError: () => { setError('Pembayaran gagal. Silakan coba lagi.'); setSaving(false) },
        onClose: () => { load(); setSaving(false) },
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memproses pembayaran.')
      setSaving(false)
      setSnapLoading(false)
    }
  }

  const save = async (e) => {
    e.preventDefault()
    if (form.payment_method === 'midtrans') return handleSnapPay(e)
    setSaving(true)
    setError('')
    try {
      await api.post('/payments', form)
      setModal(false)
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memproses pembayaran.')
    } finally {
      setSaving(false)
    }
  }

  const verify = async (id) => { if (!confirm('Verifikasi pembayaran ini?')) return; await api.post(`/payments/${id}/verify`); load() }
  const del = async (id) => { if (!confirm('Hapus pembayaran ini?')) return; await api.delete(`/payments/${id}`); load() }

  const filtered = filter === 'all' ? list : filter === 'verified' ? list.filter(p => p.verified_at) : list.filter(p => !p.verified_at)

  if (loading) return <Spinner />

  const methodBadge = (method) => {
    const m = (method || '').toLowerCase()
    if (m.includes('gopay')) return 'bg-green-100 text-green-700'
    if (m.includes('shopeepay')) return 'bg-orange-100 text-orange-700'
    if (m.includes('qris')) return 'bg-purple-100 text-purple-700'
    if (m.includes('bank') || m.includes('transfer') || m.includes('mandiri')) return 'bg-blue-100 text-blue-700'
    if (m === 'tunai') return 'bg-emerald-100 text-emerald-700'
    if (m === 'midtrans') return 'bg-indigo-100 text-indigo-700'
    return 'bg-gray-100 text-gray-600'
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Payments</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola dan verifikasi pembayaran sewa</p>
        </div>
        <div className="flex gap-2">
          <select className="px-3 py-2 border border-gray-300 rounded-lg text-[13px] bg-white focus:ring-1 focus:ring-gray-900 outline-none" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">Semua</option>
            <option value="pending">Belum Verifikasi</option>
            <option value="verified">Terverifikasi</option>
          </select>
          <button onClick={openPay} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-[13px] font-medium rounded-lg transition-colors">
            Bayar Tagihan
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Penyewa</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Kamar</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Jumlah</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Metode</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Tanggal</th>
              <th className="text-left px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider">Status</th>
              {isAdmin && <th className="text-right px-6 py-3 text-[11px] font-medium text-gray-400 uppercase tracking-wider w-16">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={isAdmin ? 7 : 6} className="text-center py-12 text-sm text-gray-400">Belum ada pembayaran</td></tr>}
            {filtered.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-6 py-3 font-medium text-gray-900">{p.bill?.tenant?.name}</td>
                <td className="px-6 py-3 text-gray-500">{p.bill?.room?.room_number}</td>
                <td className="px-6 py-3 font-medium text-gray-900">{fmt(p.amount)}</td>
                <td className="px-6 py-3"><span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-medium capitalize ${methodBadge(p.payment_method)}`}>{p.payment_method}</span></td>
                <td className="px-6 py-3 text-gray-500">{fmtD(p.created_at)}</td>
                <td className="px-6 py-3">
                  {p.verified_at
                    ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-100 text-emerald-700">✓ {fmtD(p.verified_at)}</span>
                    : isAdmin
                      ? <button onClick={() => verify(p.id)} className="px-3 py-1.5 text-[12px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors">Verifikasi</button>
                      : <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-amber-100 text-amber-700">Menunggu</span>}
                </td>
                {isAdmin && <td className="px-6 py-3 text-right"><button onClick={() => del(p.id)} className="text-[13px] font-medium text-gray-400 hover:text-red-600 transition-colors">Hapus</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg animate-[fadeIn_0.2s]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">{isAdmin ? 'Catat Pembayaran' : 'Bayar Tagihan'}</h3>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={save}>
              <div className="p-6 space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-[13px] rounded-lg">{error}</div>}

                {/* Bill Selection */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Pilih Tagihan</label>
                  <select className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" value={form.bill_id} onChange={e => {
                    const b = bills.find(x => x.id == e.target.value)
                    setForm({ ...form, bill_id: e.target.value, amount: b?.amount || '' })
                  }} required>
                    <option value="">{bills.length ? 'Pilih tagihan' : 'Tidak ada tagihan belum bayar'}</option>
                    {bills.map(b => <option key={b.id} value={b.id}>{b.tenant?.name} - {b.description} ({fmt(b.amount)})</option>)}
                  </select>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Jumlah (Rp)</label>
                  <input className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition" type="number" min={0} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
                </div>

                {/* Payment Method Cards */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-2">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    {METHODS.map(m => (
                      <button key={m.value} type="button" onClick={() => setForm({ ...form, payment_method: m.value })}
                        className={`text-left p-3 rounded-lg border-2 transition-all ${form.payment_method === m.value ? 'border-gray-900 bg-gray-50 ring-1 ring-gray-900' : 'border-gray-200 hover:border-gray-400'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{m.icon}</span>
                          <span className="text-[13px] font-semibold text-gray-900">{m.label}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 leading-tight">{m.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1.5">Catatan</label>
                  <textarea className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-gray-900 outline-none transition resize-none" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Nomor referensi..." />
                </div>

                {/* Info Box */}
                {form.payment_method === 'midtrans' && (
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                    <p className="text-[12px] font-semibold text-blue-800 mb-1">🔒 Pembayaran Online via Midtrans</p>
                    <p className="text-[11px] text-blue-700 leading-relaxed">Anda akan diarahkan ke halaman pembayaran Midtrans. Pilih Bank Transfer (BCA/BNI/BRI/Mandiri VA), QRIS, GoPay, atau ShopeePay di halaman tersebut. Pembayaran otomatis terverifikasi.</p>
                  </div>
                )}
                {form.payment_method !== 'midtrans' && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                    <p className="text-[12px] text-emerald-700">{isAdmin ? 'Pembayaran yang dicatat admin akan langsung menandai tagihan sebagai lunas.' : 'Pembayaran akan masuk sebagai pending dan perlu diverifikasi admin.'}</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900 transition-colors">Batal</button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white text-[13px] font-medium rounded-lg transition-colors flex items-center gap-2">
                  {saving && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {saving ? (snapLoading ? 'Memuat...' : 'Memproses...') : form.payment_method === 'midtrans' ? '💳 Bayar Online' : isAdmin ? 'Catat Pembayaran' : 'Kirim Pembayaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
