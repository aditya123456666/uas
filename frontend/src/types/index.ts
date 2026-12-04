export interface User {
  id: number
  name: string
  email: string
  role: 'admin' | 'buyer'
  phone: string | null
  address: string | null
  orders_count?: number
  created_at?: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  products_count?: number
}

export interface Product {
  id: number
  category_id: number
  category?: Category
  name: string
  slug: string
  description: string | null
  sweetness_level: number
  price_per_kg: string | number
  stock_kg: string | number
  image_path: string | null
  image_url?: string | null
  created_at?: string
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  product?: Product
  quantity_kg: string | number
  subtotal: string | number
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'completed'

export interface Order {
  id: number
  user_id: number
  user?: User
  invoice_number: string
  total_price: string | number
  status: OrderStatus
  shipping_address: string
  payment_method: 'bank_transfer' | 'cash_on_delivery' | 'ewallet'
  items?: OrderItem[]
  created_at: string
}

export interface AIRecommendation {
  product: Product
  reason: string
}

export interface AdminStats {
  total_revenue: number
  completed_revenue: number
  total_orders: number
  pending_orders: number
  low_stock_products: number
  low_stock_list: Product[]
  total_buyers: number
  total_products: number
  monthly_sales: Array<{ month: number; revenue: string | number; count: number }>
  recent_orders: Order[]
}
