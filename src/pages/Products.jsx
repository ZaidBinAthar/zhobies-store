import { useState, useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Search,
  Star,
  ArrowRight,
  X,
  Package,
  MessageCircle,
  LayoutGrid,
  List,
} from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { fetchProducts, getLocalProducts, getCachedProductsAsync, getStockLabel } from '../utils/productsStore'
import ProductImage from '../components/ProductImage'
import PromoBanner from '../components/PromoBanner'
import { getReviewsSummary } from '../utils/reviewsStore'
import { askPriceWhatsappUrl, asksPriceOnWhatsapp, productShareUrl, withCustomerName } from '../utils/productPrice'
import { fetchActivePromotions, getBestProductDiscount, formatPKR } from '../utils/promotionsStore'

const WHATSAPP_NUMBER = '923247201988'

const quickChips = [
  { label: 'All Garments', category: 'All' },
  { label: 'Formal Suits', category: 'Formal' },
  { label: 'Royal Kurtas', category: 'Traditional' },
  { label: 'Casual Fleece', category: 'Casual' },
  { label: 'Under PKR 6,000', query: 'under 6000' },
  { label: 'Bestsellers', badge: 'Bestseller' },
]

export default function Products() {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const isDark = theme === 'dark'

  const [products, setProducts] = useState(() => getLocalProducts())
  const [activePromotions, setActivePromotions] = useState([])
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('search') || '')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [sortBy, setSortBy] = useState('featured') // 'featured', 'price-asc', 'price-desc', 'rating'
  const [inStockOnly, setInStockOnly] = useState(false)
  // Storefront product view: 'grid' (default card view) or 'list'
  const [viewMode, setViewMode] = useState('grid')

  const activeCategory = searchParams.get('category') || 'All'
  const searchContainerRef = useRef(null)

  // Listen to searchParams updates from external routes (e.g. /products?search=...)
  useEffect(() => {
    fetchActivePromotions().then(setActivePromotions)
  }, [])

  useEffect(() => {
    const urlSearch = searchParams.get('search')
    if (urlSearch !== null) {
      setSearchTerm(urlSearch)
    }
  }, [searchParams])

  useEffect(() => {
    let active = true
    getCachedProductsAsync().then((cached) => {
      if (active && cached && cached.length > 0) {
        setProducts(cached)
      }
    })
    fetchProducts()
      .then((data) => {
        if (active && data && data.length > 0) setProducts(data)
      })

    const onUpdate = () => setProducts(getLocalProducts())
    window.addEventListener('products_updated', onUpdate)
    window.addEventListener('reviews_updated', onUpdate)
    return () => {
      active = false
      window.removeEventListener('products_updated', onUpdate)
      window.removeEventListener('reviews_updated', onUpdate)
    }
  }, [])

  // Close search suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const categories = ['All', 'Formal', 'Casual', 'Traditional']

  const parsePrice = (priceStr) => {
    if (!priceStr) return 0
    const num = String(priceStr).replace(/[^0-9]/g, '')
    return Number(num) || 0
  }

  // Filtered & Sorted products with Smart Search matching
  const displayProducts = useMemo(() => {
    let result = [...products]

    // Category filter
    if (activeCategory !== 'All') {
      result = result.filter(
        (p) => p.category?.toLowerCase() === activeCategory.toLowerCase()
      )
    }

    // Smart Search matching
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim()

      // Detect "under XXXX" price threshold
      const priceMatch = q.match(/under\s*([0-9,]+)/i)
      const maxPrice = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) : null

      if (maxPrice !== null) {
        result = result.filter((p) => !asksPriceOnWhatsapp(p) && parsePrice(p.price) <= maxPrice)
      } else {
        result = result.filter(
          (p) =>
            p.name?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            p.badge?.toLowerCase().includes(q) ||
            p.price?.toLowerCase().includes(q)
        )
      }
    }

    // In Stock filter
    if (inStockOnly) {
      result = result.filter((p) => p.inStock !== false)
    }

    // Sort
    const sortPrice = (p) => (asksPriceOnWhatsapp(p) ? Number.POSITIVE_INFINITY : parsePrice(p.price))
    if (sortBy === 'price-asc') {
      result.sort((a, b) => sortPrice(a) - sortPrice(b))
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => sortPrice(b) - sortPrice(a))
    } else if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 5) - (a.rating || 5))
    }

    return result
  }, [products, activeCategory, searchTerm, inStockOnly, sortBy])

  // Live Autocomplete Suggestions for Search Input
  const autocompleteSuggestions = useMemo(() => {
    if (!searchTerm.trim()) return []
    const q = searchTerm.toLowerCase().trim()
    return products
      .filter((p) => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q))
      .slice(0, 4)
  }, [searchTerm, products])

  const openProductPage = (product, initialTab = 'details') => {
    const tabQuery = initialTab === 'reviews' ? '?tab=reviews' : ''
    navigate(`/products/${encodeURIComponent(String(product.id))}${tabQuery}`)
  }

  const hasActiveFilters =
    activeCategory !== 'All' || searchTerm.trim() !== '' || inStockOnly || sortBy !== 'featured'

  const clearAllFilters = () => {
    searchParams.delete('category')
    searchParams.delete('search')
    setSearchParams(searchParams)
    setSearchTerm('')
    setInStockOnly(false)
    setSortBy('featured')
  }

  const handleChipClick = (chip) => {
    if (chip.category) {
      if (chip.category === 'All') {
        searchParams.delete('category')
        setSearchParams(searchParams)
      } else {
        setSearchParams({ category: chip.category })
      }
      setSearchTerm('')
    } else if (chip.query) {
      setSearchTerm(chip.query)
    } else if (chip.badge) {
      setSearchTerm(chip.badge)
    }
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-12 sm:pb-16">
        <PromoBanner className="mb-6 rounded-xl border" />
        {/* ── Smart Search & Filter Control Bar ── */}
        <div
          className={`p-4 sm:p-6 border mb-6 sm:mb-8 transition-colors ${
            isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white shadow-sm'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
            {/* Smart Search Input with Live Autocomplete Dropdown */}
            <div ref={searchContainerRef} className="relative flex-1 w-full lg:max-w-md">
              <Search size={16} className="absolute left-3.5 top-3.5 text-[#b8860b]" />
              <input
                type="text"
                value={searchTerm}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Smart Search by garment, fabric, or 'under 6000'..."
                className={`w-full pl-10 pr-10 py-2.5 text-xs transition-all border focus:outline-none ${
                  isDark
                    ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-500'
                    : 'bg-[#faf8f5] border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                }`}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-3 text-neutral-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}

              {/* Autocomplete Predictions Dropdown */}
              {isSearchFocused && autocompleteSuggestions.length > 0 && (
                <div
                  className={`absolute left-0 right-0 top-full mt-1 border shadow-2xl z-40 overflow-hidden ${
                    isDark ? 'bg-[#0f0d0a] border-[#b8860b]/30 text-white' : 'bg-white border-neutral-300'
                  }`}
                >
                  <div className="p-2 border-b border-[#b8860b]/15 text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold flex items-center justify-between">
                    <span>Instant Matches</span>
                    <span className="text-neutral-500">Press to view</span>
                  </div>
                  {autocompleteSuggestions.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSearchTerm(item.name)
                        setIsSearchFocused(false)
                        openProductPage(item)
                      }}
                      className={`p-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isDark ? 'hover:bg-[#b8860b]/15' : 'hover:bg-amber-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image || '/collection-formal.jpg'}
                          alt={item.name}
                          className="w-8 h-8 object-cover border border-[#b8860b]/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-xs font-serif font-bold block truncate">{item.name}</span>
                          <span className="text-[10px] text-neutral-500">{item.category}</span>
                        </div>
                      </div>
                      <span className="text-xs text-[#d4a017] font-semibold shrink-0">
                        {asksPriceOnWhatsapp(item) ? 'Ask on WhatsApp' : item.price}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {categories.map((cat) => {
                const isSelected = activeCategory.toLowerCase() === cat.toLowerCase()
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      if (cat === 'All') {
                        searchParams.delete('category')
                        setSearchParams(searchParams)
                      } else {
                        setSearchParams({ category: cat })
                      }
                    }}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer rounded-full ${
                      isSelected
                        ? 'bg-[#b8860b] text-white shadow-md shadow-[#b8860b]/20 border border-[#b8860b]'
                        : isDark
                        ? 'bg-[#171410] border border-[#b8860b]/15 text-neutral-400 hover:text-[#d4a017]'
                        : 'bg-[#faf8f5] border border-[#b8860b]/20 text-neutral-600 hover:text-[#b8860b]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>

            {/* Sort & Availability Controls */}
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 sm:gap-4">
              <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-[160px]">
                <span className="uppercase tracking-wider text-neutral-500 text-[10px] shrink-0">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`w-full sm:w-auto px-3 py-2 text-xs border focus:outline-none cursor-pointer ${
                    isDark
                      ? 'bg-[#171410] border-[#b8860b]/20 text-white'
                      : 'bg-[#faf8f5] border-[#b8860b]/30 text-neutral-900'
                  }`}
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Customer Rating</option>
                </select>
              </div>

              {/* In-Stock Toggle */}
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none whitespace-nowrap shrink-0">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#b8860b] w-3.5 h-3.5 cursor-pointer"
                />
                <span className={isDark ? 'text-neutral-400' : 'text-neutral-600'}>In Stock Only</span>
              </label>

              {/* View Mode Toggle (icons only) */}
              <div className={`flex items-center border rounded-full overflow-hidden shrink-0 ${isDark ? 'border-[#b8860b]/20' : 'border-[#b8860b]/30 bg-white'}`}>
                <button
                  onClick={() => setViewMode('grid')}
                  title="Card view"
                  aria-label="Card view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-2 transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#b8860b] text-white'
                      : isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-500 hover:text-[#b8860b]'
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  title="List view"
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`p-2 transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#b8860b] text-white'
                      : isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-500 hover:text-[#b8860b]'
                  }`}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Smart Chips Row */}
          <div className="mt-4 pt-3.5 border-t border-[#b8860b]/15 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[10px] uppercase font-semibold text-[#b8860b] tracking-wider shrink-0">
              Quick Filter:
            </span>
            {quickChips.map((chip) => (
              <button
                key={chip.label}
                onClick={() => handleChipClick(chip)}
                className={`px-3 py-1 text-[11px] border rounded-full transition-colors shrink-0 cursor-pointer ${
                  (chip.category && activeCategory.toLowerCase() === chip.category.toLowerCase() && !searchTerm) ||
                  (chip.query && searchTerm.toLowerCase() === chip.query.toLowerCase())
                    ? 'border-[#b8860b] bg-[#b8860b]/20 text-[#d4a017] font-semibold'
                    : isDark
                    ? 'border-[#b8860b]/15 bg-[#171410] text-neutral-400 hover:border-[#b8860b]'
                    : 'border-neutral-300 bg-neutral-50 text-neutral-700 hover:border-[#b8860b]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Active Filters Pill Row */}
          {hasActiveFilters && (
            <div className="mt-3 pt-3 border-t border-[#b8860b]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-neutral-500 text-[11px]">Applied filters:</span>
                {activeCategory !== 'All' && (
                  <span className="px-2.5 py-0.5 bg-[#b8860b]/20 text-[#d4a017] border border-[#b8860b]/40 text-[11px]">
                    Category: {activeCategory}
                  </span>
                )}
                {searchTerm && (
                  <span className="px-2.5 py-0.5 bg-[#b8860b]/20 text-[#d4a017] border border-[#b8860b]/40 text-[11px]">
                    "{searchTerm}"
                  </span>
                )}
                {inStockOnly && (
                  <span className="px-2.5 py-0.5 bg-green-500/20 text-green-400 border border-green-500/40 text-[11px]">
                    In Stock Only
                  </span>
                )}
              </div>
              <button
                onClick={clearAllFilters}
                className="text-neutral-400 hover:text-[#d4a017] underline cursor-pointer text-xs"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* ── Status Bar ── */}
        <div className="flex items-center justify-between mb-8 text-xs text-neutral-500">
          <div>
            Displaying <strong className={isDark ? 'text-white' : 'text-neutral-900'}>{displayProducts.length}</strong> master garments in catalog
          </div>
          <Link
            to="/contact"
            className="text-[#d4a017] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Need Custom Stitching / Specific Measurements?</span>
            <ArrowRight size={12} />
          </Link>
        </div>

        {/* ── Products Grid ── */}
        {displayProducts.length === 0 ? (
          <div
            className={`p-16 border text-center ${
              isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white'
            }`}
          >
            <Package size={48} className="mx-auto text-neutral-500 mb-4" />
            <h3 className={`font-serif text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              No garments found
            </h3>
            <p className={`text-xs max-w-sm mx-auto mb-6 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              We couldn't find any products matching "{searchTerm}". Try clearing your query or explore our standard categories.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-6 py-2.5 bg-[#b8860b] hover:bg-[#d4a017] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="flex flex-col gap-4">
            {displayProducts.map((p) => {
              const revSummary = getReviewsSummary(p.id)
              const shareLink = productShareUrl(p)
              const stockInfo = getStockLabel(p)
              return (
                <div
                  key={p.id}
                  className={`group border rounded-xl transition-all duration-300 flex items-center gap-4 p-3 ${
                    isDark
                      ? 'border-[#b8860b]/20 bg-[#120f0c] hover:border-[#b8860b]/60 shadow-xl'
                      : 'border-[#b8860b]/20 bg-white hover:border-[#b8860b]/60 shadow-md'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openProductPage(p, 'details')}
                    aria-label={`View details for ${p.name}`}
                    className={`relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 overflow-hidden rounded-lg cursor-pointer ${
                      isDark ? 'bg-neutral-950' : 'bg-neutral-100'
                    }`}
                  >
                    <ProductImage
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    {p.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-[#b8860b] text-white shadow-md z-10">
                        {p.badge}
                      </span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-[#b8860b] text-[10px] uppercase font-mono font-medium">ID: #{p.id}</span>
                      <span
                        className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold border ${
                          stockInfo
                            ? stockInfo.tone === 'ok'
                              ? 'bg-green-950/80 text-green-300 border-green-700/60'
                              : stockInfo.tone === 'low'
                                ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                                : 'bg-red-950/80 text-red-300 border-red-700/60'
                            : p.inStock !== false
                              ? 'bg-green-950/80 text-green-300 border-green-700/60'
                              : 'bg-red-950/80 text-red-300 border-red-700/60'
                        }`}
                      >
                        {stockInfo ? stockInfo.label : p.inStock !== false ? 'In Stock' : 'Made to Order'}
                      </span>
                      <button
                        onClick={() => openProductPage(p, 'reviews')}
                        className="flex items-center gap-1 text-[#d4a017] hover:underline cursor-pointer"
                        title="View customer reviews"
                      >
                        <Star size={11} className="fill-[#d4a017]" />
                        <span className="text-xs font-semibold">{revSummary.average || p.rating || 5}.0</span>
                        <span className="text-neutral-500 text-[10px]">({revSummary.total || p.reviews || 30})</span>
                      </button>
                    </div>

                    <h3
                      onClick={() => openProductPage(p, 'details')}
                      className={`font-serif font-bold text-lg line-clamp-1 mt-1 group-hover:text-[#d4a017] transition-colors cursor-pointer ${
                        isDark ? 'text-white' : 'text-neutral-900'
                      }`}
                    >
                      {p.name}
                    </h3>

                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {asksPriceOnWhatsapp(p) ? (
                        <a
                          href={askPriceWhatsappUrl(p.name, shareLink)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#25D366] font-semibold text-sm hover:underline"
                        >
                          <MessageCircle size={14} />
                          Ask price on WhatsApp
                        </a>
                      ) : (
                        (() => {
                          const disc = getBestProductDiscount(p, activePromotions)
                          return disc.hasDiscount ? (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[#d4a017] font-semibold text-base font-mono">
                                {formatPKR(disc.discountedPrice)}
                              </span>
                              <span className="text-neutral-500 line-through text-xs font-mono">
                                {p.price}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                                {disc.discountLabel}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[#d4a017] font-semibold text-base font-mono">{p.price}</span>
                          )
                        })()
                      )}
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500">{p.category}</span>
                      {Array.isArray(p.colors) && p.colors.length > 0 && (
                        <span className="hidden sm:flex items-center gap-1.5">
                          {p.colors.map((c, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-full border border-white/30 inline-block"
                              style={{ backgroundColor: c }}
                              title={c}
                            />
                          ))}
                        </span>
                      )}
                    </div>

                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch gap-2 shrink-0">
                    <a
                      href={asksPriceOnWhatsapp(p)
                        ? askPriceWhatsappUrl(p.name, shareLink)
                        : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            shareLink
                              ? `${withCustomerName(`Hi! I want to order the ${p.name} (${p.price}).`)}\n${shareLink}`
                              : withCustomerName(`Hi! I want to order the ${p.name} (${p.price}).`)
                          )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 text-sm bg-[#b8860b] hover:bg-[#d4a017] text-white transition-colors uppercase font-semibold tracking-wider text-center shadow-sm rounded-full"
                    >
                      {asksPriceOnWhatsapp(p) ? 'Ask Price' : 'WhatsApp Order'}
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((p, idx) => {
              const revSummary = getReviewsSummary(p.id)
              const shareLink = productShareUrl(p)
              const stockInfo = getStockLabel(p)
              return (
                <div
                  key={p.id}
                  className={`group border rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-between ${
                    isDark
                      ? 'border-[#b8860b]/20 bg-[#120f0c] hover:border-[#b8860b]/60 shadow-xl'
                      : 'border-[#b8860b]/20 bg-white hover:border-[#b8860b]/60 shadow-md'
                  }`}
                >
                  <div>
                    {/* Image Container with Zoom & Badges */}
                    <button
                      type="button"
                      onClick={() => openProductPage(p, 'details')}
                      aria-label={`View details for ${p.name}`}
                      className={`relative block w-full h-56 overflow-hidden p-0 text-left cursor-pointer ${
                        isDark ? 'bg-neutral-950' : 'bg-neutral-100'
                      }`}
                    >
                      <ProductImage
                        src={p.image}
                        alt={p.name}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />

                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                        {p.badge && (
                          <span className="px-3 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-[#b8860b] text-white shadow-md">
                            {p.badge}
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 text-[9px] uppercase tracking-wider font-semibold border ${
                            stockInfo
                              ? stockInfo.tone === 'ok'
                                ? 'bg-green-950/80 text-green-300 border-green-700/60'
                                : stockInfo.tone === 'low'
                                  ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                                  : 'bg-red-950/80 text-red-300 border-red-700/60'
                              : p.inStock !== false
                                ? 'bg-green-950/80 text-green-300 border-green-700/60'
                                : 'bg-red-950/80 text-red-300 border-red-700/60'
                          }`}
                        >
                          {stockInfo ? stockInfo.label : p.inStock !== false ? 'In Stock' : 'Made to Order'}
                        </span>
                      </div>

                      <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/80 backdrop-blur-sm text-[10px] text-[#d4a017] border border-[#b8860b]/30 z-10">
                        {p.category}
                      </div>
                    </button>

                    {/* Body Info */}
                    <div className="p-5">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#b8860b] text-[10px] uppercase font-mono font-medium">
                          ID: #{p.id}
                        </span>
                        {/* Rating with click-to-reviews trigger */}
                        <button
                          onClick={() => openProductPage(p, 'reviews')}
                          className="flex items-center gap-1 text-[#d4a017] hover:underline cursor-pointer"
                          title="View customer reviews"
                        >
                          <Star size={12} className="fill-[#d4a017]" />
                          <span className="text-xs font-semibold">{revSummary.average || p.rating || 5}.0</span>
                          <span className="text-neutral-500 text-[10px]">({revSummary.total || p.reviews || 30})</span>
                        </button>
                      </div>

                      <h3
                        onClick={() => openProductPage(p, 'details')}
                        className={`font-serif font-bold text-lg line-clamp-1 group-hover:text-[#d4a017] transition-colors cursor-pointer ${
                          isDark ? 'text-white' : 'text-neutral-900'
                        }`}
                      >
                        {p.name}
                      </h3>

                      {asksPriceOnWhatsapp(p) ? (
                        <a
                          href={askPriceWhatsappUrl(p.name, shareLink)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#25D366] font-semibold text-sm mt-1.5 hover:underline"
                        >
                          <MessageCircle size={14} />
                          Ask price on WhatsApp
                        </a>
                      ) : (
                        (() => {
                          const disc = getBestProductDiscount(p, activePromotions)
                          return disc.hasDiscount ? (
                            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                              <span className="text-[#d4a017] font-semibold text-lg font-mono">
                                {formatPKR(disc.discountedPrice)}
                              </span>
                              <span className="text-neutral-500 line-through text-xs font-mono">
                                {p.price}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                                {disc.discountLabel}
                              </span>
                            </div>
                          ) : (
                            <div className="text-[#d4a017] font-semibold text-lg mt-1.5 font-mono">
                              {p.price}
                            </div>
                          )
                        })()
                      )}

                      {/* Color Swatches */}
                      {Array.isArray(p.colors) && p.colors.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-3">
                          <span className="text-[10px] text-neutral-500 uppercase mr-1">Shades:</span>
                          {p.colors.map((c, i) => (
                            <div
                              key={i}
                              className="w-3.5 h-3.5 rounded-full border border-white/30"
                              style={{ backgroundColor: c }}
                              title={c}
                            />
                          ))}
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Card Actions */}
                  <div
                    className={`p-5 pt-0 border-t ${
                      isDark ? 'border-[#b8860b]/10' : 'border-[#b8860b]/15'
                    } mt-3 flex items-center`}
                  >
                    <a
                      href={asksPriceOnWhatsapp(p)
                        ? askPriceWhatsappUrl(p.name, shareLink)
                        : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            shareLink
                              ? `${withCustomerName(`Hi! I want to order the ${p.name} (${p.price}).`)}\n${shareLink}`
                              : withCustomerName(`Hi! I want to order the ${p.name} (${p.price}).`)
                          )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 text-sm bg-[#b8860b] hover:bg-[#d4a017] text-white transition-colors uppercase font-semibold tracking-wider text-center shadow-sm rounded-full"
                    >
                      {asksPriceOnWhatsapp(p) ? 'Ask Price' : 'WhatsApp Order'}
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}
