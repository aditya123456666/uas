import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/types'
import { useToastStore } from './useToastStore'

export interface CartItem {
  productId: number
  name: string
  slug: string
  pricePerKg: number
  quantityKg: number
  stockKg: number
  imagePath: string | null
  imageUrl?: string | null
}

interface CartState {
  items: CartItem[]
  addItem: (product: Product, qtyKg?: number) => void
  updateQuantity: (productId: number, qtyKg: number) => void
  removeItem: (productId: number) => void
  clearCart: () => void
  getTotal: () => number
  getTotalKg: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, qtyKg = 1) => {
        const items = get().items
        const stockKg = Number(product.stock_kg)
        const existing = items.find((i) => i.productId === product.id)

        if (stockKg <= 0) {
          useToastStore.getState().show(`Maaf, stok ${product.name} sedang habis.`, 'error')
          return
        }

        if (existing) {
          const nextQty = Math.min(stockKg, Math.round((existing.quantityKg + qtyKg) * 100) / 100)
          set({
            items: items.map((i) =>
              i.productId === product.id ? { ...i, quantityKg: nextQty, stockKg } : i
            ),
          })
        } else {
          const initialQty = Math.min(stockKg, qtyKg)
          set({
            items: [
              ...items,
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                pricePerKg: Number(product.price_per_kg),
                quantityKg: initialQty,
                stockKg,
                imagePath: product.image_path,
                imageUrl: product.image_url,
              },
            ],
          })
        }

        useToastStore.getState().show(`${product.name} (+${qtyKg} kg) masuk keranjang! 🛒`, 'success')
      },

      updateQuantity: (productId, qtyKg) => {
        if (qtyKg <= 0) {
          get().removeItem(productId)
          return
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId
              ? { ...i, quantityKg: Math.min(i.stockKg || 999, Math.round(qtyKg * 100) / 100) }
              : i
          ),
        })
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.productId !== productId) })
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => get().items.reduce((sum, i) => sum + i.pricePerKg * i.quantityKg, 0),

      getTotalKg: () => get().items.reduce((sum, i) => sum + i.quantityKg, 0),

      getItemCount: () => get().items.length,
    }),
    { name: 'baturgarden-cart' }
  )
)
