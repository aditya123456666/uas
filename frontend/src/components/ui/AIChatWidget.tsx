import { useState, useRef, useEffect } from 'react'
import { Send, Bot, Loader2, Sparkles, ShoppingCart, Trash2, Check } from 'lucide-react'
import { useChatStore } from '@/stores/useChatStore'
import { useCartStore } from '@/stores/useCartStore'
import api from '@/services/api'
import { fruitEmoji } from '@/utils/fruitEmoji'

const CONSULTATION_CHIPS = [
  'Cara menyimpan buah agar awet dan tidak cepat busuk?',
  'Rekomendasi olahan & resep buah segar',
  'Buah apa yang bagus untuk daya tahan tubuh?',
]

export default function AIChatWidget() {
  const [input, setInput] = useState('')
  const [addedId, setAddedId] = useState<number | null>(null)
  const { messages, isLoading, addMessage, setLoading, clearChat } = useChatStore()
  const addToCart = useCartStore((s) => s.addItem)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleAddRecommendation = (product: any) => {
    addToCart(product, 1)
    setAddedId(product.id)
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev))
    }, 1500)
  }

  const sendMessage = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? input).trim()
    if (!prompt || isLoading) return
    if (!customPrompt) setInput('')

    addMessage({ role: 'user', content: prompt })
    setLoading(true)

    try {
      const { data } = await api.post('/ai/chat', { prompt })
      addMessage({
        role: 'assistant',
        content: data.reply || 'Berikut informasi seputar buah untuk Anda.',
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
      })
    } catch (error: any) {
      const errorMsg =
        error?.response?.status === 422
          ? 'Pertanyaan terlalu panjang (maksimal 1000 karakter).'
          : 'Maaf, koneksi ke AI Konsultan sedang terganggu. Pastikan backend Laravel berjalan.'

      addMessage({
        role: 'assistant',
        content: errorMsg,
        recommendations: [],
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden flex flex-col h-[500px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-leaf to-leaf-600 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm">AI Konsultan Buah</h3>
            <p className="text-xs text-white/80">Khusus nutrisi, olahan & penyimpanan buah</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition"
            title="Bersihkan tampilan chat"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-cream-50 border-b border-amber-100 flex gap-1.5 overflow-x-auto">
        {CONSULTATION_CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => sendMessage(chip)}
            disabled={isLoading}
            className="shrink-0 text-xs bg-white border border-amber-200 hover:border-citrus text-darkslate px-2.5 py-1 rounded-full transition disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/70">
        {messages.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <Sparkles size={32} className="mx-auto mb-3 text-citrus-400" />
            <p className="text-sm font-medium text-darkslate">Halo! Ada yang bisa dibantu seputar buah?</p>
            <p className="text-xs mt-1 max-w-xs mx-auto">
              Saya khusus melayani konsultasi gizi buah, tips penyimpanan awet, resep olahan, & pilihan buah segar.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-citrus text-white rounded-br-md'
                  : 'bg-white border border-gray-100 shadow-sm text-darkslate rounded-bl-md'
              }`}
            >
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>

              {/* Kartu Rekomendasi Buah (Otomatis tersembunyi jika array kosong / topik di luar buah) */}
              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="mt-3 space-y-2 pt-2.5 border-t border-gray-100">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    Rekomendasi Buah Segar
                  </p>
                  {msg.recommendations.map((rec) => {
                    const isAdded = addedId === rec.product.id
                    return (
                      <button
                        key={rec.product.id}
                        onClick={() => handleAddRecommendation(rec.product)}
                        className="flex items-start justify-between gap-2.5 w-full text-left bg-citrus-50 hover:bg-citrus-100 text-citrus-800 rounded-xl px-3 py-2.5 transition group"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">
                            {fruitEmoji(rec.product.name)} {rec.product.name} — Rp
                            {Number(rec.product.price_per_kg).toLocaleString('id-ID')}/kg
                          </div>
                          {rec.reason && (
                            <p className="text-[11px] text-citrus-700/85 mt-0.5 line-clamp-2 leading-snug">
                              {rec.reason}
                            </p>
                          )}
                        </div>
                        <div
                          className={`shrink-0 p-1.5 rounded-lg transition mt-0.5 ${
                            isAdded
                              ? 'bg-leaf text-white'
                              : 'bg-white/80 group-hover:bg-citrus group-hover:text-white text-citrus-700'
                          }`}
                          title="Tambah 1 kg ke keranjang"
                        >
                          {isAdded ? <Check size={14} /> : <ShoppingCart size={14} />}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm flex items-center gap-2 text-xs text-gray-500">
              <Loader2 size={16} className="animate-spin text-citrus" />
              Meracik saran buah terbaik...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t border-gray-100">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Tanyakan seputar buah-buahan..."
            maxLength={1000}
            className="input-field flex-1 text-sm py-2"
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            className="btn-primary py-2 px-4 disabled:opacity-50"
          >
            <Send size={17} />
          </button>
        </div>
      </div>
    </div>
  )
}