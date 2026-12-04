import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { BarChart3, Package, ShoppingBag, Users, Tags, LogOut, Apple, Home } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import ToastContainer from '@/components/ui/ToastContainer'

const sidebarLinks = [
  { to: '/admin', icon: BarChart3, label: 'Analytics Overview', end: true },
  { to: '/admin/products', icon: Package, label: 'Produk Buah' },
  { to: '/admin/categories', icon: Tags, label: 'Kategori & Varietas' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Pesanan' },
  { to: '/admin/users', icon: Users, label: 'Pengguna' },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-darkslate text-gray-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-citrus/20 rounded-xl flex items-center justify-center">
              <Apple className="h-6 w-6 text-citrus" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">BaturGarden</h2>
              <p className="text-xs text-citrus-300 font-medium">Admin Backoffice</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-citrus text-white shadow-lg shadow-citrus/20'
                    : 'text-gray-400 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              <link.icon size={19} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link to="/" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition px-3 py-2 rounded-xl hover:bg-slate-800">
            <Home size={17} /> Lihat Toko
          </Link>
          <div className="flex items-center justify-between px-3 py-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
            </div>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-400 transition p-1" title="Logout">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
      <ToastContainer />
    </div>
  )
}
