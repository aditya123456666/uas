import { useState, useEffect } from 'react'
import { Users, Shield, Trash2, Search } from 'lucide-react'
import api from '@/services/api'
import { useAuthStore } from '@/stores/useAuthStore'
import { useToastStore } from '@/stores/useToastStore'
import { useSEO } from '@/hooks/useSEO'
import type { User } from '@/types'

export default function AdminUsers() {
  useSEO({ title: 'Admin Manajemen User', description: 'Kelola daftar pembeli dan hak akses role.' })

  const { user: currentUser } = useAuthStore()
  const showToast = useToastStore((s) => s.show)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    const params = search ? `?search=${encodeURIComponent(search)}` : ''
    api
      .get(`/admin/users${params}`)
      .then((r) => setUsers(r.data.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [search])

  const toggleRole = async (target: User) => {
    const newRole = target.role === 'admin' ? 'buyer' : 'admin'
    if (!confirm(`Ubah hak akses ${target.name} menjadi ${newRole}?`)) return
    try {
      await api.patch(`/admin/users/${target.id}/role`, { role: newRole })
      showToast(`Role ${target.name} diubah ke ${newRole}`, 'success')
      load()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal mengubah role.', 'error')
    }
  }

  const deleteUser = async (target: User) => {
    if (!confirm(`Hapus akun ${target.name}?`)) return
    try {
      await api.delete(`/admin/users/${target.id}`)
      showToast('User berhasil dihapus.', 'info')
      load()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Gagal menghapus user.', 'error')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-darkslate flex items-center gap-2">
            <Users className="text-citrus" /> Manajemen Pengguna
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Lihat daftar pembeli dan kelola hak akses (Admin vs Buyer)</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email..."
            className="input-field pl-9 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-8 animate-pulse">
          <div className="h-48 bg-gray-200 rounded-xl" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="text-left p-4">Nama</th>
                  <th className="text-left p-4">Email & Telepon</th>
                  <th className="text-center p-4">Role</th>
                  <th className="text-center p-4">Total Pesanan</th>
                  <th className="text-center p-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id
                  return (
                    <tr key={u.id} className="hover:bg-gray-50/70">
                      <td className="p-4 font-semibold text-darkslate">
                        {u.name} {isSelf && <span className="text-xs text-citrus">(Anda)</span>}
                      </td>
                      <td className="p-4">
                        <p className="text-gray-700">{u.email}</p>
                        <p className="text-xs text-gray-400">{u.phone || '-'}</p>
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-leaf-100 text-leaf-700'
                          }`}
                        >
                          {u.role === 'admin' ? '🛡️ Admin' : '🛒 Buyer'}
                        </span>
                      </td>
                      <td className="p-4 text-center font-medium">{u.orders_count ?? 0}</td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => toggleRole(u)}
                            disabled={isSelf}
                            className="text-purple-600 hover:bg-purple-50 disabled:opacity-30 p-1.5 rounded-lg transition"
                            title="Ubah Role Admin/Buyer"
                          >
                            <Shield size={16} />
                          </button>
                          <button
                            onClick={() => deleteUser(u)}
                            disabled={isSelf}
                            className="text-red-500 hover:bg-red-50 disabled:opacity-30 p-1.5 rounded-lg transition"
                            title="Hapus User"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
