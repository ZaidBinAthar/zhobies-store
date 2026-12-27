const PROMOTIONS_ENDPOINT =
  import.meta.env.VITE_NEON_FUNCTION_PROMOTIONS_URL || '/api/promotions'

let cachedActivePromotions = null
let lastFetchedAt = 0
const CACHE_TTL_MS = 60 * 1000

async function parseJsonSafe(res) {
  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('Promotions API is only available on Vercel or `vercel dev`.')
  }
  return res.json()
}

export function invalidatePromotionsCache() {
  cachedActivePromotions = null
  lastFetchedAt = 0
  window.dispatchEvent(new Event('promotionsUpdated'))
}

export async function fetchActivePromotions(force = false) {
  const now = Date.now()
  if (!force && cachedActivePromotions && now - lastFetchedAt < CACHE_TTL_MS) {
    return cachedActivePromotions
  }
  try {
    const res = await fetch(PROMOTIONS_ENDPOINT)
    const contentType = res.headers.get('content-type') || ''
    if (!res.ok || !contentType.includes('application/json')) {
      return cachedActivePromotions || []
    }
    const json = await res.json()
    if (json.success && Array.isArray(json.data)) {
      cachedActivePromotions = json.data
      lastFetchedAt = now
      return cachedActivePromotions
    }
    return cachedActivePromotions || []
  } catch {
    return cachedActivePromotions || []
  }
}

export async function fetchAdminPromotions() {
  const res = await fetch(`${PROMOTIONS_ENDPOINT}?mode=admin`)
  const json = await parseJsonSafe(res)
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to load promotions')
  }
  return json.data || []
}

export async function createPromotion(payload) {
  const res = await fetch(PROMOTIONS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await parseJsonSafe(res)
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to create promotion')
  }
  invalidatePromotionsCache()
  return json.data
}

export async function updatePromotion(payload) {
  const res = await fetch(PROMOTIONS_ENDPOINT, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await parseJsonSafe(res)
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to update promotion')
  }
  invalidatePromotionsCache()
  return json.data
}

export async function deletePromotion(id) {
  const res = await fetch(`${PROMOTIONS_ENDPOINT}?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  const json = await parseJsonSafe(res)
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to delete promotion')
  }
  invalidatePromotionsCache()
  return true
}

export async function validateCouponOnServer({ code, subtotal, productId = null, category = '' }) {
  const res = await fetch(`${PROMOTIONS_ENDPOINT}?action=apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'apply', code, subtotal, productId, category }),
  })
  const json = await parseJsonSafe(res)
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Invalid coupon code')
  }
  return json.data
}

export async function redeemCouponOnServer(id) {
  if (!id) return null
  try {
    const res = await fetch(`${PROMOTIONS_ENDPOINT}?action=redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'redeem', id }),
    })
    const json = await parseJsonSafe(res)
    invalidatePromotionsCache()
    return json.success ? json.data : null
  } catch {
    return null
  }
}

export function parsePriceNumber(priceStr) {
  if (typeof priceStr === 'number') return Number.isFinite(priceStr) ? priceStr : 0
  if (!priceStr) return 0
  const digits = String(priceStr).replace(/[^\d.]/g, '')
  const num = parseFloat(digits)
  return Number.isFinite(num) ? num : 0
}

export function formatPKR(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0))
  return `PKR ${num.toLocaleString('en-PK')}`
}

function isPromotionCurrentlyActive(promo, nowMs = Date.now()) {
  if (!promo || promo.isActive === false) return false
  const startsAt = promo.startsAt ? new Date(promo.startsAt).getTime() : nowMs
  const endsAt = promo.endsAt ? new Date(promo.endsAt).getTime() : nowMs
  if (nowMs < startsAt || nowMs > endsAt) return false
  if (promo.usageLimit !== null && promo.usageLimit !== undefined && promo.usageCount >= promo.usageLimit) {
    return false
  }
  return true
}

export function getBestProductDiscount(product, activePromotions = []) {
  const originalPrice = parsePriceNumber(product?.price)
  if (
    !product ||
    product.priceOnWhatsapp ||
    originalPrice <= 0 ||
    !Array.isArray(activePromotions) ||
    activePromotions.length === 0
  ) {
    return {
      hasDiscount: false,
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: 0,
      discountLabel: '',
      promotion: null,
    }
  }

  const nowMs = Date.now()
  let best = null

  for (const promo of activePromotions) {
    if (!isPromotionCurrentlyActive(promo, nowMs)) continue
    if (promo.promoType === 'coupon') continue

    const scope = promo.targetScope || 'all'
    if (scope === 'category') {
      if (!product.category || product.category.toLowerCase() !== String(promo.targetCategory || '').toLowerCase()) {
        continue
      }
    } else if (scope === 'product') {
      const ids = Array.isArray(promo.targetProductIds) ? promo.targetProductIds.map(Number) : []
      if (!ids.includes(Number(product.id))) continue
    }

    let discountAmount = 0
    if (promo.discountType === 'percentage') {
      discountAmount = Math.round((originalPrice * Number(promo.discountValue || 0)) / 100)
      if (promo.maxDiscountAmount !== null && promo.maxDiscountAmount !== undefined && discountAmount > promo.maxDiscountAmount) {
        discountAmount = promo.maxDiscountAmount
      }
    } else {
      discountAmount = Math.min(originalPrice, Math.round(Number(promo.discountValue || 0)))
    }

    if (discountAmount <= 0) continue

    if (!best || discountAmount > best.discountAmount) {
      const badge =
        promo.badgeText ||
        (promo.discountType === 'percentage'
          ? `${promo.discountValue}% OFF`
          : `SAVE ${formatPKR(promo.discountValue)}`)
      best = {
        hasDiscount: true,
        originalPrice,
        discountedPrice: Math.max(0, originalPrice - discountAmount),
        discountAmount,
        discountLabel: badge,
        promotion: promo,
      }
    }
  }

  return (
    best || {
      hasDiscount: false,
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: 0,
      discountLabel: '',
      promotion: null,
    }
  )
}

export function getActiveBannerPromotions(activePromotions = []) {
  const nowMs = Date.now()
  return (activePromotions || []).filter(
    (p) =>
      isPromotionCurrentlyActive(p, nowMs) &&
      (p.promoType === 'festival' || p.promoType === 'flash' || Boolean(p.bannerText))
  )
}
