import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '@/services/api'
import type { User } from '@/types'

interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  phone?: string
  address?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean

  login: (email: string, password: string) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => Promise<void>
  fetchMe: () => Promise<void>
  updateProfile: (data: { name?: string; phone?: string | null; address?: string | null }) => Promise<User>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const { data } = await api.post('/login', { email, password })
          set({ user: data.user, token: data.token, isLoading: false })
          return data.user as User
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (payload) => {
        set({ isLoading: true })
        try {
          const { data } = await api.post('/register', payload)
          set({ user: data.user, token: data.token, isLoading: false })
          return data.user as User
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        try {
          await api.post('/logout')
        } catch {
          // ignore network errors on logout
        }
        set({ user: null, token: null })
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/me')
          set({ user: data.user })
        } catch {
          set({ user: null, token: null })
        }
      },

      updateProfile: async (profileData) => {
        const { data } = await api.put('/profile', profileData)
        set({ user: data.user })
        return data.user as User
      },
    }),
    {
      name: 'baturgarden-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)
