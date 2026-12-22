import { useStore } from '../context/StoreContext'

export function Toast() {
  const { toast } = useStore()
  if (!toast) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
      <div className="bg-forest text-[#f7f3ee] text-[13px] px-5 py-2.5 rounded-full shadow-lg border border-white/10 whitespace-nowrap">
        {toast.message}
      </div>
    </div>
  )
}
