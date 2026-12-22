import { useState, useMemo, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { COLLECTIONS, getProductsByCategory } from '../data/products'
import { ProductCard } from '../components/ProductCard'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'alpha-asc', label: 'Alphabetically, A-Z' },
  { value: 'alpha-desc', label: 'Alphabetically, Z-A' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
]

export function CollectionPage({ categorySlug }) {
  const { products } = useStore()
  const collection = COLLECTIONS[categorySlug] || COLLECTIONS.totebags
  const rawProducts = useMemo(
    () => getProductsByCategory(products, collection.slug),
    [products, collection.slug]
  )

  const [availability, setAvailability] = useState('all') // 'all' | 'in_stock' | 'out_of_stock'
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState(collection.defaultSort || 'featured')
  const [openFilter, setOpenFilter] = useState(null) // 'availability' | 'price' | null
  const [sortOpen, setSortOpen] = useState(false)
  const filtersRef = useRef(null)
  const sortRef = useRef(null)

  useEffect(() => {
    setSortBy(collection.defaultSort || 'featured')
    setAvailability('all')
    setMinPrice('')
    setMaxPrice('')
    setOpenFilter(null)
    setSortOpen(false)
  }, [collection.slug, collection.defaultSort])

  useEffect(() => {
    const close = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) {
        setOpenFilter(null)
      }
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const inStockCount = rawProducts.filter((p) => p.inStock).length
  const outOfStockCount = rawProducts.filter((p) => !p.inStock).length
  const highestPrice = useMemo(
    () => Math.max(0, ...rawProducts.map((p) => p.priceInr)),
    [rawProducts]
  )

  const filteredProducts = useMemo(() => {
    let list = [...rawProducts]

    if (availability === 'in_stock') list = list.filter((p) => p.inStock)
    if (availability === 'out_of_stock') list = list.filter((p) => !p.inStock)

    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      list = list.filter((p) => p.priceInr >= Number(minPrice))
    }
    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      list = list.filter((p) => p.priceInr <= Number(maxPrice))
    }

    switch (sortBy) {
      case 'best-selling':
        list.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
        break
      case 'alpha-asc':
        list.sort((a, b) => a.title.localeCompare(b.title))
        break
      case 'alpha-desc':
        list.sort((a, b) => b.title.localeCompare(a.title))
        break
      case 'price-asc':
        list.sort((a, b) => a.priceInr - b.priceInr)
        break
      case 'price-desc':
        list.sort((a, b) => b.priceInr - a.priceInr)
        break
      case 'featured':
      default:
        list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        break
    }

    return list
  }, [rawProducts, availability, minPrice, maxPrice, sortBy])

  const hasActiveFilter = availability !== 'all' || minPrice !== '' || maxPrice !== ''

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-12 pb-16 min-h-[68vh]">
      {/* Exact editorial serif collection heading */}
      <h1 className="font-serif text-[36px] sm:text-[42px] font-normal tracking-[-0.01em] text-ink leading-[1.15]">
        {collection.title}
      </h1>

      {/* Optional collection description matching the reference screenshots verbatim */}
      {collection.introParagraphs && collection.introParagraphs.length > 0 && (
        <div className="mt-5 max-w-[590px] space-y-4 text-[14.5px] leading-[1.68] text-[#554c49]">
          {collection.introParagraphs.map((block, idx) =>
            block.heading ? (
              <p key={idx} className="font-semibold text-[#3f3633] text-[14.5px]">
                {block.heading}
              </p>
            ) : (
              <p key={idx}>{block.text}</p>
            )
          )}
        </div>
      )}

      {/* Filter & Sort bar */}
      <div className="mt-9 sm:mt-10 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#5a504d]">
        <div className="flex items-center gap-5" ref={filtersRef}>
          <span className="text-[#5a504d]">Filter:</span>

          {/* Availability dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenFilter(openFilter === 'availability' ? null : 'availability')}
              className="flex items-center gap-1 text-[#4c423f] hover:text-ink hover:underline underline-offset-4 transition-colors"
            >
              <span>Availability</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${openFilter === 'availability' ? 'rotate-180' : ''}`}
                strokeWidth={1.5}
              />
            </button>

            {openFilter === 'availability' && (
              <div className="absolute left-0 mt-2.5 w-60 bg-white border border-blush-border rounded-[8px] shadow-lg z-30">
                <div className="px-4 py-2.5 border-b border-blush-border/80 flex items-center justify-between text-[12px]">
                  <span className="text-ink-soft">
                    {availability === 'all' ? '0 selected' : '1 selected'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAvailability('all')}
                    className="underline underline-offset-2 text-ink hover:opacity-70"
                  >
                    Reset
                  </button>
                </div>
                <div className="p-3 space-y-2.5 text-[13px] text-ink">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availability === 'in_stock'}
                      onChange={() =>
                        setAvailability(availability === 'in_stock' ? 'all' : 'in_stock')
                      }
                      className="rounded border-[#b5a7a5] accent-forest"
                    />
                    <span>In stock ({inStockCount})</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={availability === 'out_of_stock'}
                      onChange={() =>
                        setAvailability(availability === 'out_of_stock' ? 'all' : 'out_of_stock')
                      }
                      className="rounded border-[#b5a7a5] accent-forest"
                    />
                    <span>Out of stock ({outOfStockCount})</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Price dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenFilter(openFilter === 'price' ? null : 'price')}
              className="flex items-center gap-1 text-[#4c423f] hover:text-ink hover:underline underline-offset-4 transition-colors"
            >
              <span>Price</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${openFilter === 'price' ? 'rotate-180' : ''}`}
                strokeWidth={1.5}
              />
            </button>

            {openFilter === 'price' && (
              <div className="absolute left-0 mt-2.5 w-72 bg-white border border-blush-border rounded-[8px] shadow-lg z-30">
                <div className="px-4 py-2.5 border-b border-blush-border/80 flex items-center justify-between text-[12px]">
                  <span className="text-ink-soft">
                    The highest price is Rs. {highestPrice.toLocaleString('en-IN')}.00
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice('')
                      setMaxPrice('')
                    }}
                    className="underline underline-offset-2 text-ink hover:opacity-70"
                  >
                    Reset
                  </button>
                </div>
                <div className="p-4 flex items-center gap-3">
                  <div className="flex-1 flex items-center border border-blush-border rounded-[6px] px-2.5 h-9 bg-blush-soft/40">
                    <span className="text-xs text-ink-muted mr-1.5">₹</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="From"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-transparent text-[13px] text-ink focus:outline-none"
                    />
                  </div>
                  <div className="flex-1 flex items-center border border-blush-border rounded-[6px] px-2.5 h-9 bg-blush-soft/40">
                    <span className="text-xs text-ink-muted mr-1.5">₹</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="To"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-transparent text-[13px] text-ink focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setAvailability('all')
                setMinPrice('')
                setMaxPrice('')
              }}
              className="text-[12px] underline underline-offset-4 text-ink hover:opacity-70"
            >
              Remove all
            </button>
          )}
        </div>

        {/* Sort & Product Count */}
        <div className="flex items-center gap-4 ml-auto">
          <div className="flex items-center gap-2" ref={sortRef}>
            <span className="text-[#5a504d]">Sort by:</span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                aria-expanded={sortOpen}
                className="flex items-center gap-2 text-[13px] text-[#3d3431] hover:text-ink transition-colors py-1"
              >
                <span>{SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Featured'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#5a504d] transition-transform ${sortOpen ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {sortOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-blush-border rounded-[8px] shadow-lg py-1 z-30">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.value)
                        setSortOpen(false)
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] hover:bg-blush-soft transition-colors ${
                        opt.value === sortBy ? 'font-medium text-ink bg-blush-soft/70' : 'text-ink-soft'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <span className="text-[#6c625f] tabular-nums whitespace-nowrap">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </span>
        </div>
      </div>

      {/* 4-column product grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-16 py-16 text-center border border-blush-border rounded-[10px] bg-blush-soft/50">
          <p className="font-serif text-2xl text-ink">No products match your filters</p>
          <button
            type="button"
            onClick={() => {
              setAvailability('all')
              setMinPrice('')
              setMaxPrice('')
            }}
            className="mt-4 px-5 h-10 rounded-[8px] border border-[#4e4542] text-sm text-ink hover:bg-forest hover:text-white transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  )
}
