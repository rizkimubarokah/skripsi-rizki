import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  DashboardIcon, BuildingIcon, DoorIcon, UsersIcon, BillIcon, PaymentIcon,
  DocumentIcon, SettingsIcon
} from './Icons'
import api from '../lib/api'

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/properties', label: 'Properties', Icon: BuildingIcon },
  { to: '/rooms', label: 'Rooms', Icon: DoorIcon },
  { to: '/tenants', label: 'Tenants', Icon: UsersIcon },
  { to: '/bills', label: 'Bills', Icon: BillIcon },
  { to: '/payments', label: 'Payments', Icon: PaymentIcon },
  { to: '/reports', label: 'Reports', Icon: DocumentIcon },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
]

const tenantLinks = [
  { to: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { to: '/bills', label: 'My Bills', Icon: BillIcon },
  { to: '/payments', label: 'Payments', Icon: PaymentIcon },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
]

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await api.post('/logout') } catch {}
    logout()
    navigate('/login')
  }

  const links = isAdmin ? adminLinks : tenantLinks
  const initials = (user?.name || 'Administrator').split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()

  return (
    <aside className="hidden h-screen w-[238px] shrink-0 flex-col border-r border-slate-100 bg-white/95 px-6 py-8 text-slate-600 shadow-[10px_0_35px_rgba(15,23,42,0.04)] backdrop-blur md:flex">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-700 text-sm font-bold text-white shadow-lg shadow-indigo-700/20">
          KK
        </div>
        <div className="leading-tight">
          <div className="text-sm font-extrabold text-slate-950">Kontrakan</div>
          <div className="mt-1 text-xs font-medium text-slate-500">Management System</div>
        </div>
      </div>

      <nav className="flex-1 space-y-3 overflow-y-auto py-7">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-lg px-3 py-3 text-sm font-bold transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-700'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 pt-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-700">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-extrabold text-slate-950">{user?.name || 'Administrator'}</div>
            <div className="truncate text-xs font-medium text-slate-500">{user?.email || (isAdmin ? 'admin@kontrakan.com' : 'tenant@kontrakan.com')}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-bold text-slate-600 transition hover:bg-red-50 hover:text-red-600">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 12h8.25m0 0l-2.625-2.625M20.25 12l-2.625 2.625" />
          </svg>
          Sign out
        </button>
      </div>
    </aside>
  )
}
