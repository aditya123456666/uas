import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, CreditCard, Truck, Banknote } from 'lucide-react'
import { useCartStore } from '@/stores/useCartStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { useToastStore } from '@/stores/useToastStore'
import api from '@/services/api'
import { useSEO } from '@/hooks/useSEO'

export default function CheckoutPage() {
  useSEO({ title: 'Checkout Pesanan', description: 'Selesaikan pembelian buah segar Anda di BaturGarden.' })

  const { items, getTotal, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const showToast = useToastStore((s) => s.show)
  const navigate = useNavigate()

  const [address, setAddress] = useState(user?.address || '')
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'ewallet' | 'cash_on_delivery'>('bank_transfer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = getTotal()

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!address.trim()) {
      setError('Alamat pengiriman wajib diisi!')
      return
    }
    setLoading(true)
    setError('')

    try {
      await api.post('/orders', {
        shipping_address: address,
        payment_method: paymentMethod,
        items: items.map((i) => ({ product_id: i.productId, quantity_kg: i.quantityKg })),
      })
      clearCart()
      showToast('Pesanan berhasil dibuat! 🎉', 'success')
      navigate('/dashboard')
    } catch (err: any) {
      const msg =
        err.response?.data?.errors?.items?.[0] ||
        err.response?.data?.message ||
        'Checkout gagal. Periksa stok dan koneksi server.'
      setError(msg)
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={52} className="mx-auto mb-4 text-gray-300" />
        <p className="text-darkslate font-semibold text-lg">Keranjang belanja kosong</p>
        <Link to="/catalog" className="btn-primary inline-block mt-4">
          Belanja Buah Sekarang
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-darkslate mb-8">Checkout Pesanan</h1>

      <form onSubmit={handleCheckout} className="space-y-6">
        {/* Items */}
        <div className="card p-6">
          <h2 className="font-bold text-darkslate mb-4">Ringkasan Belanja</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between items-center bg-cream-50 rounded-xl p-3.5">
                <div>
                  <p className="font-semibold text-sm text-darkslate">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantityKg} kg × Rp{item.pricePerKg.toLocaleString('id-ID')}/kg
                  </p>
                </div>
                <p className="font-bold text-sm text-darkslate">
                  Rp{(item.pricePerKg * item.quantityKg).toLocaleString('id-ID')}
                </p>
              </div>
            ))}
            <div className="flex justify-between font-extrabold text-lg border-t border-gray-100 pt-4">
              <span>Total Bayar</span>
              <span className="text-citrus">Rp{total.toLocaleString('id-ID')}</span>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="card p-6">
          <h2 className="font-bold text-darkslate mb-3 flex items-center gap-2">
            <Truck size={20} className="text-citrus" /> Alamat Pengiriman
          </h2>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="input-field"
            rows={3}
            placeholder="Masukkan alamat lengkap (Jalan, No. Rumah, Kecamatan, Kota)..."
            required
          />
        </div>

        {/* Payment */}
        <div className="card p-6">
          <h2 className="font-bold text-darkslate mb-4 flex items-center gap-2">
            <CreditCard size={20} className="text-citrus" /> Metode Pembayaran
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              { value: 'bank_transfer' as const, label: 'Transfer Bank', icon: Banknote },
              { value: 'ewallet' as const, label: 'E-Wallet / QRIS', icon: CreditCard },
              { value: 'cash_on_delivery' as const, label: 'Bayar di Tempat (COD)', icon: Truck },
            ].map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => setPaymentMethod(opt.value)}
                className={`p-4 rounded-xl border-2 text-center transition ${
                  paymentMethod === opt.value
                    ? 'border-citrus bg-citrus-50 text-darkslate'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <opt.icon
                  size={24}
                  className={`mx-auto mb-2 ${paymentMethod === opt.value ? 'text-citrus' : 'text-gray-400'}`}
                />
                <p className="text-xs font-semibold">{opt.label}</p>
              </button>
            ))}
          </div>
        </div>

        {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full text-center text-base py-4 disabled:opacity-50"
        >
          {loading ? 'Memproses Pesanan...' : `Buat Pesanan — Rp${total.toLocaleString('id-ID')}`}
        </button>
      </form>
    </div>
  )
}
