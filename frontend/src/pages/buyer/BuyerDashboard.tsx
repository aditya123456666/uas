import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, Clock, CheckCircle, Truck, User, Save, FileText } from 'lucide-react'
import api from '@/services/api'
import { useAuthStore } from '@/stores/useAuthStore'
import { useToastStore } from '@/stores/useToastStore'
import AIChatWidget from '@/components/ui/AIChatWidget'
import { useSEO } from '@/hooks/useSEO'
import type { Order, OrderStatus } from '@/types'

const STATUS_STEPS: OrderStatus[] = ['pending', 'processing', 'shipped', 'completed']

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
}

export default function BuyerDashboard() {
  useSEO({ title: 'Dashboard Pembeli', description: 'Pantau pesanan aktif, riwayat transaksi, alamat pengiriman, dan konsultasi AI buah.' })

  const { user, updateProfile } = useAuthStore()
  const showToast = useToastStore((s) => s.show)

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  // Profile & Address edit state
  const [editingProfile, setEditingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  })

  useEffect(() => {
    const load = () =>
      api
        .get('/my-orders')
        .then((r) => setOrders(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false))
    load()
    // Status pesanan yang diubah admin otomatis muncul tanpa refresh halaman
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await updateProfile(profileForm)
      setEditingProfile(false)
      showToast('Profil & alamat pengiriman berhasil disimpan!', 'success')
    } catch {
      showToast('Gagal memperbarui profil.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const activeOrders = orders.filter((o) => o.status !== 'completed')
  const completedOrders = orders.filter((o) => o.status === 'completed')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-darkslate">Dashboard Pembeli</h1>
        <p className="text-gray-500 text-sm mt-1">Selamat datang kembali, {user?.name}!</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left: Profile + Orders */}
        <div className="lg:col-span-7 space-y-8">
          {/* Profile & Address Card */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg flex items-center gap-2 text-darkslate">
                <User size={20} className="text-citrus" /> Profil & Alamat Pengiriman
              </h2>
              <button
                onClick={() => {
                  setProfileForm({
                    name: user?.name || '',
                    phone: user?.phone || '',
                    address: user?.address || '',
                  })
                  setEditingProfile(!editingProfile)
                }}
                className="text-xs font-semibold text-citrus hover:underline"
              >
                {editingProfile ? 'Batal' : 'Ubah Profil / Alamat'}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Nama Lengkap</label>
                    <input
                      value={profileForm.name}
                      onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                      className="input-field text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">No. Telepon</label>
                    <input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className="input-field text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Alamat Pengiriman Utama</label>
                  <textarea
                    value={profileForm.address}
                    onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                    className="input-field text-sm"
                    rows={2}
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-secondary text-sm py-2 px-4 inline-flex items-center gap-1.5"
                >
                  <Save size={15} /> {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </form>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400 block text-xs">Nama</span>
                  <span className="font-semibold text-darkslate">{user?.name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs">Email</span>
                  <span className="font-semibold text-darkslate">{user?.email}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs">Telepon</span>
                  <span className="font-medium text-darkslate">{user?.phone || '-'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs">Alamat Pengiriman</span>
                  <span className="font-medium text-darkslate">{user?.address || 'Belum diatur'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Active Orders */}
          <div>
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-darkslate">
              <Package size={20} className="text-citrus" /> Pesanan Aktif ({activeOrders.length})
            </h2>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="card p-5 animate-pulse">
                    <div className="h-20 bg-gray-200 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : activeOrders.length > 0 ? (
              <div className="space-y-4">
                {activeOrders.map((order) => {
                  const currentStepIdx = STATUS_STEPS.indexOf(order.status)
                  return (
                    <div key={order.id} className="card p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                          <p className="font-bold text-darkslate">{order.invoice_number}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-extrabold text-citrus">
                            Rp{Number(order.total_price).toLocaleString('id-ID')}
                          </p>
                          <Link
                            to={`/orders/${order.id}`}
                            className="text-xs text-leaf font-semibold hover:underline inline-flex items-center gap-1"
                          >
                            <FileText size={13} /> Detail Invoice
                          </Link>
                        </div>
                      </div>

                      {/* Shipping progress tracker */}
                      <div className="grid grid-cols-4 gap-2 pt-3 border-t border-gray-100">
                        {STATUS_STEPS.map((step, idx) => {
                          const reached = idx <= currentStepIdx
                          const icons = {
                            pending: Clock,
                            processing: Package,
                            shipped: Truck,
                            completed: CheckCircle,
                          }
                          const Icon = icons[step]
                          return (
                            <div
                              key={step}
                              className={`flex flex-col items-center text-center p-2 rounded-xl ${
                                reached ? 'bg-leaf-50 text-leaf-700' : 'bg-gray-50 text-gray-400'
                              }`}
                            >
                              <Icon size={16} className="mb-1" />
                              <span className="text-[11px] font-semibold">{STATUS_LABELS[step]}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="card p-8 text-center text-gray-400">
                <Package size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium text-darkslate">Tidak ada pesanan aktif</p>
                <Link to="/catalog" className="text-xs text-citrus font-semibold hover:underline mt-1 inline-block">
                  Mulai belanja buah segar →
                </Link>
              </div>
            )}
          </div>

          {/* Transaction History */}
          <div>
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-darkslate">
              <CheckCircle size={20} className="text-leaf" /> Riwayat Transaksi Selesai ({completedOrders.length})
            </h2>

            {completedOrders.length > 0 ? (
              <div className="space-y-2.5">
                {completedOrders.map((order) => (
                  <Link
                    key={order.id}
                    to={`/orders/${order.id}`}
                    className="card p-4 flex items-center justify-between hover:border-leaf transition"
                  >
                    <div>
                      <p className="font-bold text-sm text-darkslate">{order.invoice_number}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        • {order.items?.length || 0} item
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-leaf text-sm">
                        Rp{Number(order.total_price).toLocaleString('id-ID')}
                      </p>
                      <span className="text-[11px] bg-leaf-100 text-leaf-700 px-2 py-0.5 rounded-full font-medium">
                        Lihat Invoice
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">Belum ada riwayat transaksi selesai.</p>
            )}
          </div>
        </div>

        {/* Right: AI Konsultan Buah Widget */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <AIChatWidget />
          </div>
        </div>
      </div>
    </div>
  )
}
