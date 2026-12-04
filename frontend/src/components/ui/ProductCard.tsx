import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useCartStore } from '@/stores/useCartStore'
import { getProductImageUrl } from '@/services/api'
import type { Product } from '@/types'
import { fruitEmoji } from '@/utils/fruitEmoji'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const stock = Number(product.stock_kg)
  const price = Number(product.price_per_kg)
  const imgUrl = getProductImageUrl(product.image_path, product.image_url)

  return (
    <div className="card group flex flex-col">
      <Link to={`/product/${product.slug}`} className="relative block">
        <div className="h-48 bg-gradient-to-br from-citrus-100 to-cream-100 flex items-center justify-center overflow-hidden">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <span className="text-6xl group-hover:scale-110 transition-transform duration-500">{fruitEmoji(product.name)}</span>
          )}
        </div>
        {product.category && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-leaf-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
            {product.category.name}
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-0.5 mb-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              size={14}
              className={i < product.sweetness_level ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}
            />
          ))}
          <span className="text-xs text-gray-500 ml-1.5">Manis {product.sweetness_level}/5</span>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="font-bold text-darkslate group-hover:text-citrus transition line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-gray-500 mt-1 line-clamp-2 flex-1">
          {product.description || 'Buah segar pilihan langsung dari kebun BaturGarden.'}
        </p>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <div>
            <p className="text-lg font-extrabold text-citrus">
              Rp{price.toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-gray-400">per kg</p>
          </div>
          <button
            onClick={() => addItem(product, 1)}
            disabled={stock <= 0}
            className="bg-citrus hover:bg-citrus-600 disabled:bg-gray-300 text-white p-2.5 rounded-xl transition active:scale-95 shadow-sm"
            title="Tambah ke keranjang"
          >
            <ShoppingCart size={18} />
          </button>
        </div>

        <div className="mt-2.5">
          <span
            className={`inline-block text-xs px-2.5 py-0.5 rounded-full font-medium ${
              stock > 15
                ? 'bg-leaf-100 text-leaf-700'
                : stock > 0
                ? 'bg-amber-100 text-amber-800'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {stock > 15 ? `Stok: ${stock} kg` : stock > 0 ? `Terbatas: ${stock} kg` : 'Stok Habis'}
          </span>
        </div>
      </div>
    </div>
  )
}
