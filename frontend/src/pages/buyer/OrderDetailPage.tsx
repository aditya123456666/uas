import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Package, Printer } from 'lucide-react'
import api from '@/services/api'
import { useSEO } from '@/hooks/useSEO'
import type { Order } from '@/types'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useSEO({
    title: order ? `Invoice ${order.invoice_number}` : 'Detail Invoice Pesanan',
    description: 'Detail transaksi dan status pengiriman pesanan BaturGarden.',
  })

  useEffect(() => {
    api
      .get(`/my-orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-8 animate-pulse">
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    )
  }

  if (!order) {
    return <div className="text-center py-20 text-gray-500">Pesanan tidak ditemukan.</div>
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-purple-100 text-purple-700',
    completed: 'bg-leaf-100 text-leaf-700',
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-500 hover:text-citrus text-sm font-medium">
          <ArrowLeft size={17} /> Kembali ke Dashboard
        </Link>
        <button
          onClick={() => window.print()}
          className="btn-outline text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
        >
          <Printer size={15} /> Cetak Invoice
        </button>
      </div>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div>
            <h1 className="text-2xl font-extrabold text-darkslate flex items-center gap-2">
              <Package className="text-citrus" /> {order.invoice_number}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(order.created_at).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <span className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase ${statusColors[order.status] || ''}`}>
            {order.status}
          </span>
        </div>

        <div className="py-6 border-b border-gray-100">
          <h3 className="font-bold text-sm text-darkslate mb-3">Rincian Buah</h3>
          <div className="space-y-2.5">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between bg-cream-50 rounded-xl p-3.5">
                <div>
                  <p className="font-semibold text-sm text-darkslate">{item.product?.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity_kg} kg × Rp{(Number(item.quantity_kg) ? Math.round(Number(item.subtotal) / Number(item.quantity_kg)) : 0).toLocaleString('id-ID')}/kg
                  </p>
                </div>
                <p className="font-bold text-sm text-darkslate">
                  Rp{Number(item.subtotal).toLocaleString('id-ID')}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Pembeli:</span>
            <span className="font-medium text-darkslate">{order.user?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Metode Pembayaran:</span>
            <span className="font-medium text-darkslate uppercase">{order.payment_method.replace('_', ' ')}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-500 shrink-0">Alamat Pengiriman:</span>
            <span className="font-medium text-darkslate text-right">{order.shipping_address}</span>
          </div>
          <div className="flex justify-between text-lg font-extrabold border-t border-gray-100 pt-4 mt-4">
            <span>Total Tagihan</span>
            <span className="text-citrus">Rp{Number(order.total_price).toLocaleString('id-ID')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
