import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/stores/useCartStore'
import { useAuthStore } from '@/stores/useAuthStore'
import { getProductImageUrl } from '@/services/api'
import { fruitEmoji } from '@/utils/fruitEmoji'

interface Props {
  open: boolean
  onClose: () => void
}

export default function CartDrawer({ open, onClose }: Props) {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const total = getTotal()

  const handleCheckout = () => {
    onClose()
    if (!user) {
      navigate('/login')
    } else {
      navigate('/checkout')
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-darkslate/50 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-amber-100 bg-cream-50">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="text-citrus" size={22} />
            <h2 className="text-lg font-bold text-darkslate">Keranjang Belanja</h2>
            <span className="bg-citrus-100 text-citrus-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-darkslate p-1 rounded-lg">
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <ShoppingBag size={52} className="mx-auto mb-4 opacity-30 text-citrus" />
              <p className="font-medium text-darkslate">Keranjang masih kosong</p>
              <p className="text-sm mt-1">Yuk pilih buah segar favorit Anda!</p>
            </div>
          ) : (
            items.map((item) => {
              const imgUrl = getProductImageUrl(item.imagePath, item.imageUrl)
              return (
                <div key={item.productId} className="flex gap-3 p-3 bg-cream-50/70 border border-amber-100 rounded-xl">
                  <div className="w-16 h-16 bg-citrus-100 rounded-xl flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                    {imgUrl ? (
                      <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      fruitEmoji(item.name)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm text-darkslate truncate">{item.name}</h4>
                    <p className="text-xs text-gray-500">
                      Rp{item.pricePerKg.toLocaleString('id-ID')}/kg
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantityKg - 0.5)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-citrus"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-semibold w-14 text-center">{item.quantityKg} kg</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantityKg + 0.5)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-citrus"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="text-gray-300 hover:text-red-500 transition p-1"
                      title="Hapus item"
                    >
                      <Trash2 size={16} />
                    </button>
                    <span className="text-sm font-bold text-citrus">
                      Rp{(item.pricePerKg * item.quantityKg).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-6 space-y-4 bg-white">
            <div className="flex justify-between items-center text-lg font-bold text-darkslate">
              <span>Total Estimasi</span>
              <span className="text-citrus">Rp{total.toLocaleString('id-ID')}</span>
            </div>
            <button onClick={handleCheckout} className="btn-primary w-full flex items-center justify-center gap-2">
              {user ? 'Lanjut ke Checkout' : 'Masuk untuk Checkout'}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
