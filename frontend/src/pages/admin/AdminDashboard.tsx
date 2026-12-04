import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DollarSign, ShoppingBag, AlertTriangle, Users, TrendingUp } from 'lucide-react'
import api from '@/services/api'
import { useSEO } from '@/hooks/useSEO'
import type { AdminStats } from '@/types'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']

export default function AdminDashboard() {
  useSEO({ title: 'Admin Analytics', description: 'Ringkasan pendapatan, pesanan masuk, dan stok buah BaturGarden.' })

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    )
  }

  const cards = [
    {
      label: 'Total Pendapatan',
      value: `Rp${Number(stats?.total_revenue || 0).toLocaleString('id-ID')}`,
      sub: `Selesai: Rp${Number(stats?.completed_revenue || 0).toLocaleString('id-ID')}`,
      icon: DollarSign,
      color: 'bg-leaf-100 text-leaf-700',
    },
    {
      label: 'Total Pesanan Masuk',
      value: stats?.total_orders || 0,
      sub: `${stats?.pending_orders || 0} menunggu diproses`,
      icon: ShoppingBag,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Stok Buah Menipis',
      value: stats?.low_stock_products || 0,
      sub: 'Produk di bawah 15 kg',
      icon: AlertTriangle,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Total Pembeli',
      value: stats?.total_buyers || 0,
      sub: `${stats?.total_products || 0} varietas aktif`,
      icon: Users,
      color: 'bg-citrus-100 text-citrus-700',
    },
  ]

  const monthly = stats?.monthly_sales || []
  const maxRevenue = monthly.length > 0 ? Math.max(...monthly.map((m) => Number(m.revenue))) : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-darkslate">Analytics Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Ringkasan performa toko buah BaturGarden</p>
      </div>

      {/* Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{card.label}</span>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon size={20} />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-darkslate">{card.value}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Monthly Sales Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-darkslate flex items-center gap-2">
              <TrendingUp size={18} className="text-citrus" /> Grafik Penjualan Bulanan
            </h2>
          </div>

          {monthly.length > 0 ? (
            <div className="flex items-end gap-4 h-56 pt-6">
              {monthly.map((m) => {
                const rev = Number(m.revenue)
                const pct = maxRevenue > 0 ? Math.max((rev / maxRevenue) * 100, 10) : 10
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs font-semibold text-darkslate">
                      Rp{(rev / 1000).toFixed(0)}k
                    </span>
                    <div
                      className="w-full max-w-[60px] bg-gradient-to-t from-citrus to-citrus-400 rounded-t-xl transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${MONTHS[m.month]}: Rp${rev.toLocaleString('id-ID')} (${m.count} pesanan)`}
                    />
                    <span className="text-xs text-gray-500 font-medium">{MONTHS[m.month] || `Bln ${m.month}`}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">
              Belum ada data penjualan.
            </div>
          )}
        </div>

        {/* Low Stock Alert List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-darkslate flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" /> Peringatan Stok Menipis
            </h2>
            <Link to="/admin/products" className="text-xs text-citrus font-semibold hover:underline">
              Kelola Stok →
            </Link>
          </div>

          {stats?.low_stock_list && stats.low_stock_list.length > 0 ? (
            <div className="space-y-3">
              {stats.low_stock_list.map((p) => (
                <div key={p.id} className="flex items-center justify-between bg-amber-50/70 border border-amber-100 rounded-xl p-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-darkslate truncate">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.category?.name}</p>
                  </div>
                  <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-full shrink-0">
                    Sisa {p.stock_kg} kg
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-leaf-700 bg-leaf-50 p-4 rounded-xl">
              Semua stok produk dalam kondisi aman (≥ 15 kg).
            </p>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      {stats?.recent_orders && stats.recent_orders.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-darkslate">Pesanan Terbaru</h2>
            <Link to="/admin/orders" className="text-xs text-citrus font-semibold hover:underline">
              Lihat Semua →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-3">Invoice</th>
                  <th className="text-left p-3">Pembeli</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-right p-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recent_orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3 font-semibold text-darkslate">{o.invoice_number}</td>
                    <td className="p-3 text-gray-600">{o.user?.name}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-darkslate capitalize">
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold text-citrus">
                      Rp{Number(o.total_price).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
