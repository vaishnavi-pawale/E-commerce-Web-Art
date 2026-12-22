import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { CURRENCIES, getCurrencyMeta } from '../lib/currency'

function FlagBadge({ code }) {
  if (code === 'IN') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="5.33" fill="#FF9933" />
        <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
        <rect y="10.67" width="24" height="5.33" fill="#138808" />
        <circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" strokeWidth="0.7" />
      </svg>
    )
  }
  if (code === 'US') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="16" fill="#B22234" />
        <rect y="2.3" width="24" height="2" fill="#FFF" />
        <rect y="6.3" width="24" height="2" fill="#FFF" />
        <rect y="10.3" width="24" height="2" fill="#FFF" />
        <rect width="10" height="8.5" fill="#3C3B6E" />
      </svg>
    )
  }
  if (code === 'GB') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="16" fill="#012169" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#FFF" strokeWidth="3" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
        <path d="M12 0V16M0 8H24" stroke="#FFF" strokeWidth="4.5" />
        <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.5" />
      </svg>
    )
  }
  if (code === 'EU') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="16" fill="#003399" />
        <circle cx="12" cy="8" r="4.2" fill="none" stroke="#FFCC00" strokeWidth="1.2" strokeDasharray="1.1 1.1" />
      </svg>
    )
  }
  if (code === 'CA') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="16" fill="#FFF" />
        <rect width="6" height="16" fill="#D52B1E" />
        <rect x="18" width="6" height="16" fill="#D52B1E" />
        <circle cx="12" cy="8" r="2.2" fill="#D52B1E" />
      </svg>
    )
  }
  if (code === 'AU') {
    return (
      <svg viewBox="0 0 24 16" className="w-[18px] h-[12px] rounded-[2px] shrink-0" aria-hidden="true">
        <rect width="24" height="16" fill="#00008B" />
        <rect width="11" height="8" fill="#012169" />
        <path d="M5.5 0V8M0 4H11" stroke="#FFF" strokeWidth="2" />
        <path d="M5.5 0V8M0 4H11" stroke="#C8102E" strokeWidth="1" />
        <circle cx="18" cy="5" r="1" fill="#FFF" />
        <circle cx="16" cy="11" r="1" fill="#FFF" />
        <circle cx="20" cy="10" r="1" fill="#FFF" />
      </svg>
    )
  }
  return (
    <span className="inline-flex items-center justify-center w-[18px] h-[12px] rounded-[2px] bg-forest/10 text-[8px] font-semibold text-forest">
      {code}
    </span>
  )
}

/**
 * Floating currency pill pinned on the left edge — matching the exact
 * floating Indian flag + INR dropdown visible in all 5 reference screenshots.
 */
export function FloatingCurrency() {
  const { currency, setCurrency } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const active = getCurrencyMeta(currency)

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} className="fixed left-4 top-[36%] z-40 hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 bg-white border border-[#e3d9d7] rounded-[6px] px-2.5 py-1.5 shadow-[0_3px_12px_rgba(44,50,46,0.12)] hover:shadow-[0_4px_16px_rgba(44,50,46,0.18)] transition-shadow text-[12px] font-medium text-[#2d2422]"
        aria-label="Change currency"
      >
        <FlagBadge code={active.flag} />
        <span>{active.code}</span>
        <ChevronDown className="w-3 h-3 text-[#665c59]" strokeWidth={1.7} />
      </button>

      {open && (
        <div className="mt-1.5 bg-white border border-[#e3d9d7] rounded-[8px] shadow-xl py-1 w-40">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => {
                setCurrency(c.code)
                setOpen(false)
              }}
              className={`w-full px-3 py-1.5 text-left text-[12.5px] flex items-center gap-2 hover:bg-blush-soft ${
                c.code === currency ? 'font-semibold text-ink bg-blush-soft/70' : 'text-ink-soft'
              }`}
            >
              <FlagBadge code={c.flag} />
              <span>{c.code}</span>
              <span className="ml-auto text-ink-muted">{c.symbol}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
