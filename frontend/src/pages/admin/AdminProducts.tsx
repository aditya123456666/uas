import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Sparkles, X, Package, Loader2 } from 'lucide-react'
import api, { getProductImageUrl } from '@/services/api'
import { useToastStore } from '@/stores/useToastStore'
import { useSEO } from '@/hooks/useSEO'
import type { Category, Product } from '@/types'
import { fruitEmoji } from '@/utils/fruitEmoji'

export default function AdminProducts() {
  useSEO({ title: 'Admin Produk Buah', description: 'Kelola produk buah, stok, harga, dan generate deskripsi AI.' })

  const showToast = useToastStore((s) => s.show)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)

  const [form, setForm] = useState({
    category_id: '',
    name: '',
    description: '',
    sweetness_level: '4',
    price_per_kg: '',
    stock_kg: '',
    image: null as File | null,
  })

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/products?per_page=100'), api.get('/categories')])
      .then(([p, c]) => {
        setProducts(p.data.data || [])
        setCategories(c.data || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openForm = (product?: Product) => {
    if (product) {
      setEditing(product)
      setForm({
        category_id: String(product.category_id),
        name: product.name,
        description: product.description || '',
        sweetness_level: String(product.sweetness_level),
        price_per_kg: String(product.price_per_kg),
        stock_kg: String(product.stock_kg),
        image: null,
      })
    } else {
      setEditing(null)
      setForm({
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        name: '',
        description: '',
        sweetness_level: '4',
        price_per_kg: '',
        stock_kg: '',
        image: null,
      })
    }
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const fd = new FormData()
    fd.append('category_id', form.category_id)
    fd.append('name', form.name)
    fd.append('description', form.description)
    fd.append('sweetness_level', form.sweetness_level)
    fd.append('price_per_kg', form.price_per_kg)
    fd.append('stock_kg', form.stock_kg)
    if (form.image) fd.append('image', form.image)

    try {
      if (editing) {
        fd.append('_method', 'PUT')
        await api.post(`/admin/products/${editing.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        showToast('Produk berhasil diperbarui!', 'success')
      } else {
        await api.post('/admin/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        showToast('Produk baru berhasil ditambahkan!', 'success')
      }
      setShowForm(false)
      load()
    } catch {
      showToast('Gagal menyimpan produk. Periksa isian form.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus produk ini secara permanen?')) return
    try {
      await api.delete(`/admin/products/${id}`)
      showToast('Produk dihapus.', 'info')
      load()
    } catch {
      showToast('Gagal menghapus produk.', 'error')
    }
  }

  const generateAIDescription = async () => {
    if (!form.name.trim()) {
      showToast('Isi nama buah terlebih dahulu!', 'error')
      return
    }
    setAiGenerating(true)
    try {
      const catName = categories.find((c) => String(c.id) === form.category_id)?.name || 'Buah Segar'
      const { data } = await api.post('/admin/ai/generate-description', {
        name: form.name,
        sweetness_level: parseInt(form.sweetness_level, 10),
        price_per_kg: parseFloat(form.price_per_kg) || 35000,
        category_name: catName,
      })
      setForm((prev) => ({ ...prev, description: data.description }))
      showToast('Deskripsi pemasaran dibuat oleh AI! ✨', 'success')
    } catch {
      showToast('Gagal generate deskripsi AI.', 'error')
    } finally {
      setAiGenerating(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-darkslate">Manajemen Produk Buah</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tambah, ubah stok/harga, foto produk, dan deskripsi AI</p>
        </div>
        <button onClick={() => openForm()} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={18} /> Tambah Produk
        </button>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-darkslate/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-darkslate">
                {editing ? 'Edit Produk Buah' : 'Tambah Produk Buah'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-darkslate">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-darkslate mb-1">Kategori / Varietas</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                  className="input-field text-sm"
                  required
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-darkslate mb-1">Nama Produk</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field text-sm"
                  placeholder="Contoh: Apel Fuji Premium"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-darkslate mb-1">Kemanisan (1-5)</label>
                  <select
                    value={form.sweetness_level}
                    onChange={(e) => setForm((p) => ({ ...p, sweetness_level: e.target.value }))}
                    className="input-field text-sm"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-darkslate mb-1">Harga / kg (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.price_per_kg}
                    onChange={(e) => setForm((p) => ({ ...p, price_per_kg: e.target.value }))}
                    className="input-field text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-darkslate mb-1">Stok (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={form.stock_kg}
                    onChange={(e) => setForm((p) => ({ ...p, stock_kg: e.target.value }))}
                    className="input-field text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-darkslate">Deskripsi Pemasaran</label>
                  <button
                    type="button"
                    onClick={generateAIDescription}
                    disabled={aiGenerating}
                    className="text-xs bg-citrus-100 text-citrus-700 hover:bg-citrus-200 font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition disabled:opacity-50"
                  >
                    {aiGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {aiGenerating ? 'Menulis...' : 'Generate Deskripsi dengan AI'}
                  </button>
                </div>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field text-sm"
                  rows={5}
                  placeholder="Klik 'Generate Deskripsi dengan AI' atau tulis deskripsi manual..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-darkslate mb-1">Foto Produk (Laravel Storage)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.files?.[0] || null }))}
                  className="input-field text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm disabled:opacity-50">
                  {saving ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline flex-1 text-sm">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border p-8 animate-pulse">
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="text-left p-4">Produk</th>
                  <th className="text-left p-4">Varietas</th>
                  <th className="text-center p-4">Kemanisan</th>
                  <th className="text-right p-4">Harga/kg</th>
                  <th className="text-right p-4">Stok</th>
                  <th className="text-center p-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((p) => {
                  const imgUrl = getProductImageUrl(p.image_path, p.image_url)
                  const stock = Number(p.stock_kg)
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/70">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-citrus-100 rounded-xl flex items-center justify-center text-lg shrink-0 overflow-hidden">
                            {imgUrl ? (
                              <img src={imgUrl} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              fruitEmoji(p.name)
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-darkslate">{p.name}</p>
                            <p className="text-xs text-gray-400 line-clamp-1 max-w-xs">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{p.category?.name}</td>
                      <td className="p-4 text-center">{'⭐'.repeat(p.sweetness_level)}</td>
                      <td className="p-4 text-right font-semibold text-darkslate">
                        Rp{Number(p.price_per_kg).toLocaleString('id-ID')}
                      </td>
                      <td className="p-4 text-right">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            stock < 15 ? 'bg-red-100 text-red-700' : 'bg-leaf-100 text-leaf-700'
                          }`}
                        >
                          {stock} kg
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openForm(p)}
                            className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition"
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition"
                            title="Hapus"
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
          {products.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p>Belum ada produk buah</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
