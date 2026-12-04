import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Tags, X } from 'lucide-react'
import api from '@/services/api'
import { useToastStore } from '@/stores/useToastStore'
import { useSEO } from '@/hooks/useSEO'
import type { Category } from '@/types'

export default function AdminCategories() {
  useSEO({ title: 'Admin Kategori & Jenis Buah', description: 'Kelola kategori dan jenis buah BaturGarden.' })

  const showToast = useToastStore((s) => s.show)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    api
      .get('/categories')
      .then((r) => setCategories(r.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openForm = (cat?: Category) => {
    if (cat) {
      setEditing(cat)
      setForm({ name: cat.name, description: cat.description || '' })
    } else {
      setEditing(null)
      setForm({ name: '', description: '' })
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, form)
        showToast('Kategori diperbarui!', 'success')
      } else {
        await api.post('/admin/categories', form)
        showToast('Kategori baru ditambahkan!', 'success')
      }
      setShowForm(false)
      load()
    } catch {
      showToast('Gagal menyimpan kategori.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus kategori ini? Produk di dalam kategori ini juga akan terhapus!')) return
    try {
      await api.delete(`/admin/categories/${id}`)
      showToast('Kategori dihapus.', 'info')
      load()
    } catch {
      showToast('Gagal menghapus kategori.', 'error')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-darkslate flex items-center gap-2">
            <Tags className="text-citrus" /> Kategori & Jenis Buah
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Kelompokkan produk berdasarkan jenis & asal kebun</p>
        </div>
        <button onClick={() => openForm()} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={18} /> Tambah Kategori
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-darkslate/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-bold text-darkslate">{editing ? 'Edit' : 'Tambah'} Kategori</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-darkslate">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-darkslate mb-1">Nama Varietas / Kategori</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-darkslate mb-1">Deskripsi</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field text-sm"
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1 text-sm">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="animate-pulse grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-darkslate">{c.name}</h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => openForm(c)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-4">{c.description || 'Tanpa deskripsi'}</p>
              </div>
              <div>
                <span className="text-xs font-semibold bg-citrus-100 text-citrus-700 px-2.5 py-1 rounded-full">
                  {c.products_count ?? 0} produk
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
