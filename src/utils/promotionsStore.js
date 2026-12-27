const STORAGE_KEY = 'binafzal_promotions_v1'

function readPromotions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writePromotions(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  window.dispatchEvent(new Event('promotionsUpdated'))
}

function computeStatus(promo) {
  const now = Date.now()
  const startsAt = promo.startsAt ? new Date(promo.startsAt).getTime() : now
  const endsAt = promo.endsAt ? new Date(promo.endsAt).getTime() : now
  const usageLimit =
    promo.usageLimit !== null && promo.usageLimit !== undefined && promo.usageLimit !== ''
      ? Number(promo.usageLimit)
      : null
  const usageCount = Number(promo.usageCount || 0)

  if (promo.isActive === false) return 'paused'
  if (usageLimit !== null && usageCount >= usageLimit) return 'exhausted'
  if (now < startsAt) return 'scheduled'
  if (now > endsAt) return 'expired'
  return 'active'
}

function withStatus(promo) {
  return {
    ...promo,
    status: computeStatus(promo),
  }
}

export function invalidatePromotionsCache() {
  window.dispatchEvent(new Event('promotionsUpdated'))
}

export async function fetchActivePromotions() {
  const all = readPromotions().map(withStatus)
  return all.filter((p) => p.status === 'active')
}

export async function fetchAdminPromotions() {
  return readPromotions()
    .map(withStatus)
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
}

export async function createPromotion(payload) {
  const list = readPromotions()
  const cleanCode = payload.couponCode ? String(payload.couponCode).trim().toUpperCase() : ''

  if (cleanCode && list.some((p) => (p.couponCode || '').toUpperCase() === cleanCode)) {
    throw new Error(`Coupon code "${cleanCode}" already exists.`)
  }

  const nowIso = new Date().toISOString()
  const newPromo = {
    id: Date.now(),
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    promoType: payload.promoType || 'festival',
    discountType: payload.discountType || 'percentage',
    discountValue: Number(payload.discountValue || 0),
    couponCode: cleanCode,
    targetScope: payload.targetScope || 'all',
    targetCategory: payload.targetCategory || '',
    targetProductIds: Array.isArray(payload.targetProductIds)
      ? payload.targetProductIds.map(Number).filter(Boolean)
      : [],
    minOrderAmount: Number(payload.minOrderAmount || 0),
    maxDiscountAmount: payload.maxDiscountAmount ? Number(payload.maxDiscountAmount) : null,
    usageLimit: payload.usageLimit ? Number(payload.usageLimit) : null,
    usageCount: 0,
    startsAt: payload.startsAt || nowIso,
    endsAt: payload.endsAt,
    isActive: payload.isActive !== false,
    bannerText: String(payload.bannerText || '').trim(),
    badgeText: String(payload.badgeText || '').trim(),
    createdAt: nowIso,
    updatedAt: nowIso,
  }

  writePromotions([newPromo, ...list])
  return withStatus(newPromo)
}

export async function updatePromotion(payload) {
  const list = readPromotions()
  const id = Number(payload.id)
  const idx = list.findIndex((p) => Number(p.id) === id)
  if (idx === -1) throw new Error('Promotion not found')

  const cleanCode =
    payload.couponCode !== undefined
      ? String(payload.couponCode || '').trim().toUpperCase()
      : list[idx].couponCode || ''

  if (
    cleanCode &&
    list.some((p) => Number(p.id) !== id && (p.couponCode || '').toUpperCase() === cleanCode)
  ) {
    throw new Error(`Coupon code "${cleanCode}" already exists.`)
  }

  const updated = {
    ...list[idx],
    ...payload,
    id,
    couponCode: cleanCode,
    updatedAt: new Date().toISOString(),
  }

  list[idx] = updated
  writePromotions(list)
  return withStatus(updated)
}

export async function deletePromotion(id) {
  const list = readPromotions().filter((p) => Number(p.id) !== Number(id))
  writePromotions(list)
  return true
}

export async function validateCouponOnServer({ code, subtotal, productId = null, category = '' }) {
  const cleanCode = String(code || '').trim().toUpperCase()
  if (!cleanCode) throw new Error('Please enter a coupon code.')

  const list = readPromotions().map(withStatus)
  const promo = list.find((p) => (p.couponCode || '').toUpperCase() === cleanCode)
  if (!promo) throw new Error('Invalid coupon code.')

  if (promo.status === 'paused') throw new Error('This promotion is currently paused.')
  if (promo.status === 'scheduled') throw new Error('This promotion has not started yet.')
  if (promo.status === 'expired') throw new Error('This coupon code has expired.')
  if (promo.status === 'exhausted') throw new Error('This coupon code has reached its usage limit.')

  const orderSubtotal = Number(subtotal || 0)
  if (promo.minOrderAmount > 0 && orderSubtotal < promo.minOrderAmount) {
    throw new Error(`Minimum order of ${formatPKR(promo.minOrderAmount)} required for this coupon.`)
  }

  if (
    promo.targetScope === 'category' &&
    category &&
    promo.targetCategory.toLowerCase() !== String(category).toLowerCase()
  ) {
    throw new Error(`This coupon only applies to ${promo.targetCategory} items.`)
  }

  if (
    promo.targetScope === 'product' &&
    productId &&
    !(promo.targetProductIds || []).includes(Number(productId))
  ) {
    throw new Error('This coupon does not apply to the selected product.')
  }

  let discountAmount = 0
  if (promo.discountType === 'percentage') {
    discountAmount = Math.round((orderSubtotal * Number(promo.discountValue || 0)) / 100)
    if (promo.maxDiscountAmount !== null && promo.maxDiscountAmount !== undefined && discountAmount > promo.maxDiscountAmount) {
      discountAmount = promo.maxDiscountAmount
    }
  } else {
    discountAmount = Math.min(orderSubtotal, Math.round(Number(promo.discountValue || 0)))
  }

  return {
    valid: true,
    discountAmount,
    finalTotal: Math.max(0, orderSubtotal - discountAmount),
    promotion: promo,
  }
}

export async function redeemCouponOnServer(id) {
  if (!id) return null
  const list = readPromotions()
  const idx = list.findIndex((p) => Number(p.id) === Number(id))
  if (idx === -1) return null
  list[idx] = {
    ...list[idx],
    usageCount: Number(list[idx].usageCount || 0) + 1,
    updatedAt: new Date().toISOString(),
  }
  writePromotions(list)
  return withStatus(list[idx])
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
