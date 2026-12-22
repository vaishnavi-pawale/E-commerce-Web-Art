import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Plus, Minus, ArrowLeft, Check } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/currency'
import { getOptimizedImageUrl } from '../lib/cloudinary'
import { ProductCard } from '../components/ProductCard'

export function ProductDetailPage() {
  const { slug } = useParams()
  const { products, addToCart, currency } = useStore()
  const product = products.find((p) => p.slug === slug || p.id === slug)
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  const related = useMemo(() => {
    if (!product) return []
    return products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
  }, [products, product])

  if (!product) {
    return (
      <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-24 text-center">
        <h1 className="font-serif text-3xl text-ink">Treasure not found</h1>
        <p className="mt-2 text-sm text-ink-soft">
          This item may have moved or sold out completely.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-6 h-11 rounded-[8px] border border-[#4e4542] text-sm text-ink hover:bg-forest hover:text-white transition-colors"
        >
          Back to shop
        </Link>
      </main>
    )
  }

  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image]
  const currentSrc = gallery[activeImage] || product.image

  return (
    <main className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-16">
      <Link
        to={`/collections/${product.category}`}
        className="inline-flex items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink transition-colors mb-7"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
        Back to {product.category}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Image gallery */}
        <div className="space-y-3">
          <div className="relative rounded-[12px] overflow-hidden border border-blush-border bg-white aspect-[4/5]">
            <img
              src={getOptimizedImageUrl(currentSrc, {
                publicId: activeImage === 0 ? product.cloudinaryPublicId : undefined,
                width: 1000,
                height: 1250,
                crop: 'fill',
              })}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {!product.inStock && (
              <span className="absolute left-3.5 bottom-3.5 bg-forest text-[#f7f3ee] text-[12px] px-3.5 py-1 rounded-full">
                Sold out
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3">
              {gallery.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-24 rounded-[8px] overflow-hidden border transition-all ${
                    i === activeImage
                      ? 'border-forest ring-1 ring-forest'
                      : 'border-blush-border opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getOptimizedImageUrl(img, { width: 220, height: 260, crop: 'fill' })}
                    alt={`${product.title} view ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Add to cart */}
        <div className="space-y-5 md:pt-2">
          <p className="text-[11.5px] uppercase tracking-[0.14em] text-ink-muted">
            The orange boy memory shop
          </p>
          <h1 className="font-serif text-[34px] sm:text-[40px] font-normal leading-[1.15] text-ink">
            {product.title}
          </h1>
          <p className="text-[20px] text-ink tabular-nums">
            {formatPrice(product.priceInr, currency)}
          </p>

          <p className="text-[14.5px] leading-[1.7] text-[#554c49]">{product.description}</p>

          {product.inStock && (
            <div className="pt-2 space-y-3">
              <div>
                <p className="text-[12.5px] text-ink-soft mb-2">Quantity</p>
                <div className="inline-flex items-center border border-[#7c726e] rounded-[8px] bg-transparent h-[42px]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center text-ink hover:bg-blush-soft rounded-l-[8px]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-[14px] tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center text-ink hover:bg-blush-soft rounded-r-[8px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => addToCart(product, qty, true)}
                className="w-full h-[46px] rounded-[8px] border border-[#3f3633] bg-forest text-[#f7f3ee] text-[14px] hover:bg-forest-light transition-colors"
              >
                Add to cart · {formatPrice(product.priceInr * qty, currency)}
              </button>
            </div>
          )}

          {!product.inStock && (
            <button
              type="button"
              disabled
              className="w-full h-[46px] rounded-[8px] border border-[#e2d7d5] text-[#aba09d] text-[14px] cursor-not-allowed"
            >
              Sold out
            </button>
          )}

          {product.details && product.details.length > 0 && (
            <div className="pt-5 border-t border-blush-border space-y-2.5">
              <p className="text-[13px] font-semibold text-ink">Details</p>
              <ul className="space-y-2">
                {product.details.map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-[13.5px] text-ink-soft">
                    <Check className="w-4 h-4 text-forest shrink-0 mt-0.5" strokeWidth={1.7} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[12.5px] text-ink-muted pt-2">
            Please expect your order to be shipped after a week. Secure payments via Razorpay
            (UPI, Cards, Netbanking &amp; international cards).
          </p>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#efe2e1]">
          <h2 className="font-serif text-[28px] font-normal text-ink mb-6">
            You may also like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
