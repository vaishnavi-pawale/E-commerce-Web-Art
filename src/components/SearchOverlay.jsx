import { useState, useMemo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/currency'
import { getOptimizedImageUrl } from '../lib/cloudinary'

export function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen, products, currency } = useStore()
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery('')
    }
  }, [isSearchOpen])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products.slice(0, 6)
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    )
  }, [query, products])

  if (!isSearchOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col" role="dialog" aria-modal="true" aria-label="Search shop">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={() => setIsSearchOpen(false)}
      />
      <div className="relative bg-blush border-b border-blush-border shadow-xl z-10 px-5 sm:px-8 py-6">
        <div className="max-w-[720px] mx-auto">
          <div className="flex items-center gap-3 border border-[#7d726f] rounded-[8px] bg-white px-4 h-[48px]">
            <Search className="w-4 h-4 text-ink-soft shrink-0" strokeWidth={1.6} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tote bags, bookmarks, stickers, postcards, notebooks…"
              className="flex-1 bg-transparent text-[14px] text-ink placeholder-ink-muted focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              aria-label="Close search"
              className="p-1 text-ink-soft hover:text-ink"
            >
              <X className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>

          <div className="mt-4 max-h-[55vh] overflow-y-auto divide-y divide-blush-border/70">
            {results.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-soft">
                No treasures matched “{query}”.
              </p>
            ) : (
              results.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="flex items-center gap-3.5 py-3 hover:bg-blush-soft/70 px-2 rounded-[8px] transition-colors"
                >
                  <img
                    src={getOptimizedImageUrl(product.image, {
                      publicId: product.cloudinaryPublicId,
                      width: 120,
                      height: 150,
                      crop: 'fill',
                    })}
                    alt={product.title}
                    className="w-12 h-14 object-cover rounded-[6px] border border-blush-border bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-ink truncate">{product.title}</p>
                    <p className="text-[12px] text-ink-muted capitalize">{product.category}</p>
                  </div>
                  <p className="text-[13.5px] text-ink tabular-nums">
                    {formatPrice(product.priceInr, currency)}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
