import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, MessageCircle, Package, Star, Tag, X, Loader2 } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { fetchProducts, getLocalProducts, getStockLabel } from '../utils/productsStore'
import ProductImage from '../components/ProductImage'
import { CountdownTimer } from '../components/PromoBanner'
import { getReviewsSummary } from '../utils/reviewsStore'
import PageHeader from '../components/PageHeader'
import ImageZoomViewer from '../components/ImageZoomViewer'
import ProductReviews from '../components/ProductReviews'
import { askPriceMessage, askPriceWhatsappUrl, asksPriceOnWhatsapp, productShareUrl, withCustomerName } from '../utils/productPrice'
import {
  fetchActivePromotions,
  getBestProductDiscount,
  validateCouponOnServer,
  redeemCouponOnServer,
  formatPKR,
  parsePriceNumber,
} from '../utils/promotionsStore'

const WHATSAPP_NUMBER = '923247201988'
const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'Custom']

export default function ProductDetails() {
  const { productId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [products, setProducts] = useState(() => getLocalProducts())
  const [loading, setLoading] = useState(true)
  const [selection, setSelection] = useState({ productId: null })
  const [activePromotions, setActivePromotions] = useState([])
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)

  useEffect(() => {
    fetchActivePromotions().then(setActivePromotions)
  }, [])

  useEffect(() => {
    let active = true
    fetchProducts()
      .then((data) => {
        if (active && data) setProducts(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const handleProductsUpdated = () => setProducts(getLocalProducts())
    window.addEventListener('products_updated', handleProductsUpdated)
    return () => {
      active = false
      window.removeEventListener('products_updated', handleProductsUpdated)
    }
  }, [])

  const product = useMemo(
    () => products.find((item) => String(item.id) === productId),
    [products, productId]
  )
  const relatedProducts = useMemo(() => {
    if (!product?.category) return []
    return products
      .filter(
        (item) =>
          String(item.id) !== String(product.id) &&
          String(item.category || '').toLowerCase() === product.category.toLowerCase()
      )
      .slice(0, 4)
  }, [products, product])

  const activeTab = searchParams.get('tab') === 'reviews' ? 'reviews' : 'details'
  const images = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : [product?.image || '/collection-formal.jpg']
  const sizes = Array.isArray(product?.sizes) && product.sizes.length > 0
    ? product.sizes
    : DEFAULT_SIZES
  const colors = Array.isArray(product?.colors) ? product.colors : []
  const currentSelection = selection.productId === productId ? selection : null
  const activeImage = images.includes(currentSelection?.image) ? currentSelection.image : images[0]
  const selectedSize = sizes.includes(currentSelection?.size) ? currentSelection.size : sizes[0]
  const selectedColor = colors.includes(currentSelection?.color)
    ? currentSelection.color
    : colors[0] || null
  const reviewSummary = product ? getReviewsSummary(product.id) : null

  const updateSelection = (field, value) => {
    setSelection((current) => ({
      ...(current.productId === productId ? current : { productId }),
      [field]: value,
    }))
  }

  const selectTab = (tab) => {
    const nextParams = new URLSearchParams(searchParams)
    if (tab === 'reviews') {
      nextParams.set('tab', 'reviews')
    } else {
      nextParams.delete('tab')
    }
    setSearchParams(nextParams, { replace: true })
  }

  if (!product && loading) {
    return (
      <>
        <PageHeader badge="Product Details" title="Loading" highlight="Product" />
        <div className="max-w-7xl mx-auto px-6 py-16 text-center text-sm text-neutral-500">
          Loading product details…
        </div>
      </>
    )
  }

  if (!product) {
    return (
      <>
        <PageHeader badge="Product Details" title="Product" highlight="Not Found" />
        <div className="max-w-7xl mx-auto px-6 py-16 text-center">
          <Package size={40} className="mx-auto mb-4 text-[#b8860b]" />
          <p className={`mb-6 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            This product is unavailable or may have been removed.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#b8860b] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#d4a017] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Products
          </Link>
        </div>
      </>
    )
  }

  const hidePrice = asksPriceOnWhatsapp(product)
  const priceDiscount = getBestProductDiscount(product, activePromotions)
  const orderPrice = priceDiscount.hasDiscount ? formatPKR(priceDiscount.discountedPrice) : product.price
  const stockInfo = getStockLabel(product)
  const stockLabel = stockInfo ? stockInfo.label : (product.inStock === false ? 'Made to order' : 'In stock')
  const stockColor = stockInfo
    ? (stockInfo.tone === 'ok' ? 'text-emerald-500' : stockInfo.tone === 'low' ? 'text-amber-500' : 'text-red-500')
    : (product.inStock === false ? 'text-amber-500' : 'text-emerald-500')
  const productLink = productShareUrl(product)
  const orderMessage = withCustomerName(
    `Hi! I would like to order ${product.name} (Size: ${selectedSize}${selectedColor ? `, Color: ${selectedColor}` : ''}, ${orderPrice}).`
  )
  const whatsappText = hidePrice
    ? askPriceMessage(product.name, productLink)
    : productLink
    ? `${orderMessage}\n${productLink}`
    : orderMessage

  return (
    <>
      <main className="max-w-7xl mx-auto px-6 py-10 pt-32 sm:py-14 sm:pt-36">
        <Link
          to="/products"
          className={`inline-flex items-center gap-2 mb-7 text-xs uppercase tracking-wider font-semibold transition-colors ${
            isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#8b6508]'
          }`}
        >
          <ArrowLeft size={14} />
          Back to Products
        </Link>

        <div className="flex items-center gap-1 border-b border-[#b8860b]/20 mb-8" role="tablist" aria-label="Product information">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'details'}
            onClick={() => selectTab('details')}
            className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-[#b8860b] text-[#d4a017]'
                : 'border-transparent text-neutral-500 hover:text-[#b8860b]'
            }`}
          >
            Product Details
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            onClick={() => selectTab('reviews')}
            className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
              activeTab === 'reviews'
                ? 'border-[#b8860b] text-[#d4a017]'
                : 'border-transparent text-neutral-500 hover:text-[#b8860b]'
            }`}
          >
            Reviews ({reviewSummary.total})
          </button>
        </div>

        {activeTab === 'details' ? (
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">
            <div>
              <ImageZoomViewer
                src={activeImage}
                alt={product.name}
                badge={product.badge}
                className="h-[320px] sm:h-[440px] border border-[#b8860b]/25 shadow-xl"
              />
              {images.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={`${image.slice(0, 32)}-${index}`}
                      onClick={() => updateSelection('image', image)}
                      aria-label={`View product image ${index + 1}`}
                      className={`w-14 h-14 border-2 overflow-hidden transition-colors ${
                        activeImage === image
                          ? 'border-[#d4a017]'
                          : 'border-[#b8860b]/25 hover:border-[#b8860b]/70'
                      }`}
                    >
                      <ProductImage src={image} alt={`${product.name} view ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`border p-5 sm:p-6 ${
              isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white shadow-sm'
            }`}>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#b8860b] font-semibold">
                  {product.category} Collection
                </span>
                <span className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold ${stockColor}`}>
                  <Check size={12} />
                  {stockLabel}
                </span>
              </div>

              <h2 className={`font-serif text-2xl sm:text-3xl font-bold ${
                isDark ? 'text-white' : 'text-neutral-900'
              }`}>
                {product.name}
              </h2>
              {hidePrice ? (
                <a
                  href={askPriceWhatsappUrl(product.name, productLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-lg font-serif font-bold text-[#25D366] hover:underline"
                >
                  <MessageCircle size={18} />
                  Ask price on WhatsApp
                </a>
              ) : priceDiscount.hasDiscount ? (
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  <span className="text-[#d4a017] font-semibold text-2xl font-mono">
                    {formatPKR(priceDiscount.discountedPrice)}
                  </span>
                  <span className="text-neutral-500 line-through text-sm font-mono">
                    {product.price}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                    {priceDiscount.discountLabel}
                  </span>
                </div>
              ) : (
                <div className="mt-3 text-2xl font-serif font-bold text-[#d4a017]">
                  {product.price}
                </div>
              )}

              <button
                type="button"
                onClick={() => selectTab('reviews')}
                className="inline-flex items-center gap-2 mt-4 text-sm text-[#d4a017] hover:underline"
              >
                <Star size={15} className="fill-[#d4a017]" />
                <span>{reviewSummary.average || 5}.0</span>
                <span className="text-neutral-500">({reviewSummary.total} reviews)</span>
              </button>

              <p className={`text-sm leading-relaxed mt-6 ${
                isDark ? 'text-neutral-300' : 'text-neutral-600'
              }`}>
                {product.description || 'Contact us for more product details.'}
              </p>

              <div className="mt-7">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-neutral-500">
                    Choose size
                  </span>
                  <Link to="/about" className="text-[10px] text-[#d4a017] hover:underline">
                    Size guide
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => updateSelection('size', size)}
                      className={`min-w-11 h-10 px-3 text-xs font-semibold border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#b8860b] text-white border-[#b8860b]'
                          : isDark
                          ? 'bg-[#171410] border-[#b8860b]/25 text-neutral-300 hover:border-[#b8860b]'
                          : 'bg-neutral-50 border-neutral-300 text-neutral-800 hover:border-[#b8860b]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div className="mt-6">
                  <span className="block text-[10px] uppercase tracking-wider font-semibold text-neutral-500 mb-2">
                    Available colors: <span className="normal-case text-[#d4a017]">{selectedColor}</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {product.colors.map((color, index) => (
                      <button
                        type="button"
                        key={`${color}-${index}`}
                        onClick={() => updateSelection('color', color)}
                        aria-label={`Select color ${color}`}
                        aria-pressed={selectedColor === color}
                        className={`w-8 h-8 rounded-full border-2 transition-transform ${
                          selectedColor === color
                            ? 'border-[#d4a017] scale-110 shadow-md'
                            : 'border-neutral-400/60 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-3">
                <a
                  href={hidePrice ? askPriceWhatsappUrl(product.name, productLink) : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-gradient-to-r from-[#b8860b] to-[#d4a017] text-[#0d0b09] text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#b8860b]/20 hover:brightness-110 transition-all"
                >
                  <MessageCircle size={16} />
                  {hidePrice ? 'Ask price on WhatsApp' : 'Order on WhatsApp'}
                </a>
                <Link
                  to="/contact"
                  className={`block w-full py-3 text-center text-xs uppercase tracking-wider font-semibold border transition-colors ${
                    isDark
                      ? 'border-[#b8860b]/30 text-[#d4a017] hover:bg-[#b8860b]/10'
                      : 'border-[#b8860b]/40 text-[#8b6508] hover:bg-[#b8860b]/10'
                  }`}
                >
                  Book custom measurement
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <section aria-label={`Reviews for ${product.name}`} className={`border p-6 sm:p-8 ${
            isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white shadow-sm'
          }`}>
            <ProductReviews productId={product.id} productName={product.name} />
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="mt-14" aria-labelledby="related-products-heading">
            <div className="mb-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#b8860b] font-semibold">
                More from {product.category}
              </p>
              <h2
                id="related-products-heading"
                className={`mt-1 font-serif text-2xl sm:text-3xl font-bold ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                Related Products
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((relatedProduct) => {
                const discount = getBestProductDiscount(relatedProduct, activePromotions)
                return (
                  <Link
                    key={relatedProduct.id}
                    to={`/products/${relatedProduct.id}`}
                    className={`group overflow-hidden border transition-colors ${
                      isDark
                        ? 'border-[#b8860b]/20 bg-[#120f0c] hover:border-[#b8860b]/50'
                        : 'border-[#b8860b]/20 bg-white hover:border-[#b8860b]/50'
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-neutral-900">
                      <ProductImage
                        src={relatedProduct.image || '/collection-formal.jpg'}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 sm:p-4">
                      <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                        {relatedProduct.category}
                      </p>
                      <h3 className={`mt-1 font-serif font-semibold text-sm line-clamp-2 group-hover:text-[#d4a017] ${
                        isDark ? 'text-white' : 'text-neutral-900'
                      }`}>
                        {relatedProduct.name}
                      </h3>
                      {asksPriceOnWhatsapp(relatedProduct) ? (
                        <p className="mt-2 text-xs font-semibold text-[#25D366]">Ask price on WhatsApp</p>
                      ) : discount.hasDiscount ? (
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-semibold font-mono text-[#d4a017]">
                            {formatPKR(discount.discountedPrice)}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-500 line-through">
                            {relatedProduct.price}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm font-semibold font-mono text-[#d4a017]">
                          {relatedProduct.price}
                        </p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </main>
    </>
  )
}
