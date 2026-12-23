import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { ProductCard } from '../components/ProductCard'
import { getOptimizedImageUrl } from '../lib/cloudinary'

const CATEGORY_TILES = [
  {
    title: 'Postcards',
    subtitle: '350 GSM gouache art sets',
    to: '/collections/postcards',
    image: '/images/koi-lotus-pond.jpg',
    publicId: 'orange-boy-shop/koi-lotus-pond',
  },
  {
    title: 'Notebooks',
    subtitle: 'Stories & memories inside',
    to: '/collections/notebooks',
    image: '/images/lotus-woman-sun.jpg',
    publicId: 'orange-boy-shop/lotus-woman-sun',
  },
  {
    title: 'Stickers',
    subtitle: 'Vinyl packs & memo pads',
    to: '/collections/stickers',
    image: '/images/tabby-cat-watercolor.jpg',
    publicId: 'orange-boy-shop/tabby-cat-watercolor',
  },
  {
    title: 'Tote bags',
    subtitle: 'Heavyweight art canvas',
    to: '/collections/totebags',
    image: '/images/pastel-roses-full.jpg',
    publicId: 'orange-boy-shop/pastel-roses-full',
  },
  {
    title: 'Bookmarks',
    subtitle: 'Cut with care on matte stock',
    to: '/collections/bookmarks',
    image: '/images/daisy-kraft-hand.jpg',
    publicId: 'orange-boy-shop/daisy-kraft-hand',
  },
]

const GALLERY_IMAGES = [
  { src: '/images/crimson-eye-closeup.jpg', alt: 'Crimson orange eye painting' },
  { src: '/images/golden-leaf-flower.jpg', alt: 'Golden bronze leaf piece on blush paper' },
  { src: '/images/starry-night-eye-full.jpg', alt: 'Starry night moon eye illustration' },
  { src: '/images/donut-sunburst-sketch.jpg', alt: 'Sunburst donut sketchbook drawing' },
  { src: '/images/daisy-kraft-bottle.jpg', alt: 'Daisy painted green glass bottle and kraft painting' },
  { src: '/images/pastel-roses-palette.jpg', alt: 'Pastel roses watercolor painting' },
]

export function HomePage() {
  const { products } = useStore()
  const featuredTotes = products.filter((p) => p.category === 'totebags').slice(0, 4)
  const featuredStickers = products.filter((p) => p.category === 'stickers').slice(0, 4)

  return (
    <main className="pb-10">
      {/* Editorial Hero Section — scaled to span ~2 scrolled pages */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky left editorial copy anchored across the 2-page artwork scroll */}
          <div className="lg:col-span-5 lg:sticky lg:top-16 lg:min-h-[82vh] flex flex-col justify-center space-y-6 py-4 lg:py-8">
            <p className="text-[12.5px] tracking-[0.16em] uppercase text-ink-muted">
              Original Artwork &amp; Keepsakes
            </p>
            <h1 className="font-serif text-[44px] sm:text-[58px] lg:text-[68px] font-normal leading-[1.06] tracking-[-0.02em] text-ink">
              Tiny treasures for hearts that miss home
            </h1>
            <p className="text-[16px] sm:text-[17px] leading-[1.75] text-[#554c49] max-w-[480px]">
              Hand-painted gouache postcards, 350 GSM matte bookmarks, cozy canvas tote bags,
              story-filled notebooks, and playful stickers — crafted with love and packed gently in
              our studio.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                to="/collections/totebags"
                className="h-[48px] px-8 rounded-[8px] bg-forest text-[#f7f3ee] text-[14.5px] inline-flex items-center gap-2 hover:bg-forest-light transition-colors"
              >
                Shop tote bags
                <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </Link>
              <Link
                to="/mail-club"
                className="h-[48px] px-7 rounded-[8px] border border-[#4e4542] text-ink text-[14.5px] inline-flex items-center hover:bg-blush-soft transition-colors"
              >
                Join the mail club
              </Link>
            </div>
            <p className="hidden lg:block pt-8 text-[12px] tracking-[0.08em] uppercase text-ink-muted">
              Scroll to explore the studio triptych ↓
            </p>
          </div>

          {/* 2-page tall triptych artwork gallery from the Google Drive folder */}
          <div className="lg:col-span-7 flex flex-col gap-10 sm:gap-12">
            {/* Page 1: Full-height hero koi painting */}
            <figure className="space-y-3">
              <div className="rounded-[16px] overflow-hidden border border-blush-border bg-white shadow-sm">
                <img
                  src={getOptimizedImageUrl('/images/koi-lotus-pond.jpg', {
                    publicId: 'orange-boy-shop/koi-lotus-pond',
                    width: 1200,
                  })}
                  alt="Hand-painted orange koi and lotus pond artwork"
                  className="w-full h-[65vh] sm:h-[86vh] min-h-[480px] object-cover"
                />
              </div>
              <figcaption className="flex items-center justify-between text-[12.5px] text-ink-muted px-1">
                <span>01 · Koi &amp; lotus pond</span>
                <span>Original gouache painting</span>
              </figcaption>
            </figure>

            {/* Page 2: Tall side-by-side companion artworks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 items-start">
              <figure className="space-y-3">
                <div className="rounded-[16px] overflow-hidden border border-blush-border bg-white shadow-sm">
                  <img
                    src={getOptimizedImageUrl('/images/lotus-woman-sun.jpg', {
                      publicId: 'orange-boy-shop/lotus-woman-sun',
                      width: 900,
                    })}
                    alt="Ink portrait surrounded by lotus flowers and golden sun"
                    className="w-full h-[58vh] sm:h-[84vh] min-h-[440px] object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-[12.5px] text-ink-muted px-1">
                  <span>02 · Golden sun &amp; lotus</span>
                  <span>Ink illustration</span>
                </figcaption>
              </figure>

              <figure className="space-y-3 sm:mt-16">
                <div className="rounded-[16px] overflow-hidden border border-blush-border bg-white shadow-sm">
                  <img
                    src={getOptimizedImageUrl('/images/golden-leaf-flower.jpg', {
                      publicId: 'orange-boy-shop/golden-leaf-flower',
                      width: 900,
                    })}
                    alt="Bronze leaf craft piece on blush pink paper"
                    className="w-full h-[58vh] sm:h-[78vh] min-h-[420px] object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-[12.5px] text-ink-muted px-1">
                  <span>03 · Bronze leaf keepsake</span>
                  <span>Mixed media on blush</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Collection */}
      <section className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-10 border-t border-[#efe2e1]">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-[30px] sm:text-[34px] font-normal text-ink">
            Shop by collection
          </h2>
          <Link
            to="/collections/bookmarks"
            className="text-[13.5px] text-ink underline underline-offset-4 hover:opacity-70"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_TILES.map((cat) => (
            <Link
              key={cat.to}
              to={cat.to}
              className="group bg-[#fff7f7] border border-blush-border rounded-[10px] overflow-hidden product-card-shadow flex flex-col"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#f8eceb]">
                <img
                  src={getOptimizedImageUrl(cat.image, {
                    publicId: cat.publicId,
                    width: 500,
                    height: 625,
                    crop: 'fill',
                  })}
                  alt={cat.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-3.5">
                <p className="font-serif text-[18px] text-ink leading-snug">{cat.title}</p>
                <p className="text-[12px] text-ink-muted mt-0.5">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Tote bags & pouches (matching screenshot 4 grid) */}
      <section className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-[30px] sm:text-[34px] font-normal text-ink">
            Tote bags & pouches
          </h2>
          <Link
            to="/collections/totebags"
            className="text-[13.5px] text-ink underline underline-offset-4 hover:opacity-70"
          >
            See all 7 →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {featuredTotes.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial Story Banner — scaled to span ~2 scrolled pages */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-20">
        <div className="bg-[#fff7f7] border border-blush-border rounded-[16px] grid grid-cols-1 md:grid-cols-2 items-start">
          {/* Left full-bleed stacked artworks spanning ~2 viewport heights */}
          <div className="flex flex-col">
            <div className="overflow-hidden rounded-t-[16px] md:rounded-tr-none md:rounded-tl-[16px]">
              <img
                src={getOptimizedImageUrl('/images/daisy-kraft-hand.jpg', {
                  publicId: 'orange-boy-shop/daisy-kraft-hand',
                  width: 1200,
                })}
                alt="Hand holding white daisy painting on kraft paper"
                className="w-full h-[70vh] md:h-[96vh] min-h-[520px] object-cover block"
              />
            </div>
            <div className="overflow-hidden border-t border-blush-border/70 md:rounded-bl-[16px]">
              <img
                src={getOptimizedImageUrl('/images/daisy-kraft-bottle.jpg', {
                  publicId: 'orange-boy-shop/daisy-kraft-bottle',
                  width: 1200,
                })}
                alt="White daisy kraft painting beside a hand-painted emerald glass bottle"
                className="w-full h-[70vh] md:h-[96vh] min-h-[520px] object-cover block"
              />
            </div>
          </div>

          {/* Right sticky editorial panel centered gracefully across the 2-page scroll */}
          <div className="p-8 sm:p-14 lg:p-20 md:sticky md:top-0 md:min-h-[96vh] flex flex-col justify-center">
            <p className="text-[12.5px] uppercase tracking-[0.16em] text-ink-muted">
              Childhood Nostalgia Monthly Mail Club
            </p>
            <h2 className="mt-4 font-serif text-[36px] sm:text-[46px] lg:text-[54px] font-normal text-ink leading-[1.12] tracking-[-0.015em]">
              A quiet letter &amp; miniature art print at your doorstep every month
            </h2>
            <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.78] text-[#554c49] max-w-[490px]">
              Every envelope carries a newly illustrated postcard, a custom sticker sheet, and a
              warm handwritten-style note inspired by peeling oranges at dusk and slow small-town
              afternoons.
            </p>

            <div className="mt-8 pt-6 border-t border-blush-border/80 space-y-2.5 text-[14px] text-[#554c49] max-w-[440px]">
              <p className="text-[11.5px] uppercase tracking-[0.14em] text-ink-muted mb-3">
                Inside every monthly envelope
              </p>
              <p>01 · One 350 GSM gouache art postcard</p>
              <p>02 · One custom matte vinyl sticker sheet</p>
              <p>03 · One folded studio story letter &amp; wax-style seal</p>
            </div>

            <div className="mt-9">
              <Link
                to="/mail-club"
                className="h-[48px] px-8 rounded-[8px] border border-[#4e4542] text-ink text-[14.5px] inline-flex items-center hover:bg-forest hover:border-forest hover:text-[#f7f3ee] transition-colors"
              >
                Explore the mail club
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Stickers & notepad (matching screenshot 5 grid) */}
      <section className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-[30px] sm:text-[34px] font-normal text-ink">
            Stickers & notepad
          </h2>
          <Link
            to="/collections/stickers"
            className="text-[13.5px] text-ink underline underline-offset-4 hover:opacity-70"
          >
            See all 9 →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {featuredStickers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* From the studio artwork wall — showcasing the rest of the Drive gallery */}
      <section className="max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 pb-6 border-t border-[#efe2e1]">
        <div className="text-center max-w-lg mx-auto mb-8">
          <h2 className="font-serif text-[28px] sm:text-[32px] font-normal text-ink">
            From the studio desk
          </h2>
          <p className="mt-2 text-[14px] text-ink-soft">
            Original paintings, sketchbook corners, and work-in-progress studies behind every print.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {GALLERY_IMAGES.map((img) => (
            <div
              key={img.src}
              className="aspect-square rounded-[10px] overflow-hidden border border-blush-border bg-white group"
            >
              <img
                src={getOptimizedImageUrl(img.src, { width: 500, height: 500, crop: 'fill' })}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
