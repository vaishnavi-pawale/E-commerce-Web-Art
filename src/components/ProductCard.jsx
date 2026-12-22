import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/currency'
import { getOptimizedImageUrl, getResponsiveSrcSet } from '../lib/cloudinary'

export function ProductCard({ product }) {
  const { addToCart, currency } = useStore()
  const imgUrl = getOptimizedImageUrl(product.image, {
    publicId: product.cloudinaryPublicId,
    width: 700,
    height: 875,
    crop: 'fill',
  })
  const srcSet = getResponsiveSrcSet(product.image, product.cloudinaryPublicId, [360, 560, 760])

  return (
    <article className="group bg-[#fff7f7] border border-blush-border rounded-[10px] overflow-hidden flex flex-col product-card-shadow">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-[#f8eceb]"
      >
        <img
          src={imgUrl}
          srcSet={srcSet}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.035]"
        />
        {!product.inStock && (
          <span className="absolute left-2.5 bottom-2.5 bg-forest text-[#f7f3ee] text-[11px] font-medium px-3 py-1 rounded-full leading-none tracking-[0.01em] shadow-sm">
            Sold out
          </span>
        )}
      </Link>

      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          <Link
            to={`/product/${product.slug}`}
            className="block text-[13.5px] leading-[1.4] text-ink hover:underline underline-offset-2 line-clamp-2 min-h-[38px]"
          >
            {product.title}
          </Link>
          <p className="mt-1.5 text-[14px] text-[#3c322f] tabular-nums">
            {formatPrice(product.priceInr, currency)}
          </p>
        </div>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={() => addToCart(product, 1, true)}
          className={`mt-4 w-full h-[42px] rounded-[8px] text-[13.5px] transition-colors duration-200 ${
            product.inStock
              ? 'border border-[#4e4542] text-ink bg-transparent hover:bg-forest hover:border-forest hover:text-[#f7f3ee]'
              : 'border border-[#e2d7d5] text-[#aba09d] bg-transparent cursor-not-allowed'
          }`}
        >
          {product.inStock ? 'Add to cart' : 'Sold out'}
        </button>
      </div>
    </article>
  )
}
