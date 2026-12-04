import { useState, useEffect } from 'react'
import { Clock, Package, Truck, CheckCircle } from 'lucide-react'
import api from '@/services/api'
import { useToastStore } from '@/stores/useToastStore'
import { useSEO } from '@/hooks/useSEO'
import type { Order, OrderStatus } from '@/types'

const STATUS_CONFIG: Record<OrderStatus, { icon: any; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-amber-600 bg-amber-50', label: 'Pending' },
  processing: { icon: Package, color: 'text-blue-600 bg-blue-50', label: 'Diproses' },
  shipped: { icon: Truck, color: 'text-purple-600 bg-purple-50', label: 'Dikirim' },
  completed: { icon: CheckCircle, color: 'text-leaf-700 bg-leaf-50', label: 'Selesai' },
}

export default function AdminOrders() {
  useSEO({ title: 'Admin Manajemen Pesanan', description: 'Perbarui status pesanan pembeli BaturGarden.' })

  const showToast = useToastStore((s) => s.show)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('')

  const load = () => {
    setLoading(true)
    const params = filterStatus ? `?status=${filterStatus}` : ''
    api
      .get(`/admin/orders${params}`)
      .then((r) => setOrders(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [filterStatus])

  const updateStatus = async (orderId: number, status: OrderStatus) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status })
      showToast(`Status pesanan diubah ke "${STATUS_CONFIG[status].label}"`, 'success')
      load()
    } catch {
      showToast('Gagal mengubah status pesanan.', 'error')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-darkslate">Manajemen Pesanan</h1>
        <p className="text-sm text-gray-500 mt-0.5">Perubahan status akan otomatis tersinkronisasi ke dashboard pembeli</p>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {(['', 'pending', 'processing', 'shipped', 'completed'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              filterStatus === s ? 'bg-citrus text-white shadow-sm' : 'bg-white border border-gray-200 text-slate-600 hover:bg-gray-50'
            }`}
          >
            {s ? STATUS_CONFIG[s].label : 'Semua Pesanan'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
            const Icon = cfg.icon
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                  <div>
                    <p className="font-bold text-darkslate">{order.invoice_number}</p>
                    <p className="text-xs text-gray-500">
                      {order.user?.name} ({order.user?.email}) •{' '}
                      {new Date(order.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
                      <Icon size={14} /> {cfg.label}
                    </span>
                    <p className="font-extrabold text-citrus text-lg">
                      Rp{Number(order.total_price).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <div className="bg-cream-50 rounded-xl p-3 mb-3 text-sm space-y-1">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="text-darkslate">
                        {item.product?.name} <span className="text-gray-500">({item.quantity_kg} kg)</span>
                      </span>
                      <span className="font-semibold text-darkslate">
                        Rp{Number(item.subtotal).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-gray-500">📍 {order.shipping_address}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 font-medium">Ubah Status:</span>
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                      className="input-field w-auto text-xs py-1.5 px-3 font-semibold"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Diproses</option>
                      <option value="shipped">Dikirim</option>
                      <option value="completed">Selesai</option>
                    </select>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border p-12 text-center text-gray-400">
          Belum ada pesanan untuk status ini.
        </div>
      )}
    </div>
  )
}
