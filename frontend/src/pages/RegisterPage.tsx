import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, Apple } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useSEO } from '@/hooks/useSEO'

export default function RegisterPage() {
  useSEO({ title: 'Daftar Akun Pembeli', description: 'Buat akun BaturGarden untuk memesan buah segar langsung dari kebun.' })

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    address: '',
  })
  const [error, setError] = useState('')
  const { register, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err: any) {
      const errors = err.response?.data?.errors
      if (errors) {
        setError(Object.values(errors).flat().join(' '))
      } else {
        setError(err.response?.data?.message || 'Registrasi gagal. Periksa kembali data Anda.')
      }
    }
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-citrus-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Apple className="h-8 w-8 text-citrus" />
          </div>
          <h1 className="text-2xl font-extrabold text-darkslate">Daftar di BaturGarden</h1>
          <p className="text-gray-500 text-sm mt-1">Nikmati buah segar pilihan & konsultasi AI gratis</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-amber-100 p-8 space-y-4">
          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-darkslate mb-1">Nama Lengkap</label>
            <input name="name" value={form.name} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-darkslate mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-darkslate mb-1">Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} className="input-field" required minLength={8} />
            </div>
            <div>
              <label className="block text-sm font-medium text-darkslate mb-1">Konfirmasi</label>
              <input name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} className="input-field" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-darkslate mb-1">No. Telepon / WA</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="0812..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-darkslate mb-1">Alamat Pengiriman</label>
            <textarea name="address" value={form.address} onChange={handleChange} className="input-field" rows={2} placeholder="Alamat lengkap pengiriman..." />
          </div>

          <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
            {isLoading ? 'Memproses...' : <><UserPlus size={18} /> Daftar Akun</>}
          </button>

          <p className="text-center text-sm text-gray-500">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-citrus font-semibold hover:underline">
              Masuk
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
