import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Sparkles,
  Truck,
  Shield,
  Leaf,
  Search,
  ShoppingCart,
  Loader2,
  Star,
} from 'lucide-react'
import api, { getProductImageUrl } from '@/services/api'
import ProductCard from '@/components/ui/ProductCard'
import { useCartStore } from '@/stores/useCartStore'
import { useChatStore } from '@/stores/useChatStore'
import { useSEO } from '@/hooks/useSEO'
import type { AIRecommendation, Category, Product } from '@/types'
import { fruitEmoji } from '@/utils/fruitEmoji'

const QUICK_CHIPS = [
  'Buah paling manis untuk anak-anak',
  'Buah tinggi vitamin C untuk jus',
  'Paket hampers buah segar',
  'Buah untuk masakan & minuman',
]

export default function HomePage() {
  useSEO({
    title: 'BaturGarden - Toko Buah Segar Premium & AI Fruit Sommelier',
    description:
      'Beli apel, pisang, mangga, jeruk, anggur, dan aneka buah segar lainnya langsung dari kebun. Konsultasi pilihan buah dengan AI Fruit Sommelier.',
  })

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  // Hero AI Sommelier state
  const [prompt, setPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiReply, setAiReply] = useState<string | null>(null)
  const [aiRecs, setAiRecs] = useState<AIRecommendation[]>([])
  const [aiError, setAiError] = useState<string | null>(null)

  const addItem = useCartStore((s) => s.addItem)
  const addChatMessage = useChatStore((s) => s.addMessage)

  useEffect(() => {
    Promise.all([api.get('/products?per_page=8'), api.get('/categories')])
      .then(([prodRes, catRes]) => {
        setProducts(prodRes.data.data || [])
        setCategories(catRes.data || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const askSommelier = async (customPrompt?: string) => {
    const query = (customPrompt ?? prompt).trim()
    if (!query || aiLoading) return
    if (customPrompt) setPrompt(customPrompt)

    setAiLoading(true)
    setAiError(null)
    addChatMessage({ role: 'user', content: query })

    try {
      const { data } = await api.post('/ai/chat', { prompt: query })
      setAiReply(data.reply || null)
      setAiRecs(data.recommendations || [])
      addChatMessage({
        role: 'assistant',
        content: data.reply || 'Berikut rekomendasi buah terbaik untuk Anda.',
        recommendations: data.recommendations || [],
      })
    } catch {
      setAiError('Gagal terhubung ke AI Fruit Sommelier. Pastikan server Laravel aktif.')
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div>
      {/* Hero Section + AI Fruit Sommelier */}
      <section className="relative bg-gradient-to-br from-citrus via-citrus-500 to-citrus-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none select-none">
          <div className="absolute top-10 left-10 text-9xl">🍎</div>
          <div className="absolute bottom-10 right-16 text-8xl">🍌</div>
          <div className="absolute top-1/3 right-1/4 text-7xl">🍇</div>
          <div className="absolute bottom-1/4 left-1/3 text-8xl">🍊</div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-5">
                <Sparkles size={16} />
                Panen Segar Harian • AI Fruit Sommelier
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-5">
                Buah Segar Kebun,{' '}
                <span className="text-cream-200">Dipilih Cerdas oleh AI</span>
              </h1>

              <p className="text-base sm:text-lg text-white/90 mb-7 max-w-xl leading-relaxed">
                Dari kebun lokal hingga buah impor terbaik. Ceritakan selera atau kebutuhan Anda, AI Fruit Sommelier kami langsung pilihkan buah yang stoknya tersedia.
              </p>

              {/* Interactive AI Prompt Input */}
              <div className="bg-white rounded-2xl p-2 shadow-xl max-w-2xl">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search size={19} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && askSommelier()}
                      placeholder="Contoh: Buah paling manis untuk anak-anak..."
                      className="w-full pl-10 pr-4 py-3 text-darkslate rounded-xl outline-none text-sm sm:text-base placeholder:text-gray-400"
                    />
                  </div>
                  <button
                    onClick={() => askSommelier()}
                    disabled={aiLoading || !prompt.trim()}
                    className="bg-leaf hover:bg-leaf-600 disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl transition flex items-center justify-center gap-2 shrink-0"
                  >
                    {aiLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                    {aiLoading ? 'Menganalisis...' : 'Tanya AI'}
                  </button>
                </div>
              </div>

              {/* Quick Chips */}
              <div className="flex flex-wrap gap-2 mt-4">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => askSommelier(chip)}
                    disabled={aiLoading}
                    className="bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition"
                  >
                    ✨ {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Right highlight card */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider font-semibold text-cream-200">
                    Varietas Populer
                  </span>
                  <Link to="/catalog" className="text-xs font-semibold underline hover:text-cream-200">
                    Semua Katalog →
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {categories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/catalog?category=${cat.slug}`}
                      className="bg-white/15 hover:bg-white/25 rounded-2xl p-3.5 transition"
                    >
                      <p className="font-bold text-sm">{cat.name}</p>
                      <p className="text-xs text-white/80 mt-0.5">{cat.products_count ?? 0} varietas</p>
                    </Link>
                  ))}
                </div>
                <div className="bg-darkslate/25 rounded-2xl p-4 text-xs leading-relaxed text-white/90">
                  💡 <strong>Tips BaturGarden:</strong> Setiap pesanan dipetik pagi hari dan dikemas dengan sirkulasi udara agar kesegaran buah terjaga sampai tujuan.
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendation Results inside Hero */}
          {(aiReply || aiError || aiRecs.length > 0) && (
            <div className="mt-8 bg-white text-darkslate rounded-3xl p-6 shadow-2xl border border-amber-100">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-citrus-100 text-citrus flex items-center justify-center">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h2 className="font-bold text-base">Rekomendasi AI Fruit Sommelier</h2>
                    <p className="text-xs text-gray-500">Terhubung langsung dengan stok kebun BaturGarden</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setAiReply(null)
                    setAiRecs([])
                    setAiError(null)
                  }}
                  className="text-xs text-gray-400 hover:text-darkslate"
                >
                  Tutup
                </button>
              </div>

              {aiError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{aiError}</p>}
              {aiReply && <p className="text-sm text-slate-700 mb-5 whitespace-pre-line leading-relaxed">{aiReply}</p>}

              {aiRecs.length > 0 && (
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {aiRecs.map(({ product, reason }) => {
                    const imgUrl = getProductImageUrl(product.image_path, product.image_url)
                    return (
                      <div
                        key={product.id}
                        className="border border-amber-100 bg-cream-50/70 rounded-2xl p-4 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 rounded-xl bg-citrus-100 flex items-center justify-center text-2xl shrink-0 overflow-hidden">
                              {imgUrl ? (
                                <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                fruitEmoji(product.name)
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link to={`/product/${product.slug}`} className="font-bold text-sm text-darkslate hover:text-citrus line-clamp-1">
                                {product.name}
                              </Link>
                              <div className="flex items-center gap-1 mt-0.5">
                                <Star size={12} className="text-amber-400 fill-amber-400" />
                                <span className="text-xs text-gray-500">
                                  Manis {product.sweetness_level}/5 • Stok {product.stock_kg} kg
                                </span>
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 bg-white rounded-xl p-2.5 border border-amber-100/70 mb-3 leading-relaxed">
                            “{reason}”
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-amber-100">
                          <span className="font-extrabold text-citrus text-sm">
                            Rp{Number(product.price_per_kg).toLocaleString('id-ID')}/kg
                          </span>
                          <button
                            onClick={() => addItem(product, 1)}
                            className="bg-leaf hover:bg-leaf-600 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 transition active:scale-95"
                          >
                            <ShoppingCart size={14} />
                            Tambah
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-10 bg-white border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="bg-leaf-100 p-3 rounded-2xl text-leaf">
                <Leaf size={24} />
              </div>
              <div>
                <h3 className="font-bold text-darkslate">Panen Segar Setiap Pagi</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Dipetik langsung dari kebun mitra Kintamani & Garut saat tingkat kemanisan optimal.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-citrus-100 p-3 rounded-2xl text-citrus">
                <Truck size={24} />
              </div>
              <div>
                <h3 className="font-bold text-darkslate">Pengiriman Cepat & Aman</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Kemasan berventilasi khusus buah segar agar buah tidak memar selama perjalanan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-amber-100 p-3 rounded-2xl text-amber-700">
                <Shield size={24} />
              </div>
              <div>
                <h3 className="font-bold text-darkslate">Garansi Kesegaran 100%</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Jaminan kualitas buah terbaik. Tidak segar atau rusak? Kami ganti baru.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Catalog */}
      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-darkslate">Pilihan Kebun BaturGarden</h2>
              <p className="text-gray-500 mt-1">Aneka buah segar lokal & impor favorit pelanggan</p>
            </div>
            <Link to="/catalog" className="btn-outline flex items-center gap-2 text-sm">
              Lihat Semua Katalog <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
