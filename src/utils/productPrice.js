import { BUSINESS_CONTACT } from './businessContact'

export function asksPriceOnWhatsapp(product) {
  return product?.priceOnWhatsapp === true
}

export function askPriceMessage(productName) {
  const name = productName?.trim() || 'this product'
  return `Hi! I would like to know the price of ${name}.`
}

export function askPriceWhatsappUrl(productName) {
  return `https://wa.me/${BUSINESS_CONTACT.phoneDigits}?text=${encodeURIComponent(askPriceMessage(productName))}`
}
