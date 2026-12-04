import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingCart, Star, ArrowLeft, Minus, Plus, Leaf, ShieldCheck } from 'lucide-react'
import api, { getProductImageUrl } from '@/services/api'
import { useCartStore } from '@/stores/useCartStore'
import { useSEO } from '@/hooks/useSEO'
import type { Product } from '@/types'
import { fruitEmoji } from '@/utils/fruitEmoji'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const addItem = useCartStore((s) => s.addItem)

  useSEO({
    title: product ? product.name : 'Detail Produk Buah',
    description: product?.description || 'Detail produk buah segar premium dari BaturGarden.',
  })

  useEffect(() => {
    setLoading(true)
    api
      .get(`/products/${slug}`)
      .then((r) => setProduct(r.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-8 animate-pulse">
        <div className="h-96 bg-gray-200 rounded-3xl" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-darkslate mb-2">Produk tidak ditemukan</h2>
        <Link to="/catalog" className="btn-primary inline-block mt-4">
          Kembali ke Katalog
        </Link>
      </div>
    )
  }

  const stock = Number(product.stock_kg)
  const price = Number(product.price_per_kg)
  const imgUrl = getProductImageUrl(product.image_path, product.image_url)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/catalog" className="inline-flex items-center gap-2 text-slate-600 hover:text-citrus mb-6 font-medium text-sm">
        <ArrowLeft size={17} /> Kembali ke Katalog
      </Link>

      <div className="bg-white rounded-3xl border border-amber-100 p-6 lg:p-10 shadow-sm">
        <div className="grid md:grid-cols-2 gap-10 items-start">
          {/* Image */}
          <div className="bg-gradient-to-br from-citrus-100 to-cream-100 rounded-3xl flex items-center justify-center h-80 lg:h-[420px] overflow-hidden">
            {imgUrl ? (
              <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-9xl">{fruitEmoji(product.name)}</span>
            )}
          </div>

          {/* Info */}
          <div>
            {product.category && (
              <Link
                to={`/catalog?category=${product.category.slug}`}
                className="inline-block text-xs bg-leaf-100 text-leaf-700 px-3 py-1 rounded-full font-semibold hover:bg-leaf-200 transition"
              >
                {product.category.name}
              </Link>
            )}

            <h1 className="text-3xl font-extrabold text-darkslate mt-3 mb-2">{product.name}</h1>

            <div className="flex items-center gap-1 mb-5">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  size={18}
                  className={i < product.sweetness_level ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
                />
              ))}
              <span className="text-sm text-gray-500 ml-2">
                Tingkat Kemanisan {product.sweetness_level}/5
              </span>
            </div>

            <div className="bg-cream-50 border border-amber-100 rounded-2xl p-4 mb-6">
              <p className="text-3xl font-extrabold text-citrus">
                Rp{price.toLocaleString('id-ID')}
                <span className="text-sm font-normal text-gray-500"> / kg</span>
              </p>
              <p className="text-xs text-leaf-700 font-medium mt-1">
                Stok tersedia di kebun: <strong>{stock} kg</strong>
              </p>
            </div>

            <p className="text-slate-600 leading-relaxed mb-6 whitespace-pre-line">
              {product.description || 'Buah segar pilihan dipetik langsung dari kebun.'}
            </p>

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                <button
                  onClick={() => setQty((q) => Math.max(0.5, Math.round((q - 0.5) * 10) / 10))}
                  className="px-3.5 py-3 hover:bg-gray-50 text-slate-700"
                >
                  <Minus size={16} />
                </button>
                <span className="px-5 py-2 font-bold min-w-[80px] text-center">{qty} kg</span>
                <button
                  onClick={() => setQty((q) => Math.min(stock || 100, Math.round((q + 0.5) * 10) / 10))}
                  className="px-3.5 py-3 hover:bg-gray-50 text-slate-700"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={() => addItem(product, qty)}
                disabled={stock <= 0}
                className="btn-primary flex items-center gap-2 flex-1 justify-center py-3.5 disabled:opacity-50"
              >
                <ShoppingCart size={20} />
                {stock > 0 ? `Tambah (${(price * qty).toLocaleString('id-ID')})` : 'Stok Habis'}
              </button>
            </div>

            {/* Freshness guarantees */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Leaf size={16} className="text-leaf shrink-0" />
                <span>Dipetik segar pagi hari</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-citrus shrink-0" />
                <span>Simpan di kulkas 4-8°C tahan 2 minggu</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
