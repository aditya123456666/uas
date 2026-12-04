import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Filter, X } from 'lucide-react'
import api from '@/services/api'
import ProductCard from '@/components/ui/ProductCard'
import { useSEO } from '@/hooks/useSEO'
import type { Category, Product } from '@/types'

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [selectedSweetness, setSelectedSweetness] = useState(searchParams.get('sweetness') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'latest')

  const activeCategoryName = categories.find((c) => c.slug === selectedCategory)?.name
  useSEO({
    title: activeCategoryName ? `Katalog ${activeCategoryName}` : 'Katalog Buah Segar',
    description: activeCategoryName
      ? `Belanja ${activeCategoryName} segar berkualitas tinggi di BaturGarden.`
      : 'Temukan apel, pisang, mangga, jeruk, anggur, dan buah segar lainnya dengan filter kemanisan dan harga.',
  })

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (selectedCategory) params.set('category', selectedCategory)
    if (selectedSweetness) params.set('sweetness', selectedSweetness)
    if (maxPrice) params.set('max_price', maxPrice)
    if (sort && sort !== 'latest') params.set('sort', sort)

    setSearchParams(params, { replace: true })

    api
      .get(`/products?${params.toString()}`)
      .then((r) => setProducts(r.data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [search, selectedCategory, selectedSweetness, maxPrice, sort, setSearchParams])

  const clearFilters = () => {
    setSearch('')
    setSelectedCategory('')
    setSelectedSweetness('')
    setMaxPrice('')
    setSort('latest')
  }

  const hasFilters = Boolean(search || selectedCategory || selectedSweetness || maxPrice || sort !== 'latest')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-darkslate">
          {activeCategoryName ? `Kategori: ${activeCategoryName}` : 'Katalog Buah Segar'}
        </h1>
        <p className="text-gray-500 mt-1">Filter berdasarkan varietas, tingkat kemanisan, dan harga per kg</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-amber-100 p-5 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={18} className="text-citrus" />
          <h2 className="font-semibold text-sm text-darkslate">Filter & Urutkan</h2>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto text-xs text-gray-500 hover:text-red-500 flex items-center gap-1 font-medium"
            >
              <X size={15} /> Reset Filter
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Cari nama buah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10 text-sm"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field text-sm"
          >
            <option value="">Semua Varietas</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedSweetness}
            onChange={(e) => setSelectedSweetness(e.target.value)}
            className="input-field text-sm"
          >
            <option value="">Semua Tingkat Manis</option>
            <option value="5">⭐⭐⭐⭐⭐ Sangat Manis (5/5)</option>
            <option value="4">⭐⭐⭐⭐ Manis (4/5)</option>
            <option value="3">⭐⭐⭐ Seimbang (3/5)</option>
            <option value="2">⭐⭐ Agak Asam (2/5)</option>
            <option value="1">⭐ Asam Segar (1/5)</option>
          </select>

          <input
            type="number"
            placeholder="Harga maks/kg (Rp)"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="input-field text-sm"
          />

          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field text-sm">
            <option value="latest">Urutkan: Terbaru</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="sweetest">Paling Manis</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-48 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded" />
                <div className="h-6 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-amber-100 text-center py-20 text-gray-400">
          <p className="text-lg font-medium text-darkslate">Tidak ada buah yang sesuai filter</p>
          <p className="text-sm mt-1">Coba ubah atau reset filter pencarian Anda</p>
        </div>
      )}
    </div>
  )
}
