import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import { useToastStore } from '@/stores/useToastStore'

export default function ToastContainer() {
  const { toasts, dismiss } = useToastStore()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            t.type === 'success'
              ? 'bg-leaf text-white border-leaf-600'
              : t.type === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : 'bg-darkslate text-white border-slate-700'
          }`}
        >
          {t.type === 'success' && <CheckCircle size={18} className="shrink-0" />}
          {t.type === 'error' && <AlertCircle size={18} className="shrink-0" />}
          {t.type === 'info' && <Info size={18} className="shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="opacity-70 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
