import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import {
  BuildingIcon, DoorIcon, UsersIcon, BillIcon, PaymentIcon, SearchIcon,
  BellIcon, DocumentIcon, EnvelopeIcon
} from '../components/Icons'
import loginHero from '../assets/login-hero.png'
import api from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0)
const shortMoney = (n) => `${Number(n || 0) / 1000000}M`.replace('.0', '')
const pct = (a, b) => b > 0 ? Math.round((a / b) * 100) : 0

const demoMonths = [
  { month: 'Dec', income: 2400000 },
  { month: 'Jan', income: 3100000 },
  { month: 'Feb', income: 2800000 },
  { month: 'Mar', income: 4600000 },
  { month: 'Apr', income: 5800000 },
  { month: 'May', income: 3200000 },
]

function Spinner() {
  return (
    <Layout>
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
      </div>
    </Layout>
  )
}

function TopBar({ user, isAdmin }) {
  const name = isAdmin ? 'Administrator' : user?.name || 'Penyewa'
  const initials = name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="relative z-10 mb-16 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-normal text-slate-950 sm:text-[26px]">Good morning, {name}</h1>
        <p className="mt-3 text-base font-semibold text-slate-800">Here's what's happening with your properties today.</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative hidden min-w-[320px] rounded-xl bg-white shadow-xl shadow-slate-950/10 md:block">
          <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <input className="h-14 w-full rounded-xl border border-white/70 bg-white py-0 pl-12 pr-20 text-sm font-semibold text-slate-700 outline-none placeholder:text-slate-500 focus:ring-4 focus:ring-indigo-100" placeholder="Search anything..." />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">Ctrl + K</span>
        </div>
        <button className="relative flex h-14 w-14 items-center justify-center rounded-xl bg-white text-slate-600 shadow-xl shadow-slate-950/10 transition hover:text-indigo-700">
          <BellIcon className="h-6 w-6" />
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">5</span>
        </button>
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-base font-extrabold text-indigo-700 shadow-xl shadow-slate-950/10">{initials}</div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, title, value, caption, badge, tone = 'indigo', actionTo }) {
  const tones = {
    indigo: 'bg-indigo-100 text-indigo-700',
    amber: 'bg-amber-100 text-amber-600',
    purple: 'bg-purple-100 text-purple-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-600',
  }

  return (
    <div className="rounded-xl border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-950/10 backdrop-blur">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tones[tone]}`}>
            <Icon className="h-6 w-6" />
          </div>
          <h3 className="text-base font-extrabold text-slate-950">{title}</h3>
        </div>
        {badge && <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{badge}</span>}
      </div>
      <div className="text-3xl font-extrabold tracking-normal text-slate-950">{value}</div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{caption}</p>
        {actionTo && <Link to={actionTo} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100">View all</Link>}
      </div>
    </div>
  )
}

function OccupancyCard({ occupied, available, total }) {
  const value = pct(occupied, total)
  const r = 43
  const c = 2 * Math.PI * r

  return (
    <div className="flex items-center justify-center gap-8 rounded-xl border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-950/10 backdrop-blur">
      <div className="relative h-32 w-32">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="9" className="text-slate-100" />
          <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} className="text-teal-500" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-slate-950">{value}%</span>
          <span className="text-xs font-bold text-slate-700">Occupied</span>
        </div>
      </div>
      <div className="space-y-5 text-sm font-extrabold text-slate-950">
        <div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-teal-500" /> {occupied} Occupied</div>
        <div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-slate-200" /> {available} Available</div>
      </div>
    </div>
  )
}

function RevenueChart({ months }) {
  const items = months?.length ? months.slice(-6) : demoMonths
  const max = Math.max(...items.map((x) => x.income), 6000000)

  return (
    <div className="rounded-xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-950/10 backdrop-blur lg:col-span-5">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-950">Revenue - Last 6 Months</h2>
        <button className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700">Monthly</button>
      </div>
      <div className="grid h-64 grid-cols-[34px_1fr] gap-4">
        <div className="flex flex-col justify-between pb-7 text-xs font-bold text-slate-500">
          <span>8M</span><span>6M</span><span>4M</span><span>2M</span><span>0</span>
        </div>
        <div className="relative flex items-end justify-around gap-4 border-b border-slate-200">
          {items.map((item) => (
            <div key={item.month} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
              <div className="text-sm font-extrabold text-slate-950">{shortMoney(item.income)}</div>
              <div className="w-full max-w-[40px] rounded-t bg-indigo-600" style={{ height: `${Math.max((item.income / max) * 78, 5)}%` }} />
              <div className="text-xs font-bold text-slate-600">{item.month}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProgressLine({ icon: Icon, label, value, color }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm font-extrabold text-slate-950">
        <span className="flex items-center gap-3"><Icon className={`h-5 w-5 ${color.text}`} /> {label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color.bg}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function QuickSummary({ occupancy, overdueRate }) {
  return (
    <div className="rounded-xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-950/10 backdrop-blur lg:col-span-3">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-950">Quick Summary</h2>
        <Link to="/reports" className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">View Report</Link>
      </div>
      <div className="space-y-8">
        <ProgressLine icon={PaymentIcon} label="Occupancy Rate" value={occupancy} color={{ text: 'text-emerald-600', bg: 'bg-emerald-400' }} />
        <ProgressLine icon={BillIcon} label="Collection Rate" value={85} color={{ text: 'text-blue-600', bg: 'bg-blue-500' }} />
        <ProgressLine icon={DocumentIcon} label="Overdue Rate" value={overdueRate} color={{ text: 'text-red-500', bg: 'bg-red-500' }} />
      </div>
    </div>
  )
}

function RecentOverdue({ bills }) {
  const fallback = [
    { id: 'demo-1', tenant: { name: 'John Smith' }, room: { room_number: '101' }, amount: 750000, days: 5 },
    { id: 'demo-2', tenant: { name: 'Maria Brown' }, room: { room_number: '203' }, amount: 650000, days: 2 },
  ]
  const items = bills?.length ? bills : fallback

  return (
    <div className="rounded-xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-950/10 backdrop-blur lg:col-span-3">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-950">Recent Overdue Bills</h2>
        <Link to="/bills" className="text-sm font-bold text-indigo-700">View All</Link>
      </div>
      <div className="space-y-7">
        {items.slice(0, 3).map((bill) => {
          const name = bill.tenant?.name || 'Unknown'
          const initials = name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()
          return (
            <div key={bill.id} className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-700">{initials}</div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-slate-950">{name}</div>
                  <div className="mt-1 text-sm font-medium text-slate-600">Room {bill.room?.room_number || bill.tenant?.room?.room_number || '-'}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-slate-950">{fmt(bill.amount)}</div>
                <div className="mt-2 rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-600">{bill.days || 3} days overdue</div>
              </div>
            </div>
          )
        })}
      </div>
      <Link to="/bills" className="mt-8 flex h-12 items-center justify-center rounded-lg bg-slate-100 text-sm font-extrabold text-slate-700 transition hover:bg-slate-200">View All Overdue Bills</Link>
    </div>
  )
}

function AdminDashboard({ data }) {
  const totalRooms = data?.total_rooms || 0
  const occupied = data?.occupied_rooms || 0
  const available = data?.available_rooms || 0
  const occupancy = pct(occupied, totalRooms)
  const overdueRate = data?.pending_bills ? Math.min(Math.round(((data?.overdue_bills || 0) / data.pending_bills) * 100), 100) : 15

  return (
    <div className="relative -m-5 min-h-screen overflow-hidden p-5 sm:-m-7 sm:p-7 lg:-m-8 lg:p-8">
      <img src={loginHero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-100" />
      <div className="absolute inset-0 bg-white/20" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/18 to-white/8" />
      <TopBar user={data?.user} isAdmin />

      {!data && (
        <div className="relative z-10 mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-700">
          Data dashboard belum termuat. Pastikan server backend aktif.
        </div>
      )}

      <div className="relative z-10 grid grid-cols-1 gap-6 xl:grid-cols-4">
        <StatCard icon={BuildingIcon} title="Total Properties" value={data?.total_properties || 0} caption="All registered properties" tone="indigo" />
        <StatCard icon={DoorIcon} title="Total Rooms" value={totalRooms} caption={`${available} available / ${occupied} occupied`} badge={`${available} available`} tone="amber" />
        <StatCard icon={UsersIcon} title="Active Tenants" value={data?.active_tenants || 0} caption="Total active tenants" tone="purple" />
        <StatCard icon={PaymentIcon} title="Total Revenue" value={fmt(data?.total_income)} caption="Total income collected" tone="emerald" />

        <StatCard icon={DocumentIcon} title="Pending Bills" value={data?.pending_bills || 0} caption="Bills waiting for payment" tone="red" actionTo="/bills" />
        <StatCard icon={DocumentIcon} title="Overdue Bills" value={data?.overdue_bills || 0} caption="Total overdue amount" tone="red" actionTo="/bills" />
        <StatCard icon={EnvelopeIcon} title="Awaiting Verification" value={data?.pending_payments || 0} caption="New payment submissions" tone="amber" actionTo="/payments" />
        <OccupancyCard occupied={occupied} available={available} total={totalRooms} />

        <div className="grid grid-cols-1 gap-6 xl:col-span-4 lg:grid-cols-8">
          <RevenueChart months={data?.monthly_income} />
          <QuickSummary occupancy={occupancy} overdueRate={overdueRate} />
          <RecentOverdue bills={data?.recent_overdue_bills} />
        </div>
      </div>
    </div>
  )
}

function TenantDashboard({ data }) {
  const tenant = data?.tenant

  return (
    <div className="relative -m-5 min-h-screen overflow-hidden p-5 sm:-m-7 sm:p-7 lg:-m-8 lg:p-8">
      <img src={loginHero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-100" />
      <div className="absolute inset-0 bg-white/20" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/18 to-white/8" />
      <div className="relative z-10 space-y-6">
      <TopBar user={tenant || data?.user} isAdmin={false} />
      {!tenant && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/95 p-5 text-sm font-semibold text-amber-700 shadow-xl shadow-slate-950/10 backdrop-blur">
          Data penyewa belum ditemukan. Hubungi administrator untuk menghubungkan akun dengan kamar.
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatCard icon={BillIcon} title="Unpaid Bills" value={data?.unpaid_bills || 0} caption="Tagihan belum lunas" tone="amber" actionTo="/bills" />
        <StatCard icon={DocumentIcon} title="Overdue Bills" value={data?.overdue_bills || 0} caption="Tagihan terlambat" tone="red" actionTo="/bills" />
        <StatCard icon={PaymentIcon} title="Total Paid" value={fmt(data?.total_paid)} caption="Total pembayaran terverifikasi" tone="emerald" actionTo="/payments" />
      </div>
      <div className="rounded-xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-950/10 backdrop-blur">
        <h2 className="mb-6 text-lg font-extrabold text-slate-950">Room Information</h2>
        <div className="grid gap-5 sm:grid-cols-4">
          {[
            ['Room', tenant?.room?.room_number || '-'],
            ['Property', tenant?.room?.property?.name || '-'],
            ['Floor', tenant?.room?.floor || '-'],
            ['Monthly Rent', fmt(tenant?.room?.monthly_rent)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-slate-50 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</div>
              <div className="mt-2 text-sm font-extrabold text-slate-950">{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/70 bg-white/95 p-6 shadow-xl shadow-slate-950/10 backdrop-blur">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-950">Recent Bills</h2>
          <Link to="/bills" className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">View all</Link>
        </div>
        <div className="overflow-hidden rounded-lg border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-slate-500">Description</th>
                <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-slate-500">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-extrabold uppercase tracking-wide text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {!data?.recent_bills?.length && (
                <tr><td colSpan={3} className="px-5 py-8 text-center text-sm font-semibold text-slate-400">No bills yet</td></tr>
              )}
              {data?.recent_bills?.slice(0, 5).map((bill) => (
                <tr key={bill.id}>
                  <td className="px-5 py-4 font-bold text-slate-800">{bill.description}</td>
                  <td className="px-5 py-4 font-extrabold text-slate-950">{fmt(bill.amount)}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-md px-2 py-1 text-xs font-bold ${bill.status === 'lunas' ? 'bg-emerald-100 text-emerald-700' : bill.status === 'terlambat' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {bill.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { isAdmin, user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard')
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  const withUser = useMemo(() => data ? { ...data, user } : null, [data, user])

  if (loading) return <Spinner />

  return (
    <Layout>
      {isAdmin ? <AdminDashboard data={withUser} /> : <TenantDashboard data={withUser} />}
    </Layout>
  )
}
