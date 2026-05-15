import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import loginHero from '../assets/login-hero.png'
import { useAuth } from '../contexts/AuthContext'
import api from '../lib/api'

function MailIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.75 7.5l7.5 5.25a1.5 1.5 0 001.5 0l7.5-5.25M5.25 18.75h13.5a1.5 1.5 0 001.5-1.5V6.75a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v10.5a1.5 1.5 0 001.5 1.5z" />
    </svg>
  )
}

function LockIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16.5 10.5V7.875a4.5 4.5 0 00-9 0V10.5m-.75 0h10.5a1.5 1.5 0 011.5 1.5v6.75a1.5 1.5 0 01-1.5 1.5H6.75a1.5 1.5 0 01-1.5-1.5V12a1.5 1.5 0 011.5-1.5z" />
    </svg>
  )
}

function EyeIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12 18 18.75 12 18.75 2.25 12 2.25 12z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15.25a3.25 3.25 0 100-6.5 3.25 3.25 0 000 6.5z" />
    </svg>
  )
}

function UserPlusIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 19.5a6 6 0 00-12 0M9 11.25a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5zM18 8.25v6M21 11.25h-6" />
    </svg>
  )
}

function ShieldIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 3.75l7.5 2.75v5.8c0 4.4-3.1 7.45-7.5 8.7-4.4-1.25-7.5-4.3-7.5-8.7V6.5L12 3.75z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.75 12.25l1.5 1.5 3-3.25" />
    </svg>
  )
}

function ChartIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4.5 19.5h15M7.5 16.5v-5.25M12 16.5v-9M16.5 16.5v-3.75M7.5 11.25l4.5-4.5 4.5 3" />
    </svg>
  )
}

function PhoneIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.25 2.75h7.5a1.5 1.5 0 011.5 1.5v15.5a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.25a1.5 1.5 0 011.5-1.5zM10.5 18.25h3" />
    </svg>
  )
}

const highlights = [
  { icon: ShieldIcon, title: 'Data Aman', text: 'Keamanan data terjamin' },
  { icon: ChartIcon, title: 'Laporan Lengkap', text: 'Laporan keuangan otomatis' },
  { icon: PhoneIcon, title: 'Akses Mudah', text: 'Akses kapan saja di mana saja' },
]

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submitLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/login', { email: form.email, password: form.password })
      login(data.user, data.token)
      navigate('/dashboard')
    } catch {
      setError('Email atau password tidak valid.')
      setLoading(false)
    }
  }

  const submitRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/register', form)
      login(data.user, data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal.')
      setLoading(false)
    }
  }

  const submit = isRegister ? submitRegister : submitLogin

  return (
    <main className="min-h-screen bg-slate-900 px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div
        className="fixed inset-0 bg-cover bg-center blur-xl scale-105 opacity-55"
        style={{ backgroundImage: `url(${loginHero})` }}
        aria-hidden="true"
      />
      <div className="fixed inset-0 bg-slate-950/40" aria-hidden="true" />

      <section className="relative mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[1480px] overflow-hidden rounded-[22px] border border-white/35 bg-white shadow-2xl shadow-slate-950/35">
        <aside className="relative hidden min-h-[720px] flex-1 overflow-hidden lg:block">
          <img src={loginHero} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/65 via-slate-950/22 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/62 via-transparent to-slate-950/15" />

          <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
            <div className="flex items-center gap-4">
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-indigo-700 text-xl font-bold text-white shadow-lg shadow-indigo-950/35">
                KK
              </div>
              <div>
                <p className="text-lg font-bold text-white">Kontrakan</p>
                <p className="text-sm font-medium text-white/85">Management System</p>
              </div>
            </div>

            <div className="max-w-[580px] pb-24">
              <h1 className="text-5xl font-extrabold leading-[1.08] tracking-normal text-white xl:text-6xl">
                Kelola kontrakan jadi lebih mudah.
              </h1>
              <p className="mt-7 max-w-[520px] text-lg font-medium leading-8 text-white/90">
                Kelola data properti, penyewa, tagihan, dan pembayaran dalam satu sistem yang terintegrasi.
              </p>
            </div>

            <div className="grid max-w-[670px] grid-cols-3 gap-5 rounded-2xl border border-white/20 bg-white/14 p-5 text-white shadow-2xl shadow-slate-950/25 backdrop-blur-md">
              {highlights.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex min-w-0 items-center gap-4">
                  <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl bg-white/18 text-white shadow-lg shadow-slate-950/20">
                    <Icon />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-white/78">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex w-full items-center justify-center bg-white px-5 py-10 sm:px-8 lg:w-[38%] lg:min-w-[520px] lg:px-14 xl:px-20">
          <div className="w-full max-w-[420px]">
            <div className="mb-9 lg:hidden">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-700 text-base font-bold text-white">KK</div>
                <div>
                  <p className="font-bold text-slate-950">Kontrakan</p>
                  <p className="text-sm text-slate-500">Management System</p>
                </div>
              </div>
              <h1 className="text-3xl font-extrabold leading-tight text-slate-950">Kelola kontrakan jadi lebih mudah.</h1>
            </div>

            <div className="mb-10">
              <h2 className="text-3xl font-extrabold tracking-normal text-slate-950">
                {isRegister ? 'Daftar sebagai penyewa' : 'Selamat datang kembali'}
              </h2>
              <p className="mt-3 text-base leading-7 text-slate-500">
                {isRegister ? 'Buat akun penyewa untuk melihat tagihan dan pembayaran.' : 'Silakan masuk untuk melanjutkan ke dashboard'}
              </p>
            </div>

            {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>}

            <form onSubmit={submit} className="space-y-6">
              {isRegister && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">Nama lengkap</label>
                  <input
                    name="name"
                    type="text"
                    className="h-14 w-full rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    placeholder="Nama penyewa"
                    value={form.name}
                    onChange={handle}
                    required
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">Email</label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    className="h-14 w-full rounded-xl border border-slate-200 py-0 pl-[52px] pr-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    placeholder="admin@kontrakan.com"
                    value={form.email}
                    onChange={handle}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">Password</label>
                <div className="relative">
                  <LockIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="h-14 w-full rounded-xl border border-slate-200 py-0 pl-[52px] pr-12 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    placeholder="Masukkan password"
                    value={form.password}
                    onChange={handle}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-slate-400 transition hover:text-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    <EyeIcon />
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-800">Konfirmasi password</label>
                  <input
                    name="password_confirmation"
                    type={showPassword ? 'text' : 'password'}
                    className="h-14 w-full rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                    placeholder="Ulangi password"
                    value={form.password_confirmation}
                    onChange={handle}
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}

              {!isRegister && (
                <div className="flex items-center justify-between gap-4 text-sm">
                  <label className="flex cursor-pointer items-center gap-3 font-medium text-slate-600">
                    <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-slate-300 accent-indigo-600" />
                    Ingat saya
                  </label>
                  <button type="button" className="font-semibold text-indigo-600 transition hover:text-indigo-800">
                    Lupa password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-14 w-full rounded-xl bg-indigo-600 text-base font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
              >
                {loading ? 'Memproses...' : isRegister ? 'Buat Akun' : 'Masuk'}
              </button>
            </form>

            <div className="my-8 flex items-center gap-5">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm font-medium text-slate-400">atau</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-indigo-200 bg-white text-base font-bold text-indigo-800 transition hover:border-indigo-300 hover:bg-indigo-50"
            >
              <UserPlusIcon />
              {isRegister ? 'Kembali ke login' : 'Daftar sebagai penyewa'}
            </button>

            {!isRegister && (
              <p className="mt-8 text-center text-sm font-medium text-indigo-400">
                Demo: <span className="font-bold">admin@kontrakan.com</span> / <span className="font-bold">password</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
