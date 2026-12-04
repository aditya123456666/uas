import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, Menu, X, LogOut, LayoutDashboard, Apple } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCartStore } from '@/stores/useCartStore'
import CartDrawer from '@/components/ui/CartDrawer'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const itemCount = useCartStore((s) => s.getItemCount())
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <>
      <nav className="bg-white/90 backdrop-blur-lg border-b border-amber-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-citrus-100 rounded-xl flex items-center justify-center">
                <Apple className="h-5 w-5 text-citrus" />
              </div>
              <span className="text-xl font-extrabold text-darkslate tracking-tight">
                Batur<span className="text-citrus">Garden</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-slate-600 hover:text-citrus font-medium transition text-sm">
                Beranda
              </Link>
              <Link to="/catalog" className="text-slate-600 hover:text-citrus font-medium transition text-sm">
                Katalog Buah
              </Link>

              <button
                onClick={() => setCartOpen(true)}
                className="relative text-slate-600 hover:text-citrus transition p-1.5 rounded-xl hover:bg-citrus-50"
                title="Keranjang Belanja"
              >
                <ShoppingCart size={21} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-citrus text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>

              {user ? (
                <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                  <Link
                    to={user.role === 'admin' ? '/admin' : '/dashboard'}
                    className="text-leaf hover:text-leaf-600 font-semibold transition flex items-center gap-1.5 text-sm bg-leaf-50 px-3 py-1.5 rounded-xl"
                  >
                    <LayoutDashboard size={16} />
                    {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
                  </Link>

                  <div className="flex items-center gap-2">
                    <User size={17} className="text-gray-400" />
                    <span className="text-sm font-medium text-darkslate">{user.name}</span>
                    <button
                      onClick={handleLogout}
                      className="text-gray-400 hover:text-red-500 transition p-1"
                      title="Keluar"
                    >
                      <LogOut size={17} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 pl-4 border-l border-gray-200">
                  <Link to="/login" className="btn-outline text-sm py-1.5 px-4">
                    Masuk
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Daftar
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile buttons */}
            <div className="flex items-center gap-3 md:hidden">
              <button onClick={() => setCartOpen(true)} className="relative text-darkslate p-1">
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-citrus text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>
              <button className="text-darkslate" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-amber-100 bg-white px-4 py-4 space-y-3">
            <Link to="/" className="block text-darkslate font-medium" onClick={() => setMobileOpen(false)}>
              Beranda
            </Link>
            <Link to="/catalog" className="block text-darkslate font-medium" onClick={() => setMobileOpen(false)}>
              Katalog Buah
            </Link>
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="block text-leaf font-semibold"
                  onClick={() => setMobileOpen(false)}
                >
                  {user.role === 'admin' ? 'Admin Panel' : 'Dashboard Pembeli'}
                </Link>
                <button
                  onClick={() => {
                    handleLogout()
                    setMobileOpen(false)
                  }}
                  className="block text-red-500 font-medium"
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link to="/login" className="btn-outline text-sm py-2 px-4 flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Masuk
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4 flex-1 text-center" onClick={() => setMobileOpen(false)}>
                  Daftar
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
