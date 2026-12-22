/**
 * Cloudinary Image Optimization Helper (Free Tier)
 *
 * When VITE_CLOUDINARY_CLOUD_NAME is configured:
 *  - Public IDs (e.g. "orange-boy-shop/tote-keeper") are delivered via
 *    https://res.cloudinary.com/<cloud>/image/upload/f_auto,q_auto,w_<width>,c_limit/<publicId>
 *  - External URLs can optionally be routed via Cloudinary Fetch URLs when desired.
 *
 * When unconfigured (local dev / initial deploy), local bundled assets in /images/...
 * or original URLs are served seamlessly so images always render.
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const DEFAULT_FOLDER = import.meta.env.VITE_CLOUDINARY_FOLDER || 'orange-boy-shop'

export const isCloudinaryConfigured = Boolean(
  CLOUD_NAME && !CLOUD_NAME.includes('your-cloud-name')
)

/**
 * Build an optimized Cloudinary URL for a product or UI image.
 * @param {string} src - Local path (/images/...), full URL, or Cloudinary public_id
 * @param {object} options
 * @param {string} [options.publicId] - Explicit Cloudinary public ID
 * @param {number} [options.width=800] - Target width in px
 * @param {number} [options.height] - Optional target height in px
 * @param {'limit'|'fill'|'fit'} [options.crop='limit'] - Resize mode
 * @param {string} [options.quality='auto'] - Quality transform
 */
export function getOptimizedImageUrl(
  src,
  { publicId, width = 800, height, crop = 'limit', quality = 'auto' } = {}
) {
  if (!isCloudinaryConfigured) {
    return src
  }

  const transforms = ['f_auto', `q_${quality}`, `w_${width}`, `c_${crop}`]
  if (height) transforms.push(`h_${height}`)
  if (crop === 'fill') transforms.push('g_auto')
  const transformStr = transforms.join(',')

  // If explicit Cloudinary publicId is provided
  if (publicId) {
    const cleanId = publicId.replace(/^\/+/, '')
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transformStr}/${cleanId}`
  }

  // If src is already a Cloudinary URL, inject transforms
  if (typeof src === 'string' && src.includes('res.cloudinary.com/')) {
    return src.replace('/image/upload/', `/image/upload/${transformStr}/`)
  }

  // If src is an external HTTPS URL, use Cloudinary fetch optimization
  if (typeof src === 'string' && /^https?:\/\//.test(src) && !src.includes('drive.google.com')) {
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/fetch/${transformStr}/${encodeURIComponent(src)}`
  }

  // Otherwise fallback to local asset path (e.g. /images/...) so Vite serves it reliably
  return src
}

/**
 * Generate a responsive srcSet string for Cloudinary-backed images.
 */
export function getResponsiveSrcSet(src, publicId, widths = [400, 600, 900, 1200]) {
  if (!isCloudinaryConfigured || (!publicId && !(typeof src === 'string' && src.includes('res.cloudinary.com/')))) {
    return undefined
  }
  return widths
    .map((w) => `${getOptimizedImageUrl(src, { publicId, width: w })} ${w}w`)
    .join(', ')
}

export function getCloudinaryFolder() {
  return DEFAULT_FOLDER
}
