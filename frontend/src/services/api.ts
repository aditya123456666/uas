import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
export const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || 'http://localhost:8000/storage'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor: inject Sanctum Bearer token from Zustand persisted storage
api.interceptors.request.use((config) => {
  const authRaw = localStorage.getItem('baturgarden-auth')
  if (authRaw) {
    try {
      const parsed = JSON.parse(authRaw)
      const token = parsed?.state?.token
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return config
})

// Response interceptor: handle 401 unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('baturgarden-auth')
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export function getProductImageUrl(imagePath?: string | null, imageUrl?: string | null): string | null {
  if (imagePath) {
    if (imagePath.startsWith('http')) return imagePath
    return `${STORAGE_URL}/${imagePath}`
  }
  return imageUrl || null
}

export default api
