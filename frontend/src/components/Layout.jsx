import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-[1440px] p-5 sm:p-7 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
