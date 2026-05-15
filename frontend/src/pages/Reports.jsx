import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { BillIcon, BuildingIcon, DoorIcon, DocumentIcon, PaymentIcon, UsersIcon } from '../components/Icons'
import api from '../lib/api'

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0)
const pct = (a, b) => b > 0 ? Math.round((a / b) * 100) : 0

function ReportCard({ icon: Icon, label, value, note, color }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-slate-950">{label}</div>
          <div className="mt-1 text-xs font-semibold text-slate-500">{note}</div>
        </div>
      </div>
      <div className="text-3xl font-extrabold text-slate-950">{value}</div>
    </div>
  )
}

export default function Reports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).finally(() => setLoading(false))
  }, [])

  const months = data?.monthly_income?.slice(-6) || []
  const occupancy = pct(data?.occupied_rooms || 0, data?.total_rooms || 0)

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-950">Reports</h1>
        <p className="mt-2 text-sm font-semibold text-slate-500">Ringkasan performa kontrakan, okupansi, dan pembayaran.</p>
      </div>

      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-xl bg-white">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <ReportCard icon={BuildingIcon} label="Properties" value={data?.total_properties || 0} note="Properti terdaftar" color="bg-indigo-100 text-indigo-700" />
            <ReportCard icon={DoorIcon} label="Rooms" value={data?.total_rooms || 0} note={`${data?.available_rooms || 0} tersedia`} color="bg-amber-100 text-amber-700" />
            <ReportCard icon={UsersIcon} label="Occupancy" value={`${occupancy}%`} note={`${data?.occupied_rooms || 0} kamar terisi`} color="bg-emerald-100 text-emerald-700" />
            <ReportCard icon={PaymentIcon} label="Revenue" value={fmt(data?.total_income)} note="Pendapatan terkumpul" color="bg-purple-100 text-purple-700" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
            <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-950">Monthly Revenue</h2>
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">Last 6 months</span>
              </div>
              <div className="flex h-72 items-end gap-5 border-b border-slate-200 px-2">
                {(months.length ? months : [{ month: 'Jan', income: 0 }]).map((m) => {
                  const max = Math.max(...(months.map((x) => x.income) || [1]), 1)
                  return (
                    <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
                      <div className="text-xs font-extrabold text-slate-700">{fmt(m.income)}</div>
                      <div className="w-full max-w-[54px] rounded-t-lg bg-indigo-600" style={{ height: `${Math.max((m.income / max) * 75, 4)}%` }} />
                      <div className="pb-3 text-sm font-bold text-slate-500">{m.month}</div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-lg font-extrabold text-slate-950">Billing Health</h2>
              <div className="space-y-5">
                <div className="flex items-center justify-between rounded-lg bg-amber-50 p-4">
                  <span className="flex items-center gap-3 text-sm font-extrabold text-slate-800"><BillIcon className="h-5 w-5 text-amber-600" /> Pending Bills</span>
                  <span className="text-xl font-extrabold text-slate-950">{data?.pending_bills || 0}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-red-50 p-4">
                  <span className="flex items-center gap-3 text-sm font-extrabold text-slate-800"><DocumentIcon className="h-5 w-5 text-red-600" /> Overdue Bills</span>
                  <span className="text-xl font-extrabold text-slate-950">{data?.overdue_bills || 0}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-4">
                  <span className="flex items-center gap-3 text-sm font-extrabold text-slate-800"><PaymentIcon className="h-5 w-5 text-emerald-600" /> Awaiting Verification</span>
                  <span className="text-xl font-extrabold text-slate-950">{data?.pending_payments || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
