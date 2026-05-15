import Layout from '../components/Layout'
import { BellIcon, SettingsIcon, UsersIcon } from '../components/Icons'
import { useAuth } from '../contexts/AuthContext'

function SettingPanel({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
          <Icon className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-950">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export default function Settings() {
  const { user, isAdmin } = useAuth()

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-950">Settings</h1>
        <p className="mt-2 text-sm font-semibold text-slate-500">Pengaturan akun dan preferensi sistem.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SettingPanel icon={UsersIcon} title="Profile">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Name</span>
              <input readOnly value={user?.name || ''} className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Email</span>
              <input readOnly value={user?.email || ''} className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Role</span>
              <input readOnly value={isAdmin ? 'Administrator' : 'Tenant'} className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none" />
            </label>
          </div>
        </SettingPanel>

        <SettingPanel icon={BellIcon} title="Notifications">
          <div className="space-y-4">
            {[
              ['Payment reminders', 'Kirim pengingat saat tagihan mendekati jatuh tempo.'],
              ['Overdue alerts', 'Tampilkan notifikasi untuk tagihan terlambat.'],
              ['Monthly report', 'Siapkan ringkasan performa bulanan.'],
            ].map(([title, text]) => (
              <label key={title} className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-slate-100 p-4">
                <span>
                  <span className="block text-sm font-extrabold text-slate-950">{title}</span>
                  <span className="mt-1 block text-sm font-medium text-slate-500">{text}</span>
                </span>
                <input type="checkbox" defaultChecked className="h-5 w-5 accent-indigo-600" />
              </label>
            ))}
          </div>
        </SettingPanel>

        <SettingPanel icon={SettingsIcon} title="System Preferences">
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">Currency</span>
              <select className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-100">
                <option>Indonesian Rupiah (IDR)</option>
              </select>
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">Language</span>
              <select className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-100">
                <option>Bahasa Indonesia</option>
                <option>English</option>
              </select>
            </label>
          </div>
          <button className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-indigo-700">Save Preferences</button>
        </SettingPanel>
      </div>
    </Layout>
  )
}
