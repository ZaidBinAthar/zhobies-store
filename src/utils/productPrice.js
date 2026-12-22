import { BUSINESS_CONTACT } from './businessContact'
import { getCurrentUser } from './authService'

// Canonical public origin WhatsApp must be able to reach when it crawls the
// share link. Override with VITE_PUBLIC_SITE_URL if the domain changes.
const PUBLIC_SITE_URL = (
  import.meta.env.VITE_PUBLIC_SITE_URL || 'https://binafzal.vercel.app'
).replace(/\/+$/, '')

export function asksPriceOnWhatsapp(product) {
  return product?.priceOnWhatsapp === true
}

// Returns a direct public image URL, or '' when the image cannot be resolved
// to one (e.g. local base64 data URLs uploaded from the admin panel).
export function productImageUrl(image) {
  if (typeof image !== 'string') return ''
  const value = image.trim()
  if (!value || value.startsWith('data:')) return ''
  if (/^https?:\/\//i.test(value)) return value
  if (value.startsWith('/')) return `${PUBLIC_SITE_URL}${value}`
  return ''
}

// Public HTTPS page WhatsApp crawls (server-side, no JavaScript) to render a
// product preview card with the photo, name and description.
export function productShareUrl(product) {
  if (!product) return ''
  if (product.id !== undefined && product.id !== null && product.id !== '') {
    return `${PUBLIC_SITE_URL}/products/${encodeURIComponent(product.id)}`
  }
  return productImageUrl(product.image)
}

// Name of the signed-in customer (from their Google account), or ''.
export function currentCustomerName() {
  const user = getCurrentUser()
  return (user?.fullName || user?.username || '').trim()
}

// Appends the signed-in customer's name to a WhatsApp message so the shop
// knows who is reaching out.
export function withCustomerName(message, customerName) {
  const name = (customerName ?? currentCustomerName()).trim()
  return name ? `${message}\n— ${name}` : message
}

export function askPriceMessage(productName, shareUrl, customerName) {
  const name = productName?.trim() || 'this product'
  const message = withCustomerName(
    `Hi! I would like to know the price of ${name}.`,
    customerName
  )
  return shareUrl ? `${message}\n${shareUrl}` : message
}

export function askPriceWhatsappUrl(productName, shareUrl, customerName) {
  return `https://wa.me/${BUSINESS_CONTACT.phoneDigits}?text=${encodeURIComponent(
    askPriceMessage(productName, shareUrl, customerName)
  )}`
}
