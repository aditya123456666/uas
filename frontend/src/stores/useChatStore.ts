import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AIRecommendation } from '@/types'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  recommendations?: AIRecommendation[]
  timestamp: number
}

interface ChatState {
  messages: ChatMessage[]
  isLoading: boolean
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  setLoading: (loading: boolean) => void
  clearChat: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isLoading: false,

      addMessage: (msg) => {
        set({
          messages: [
            ...get().messages,
            {
              ...msg,
              id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
              timestamp: Date.now(),
            },
          ],
        })
      },

      setLoading: (loading) => set({ isLoading: loading }),

      clearChat: () => set({ messages: [] }),
    }),
    {
      name: 'baturgarden-chat',
      partialize: (state) => ({ messages: state.messages.slice(-40) }),
    }
  )
)
