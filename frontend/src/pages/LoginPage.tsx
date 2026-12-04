import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, Apple } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useSEO } from '@/hooks/useSEO'

export default function LoginPage() {
  useSEO({ title: 'Masuk Akun', description: 'Masuk ke akun BaturGarden Anda sebagai pembeli atau admin.' })

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const user = await login(email, password)
      navigate(user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err: any) {
      const msg = err.response?.data?.errors?.email?.[0] || err.response?.data?.message || 'Email atau password salah.'
      setError(msg)
    }
  }

  const fillDemo = (role: 'admin' | 'buyer') => {
    setEmail(role === 'admin' ? 'admin@baturgarden.test' : 'kadek@example.com')
    setPassword('password123')
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-citrus-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Apple className="h-8 w-8 text-citrus" />
          </div>
          <h1 className="text-2xl font-extrabold text-darkslate">Masuk ke BaturGarden</h1>
          <p className="text-gray-500 text-sm mt-1">Kelola pesanan & konsultasi AI Anda</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-amber-100 p-8 space-y-5">
          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-darkslate mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="email@contoh.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-darkslate mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? 'Memproses...' : <><LogIn size={18} /> Masuk</>}
          </button>

          <p className="text-center text-sm text-gray-500">
            Belum punya akun?{' '}
            <Link to="/register" className="text-citrus font-semibold hover:underline">
              Daftar Sekarang
            </Link>
          </p>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-center text-gray-400 mb-2">Isi cepat akun demo (Seeder):</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('buyer')}
                className="text-xs bg-leaf-50 hover:bg-leaf-100 text-leaf-700 font-medium py-2 px-3 rounded-xl transition"
              >
                🛒 Demo Buyer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="text-xs bg-citrus-50 hover:bg-citrus-100 text-citrus-700 font-medium py-2 px-3 rounded-xl transition"
              >
                🛡️ Demo Admin
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
