import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Sparkles, Tag, Copy, Check, ArrowRight, X } from 'lucide-react'
import { fetchActivePromotions, getActiveBannerPromotions } from '../utils/promotionsStore'

function formatTimeLeft(endsAt) {
  const diff = new Date(endsAt).getTime() - Date.now()
  if (diff <= 0) return null
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

export function CountdownTimer({ endsAt, compact = false }) {
  const [timeLeft, setTimeLeft] = useState(() => formatTimeLeft(endsAt))

  useEffect(() => {
    setTimeLeft(formatTimeLeft(endsAt))
    const timer = setInterval(() => {
      setTimeLeft(formatTimeLeft(endsAt))
    }, 1000)
    return () => clearInterval(timer)
  }, [endsAt])

  if (!timeLeft) return null

  return (
    <div className={`inline-flex items-center gap-1.5 font-mono ${compact ? 'text-[11px]' : 'text-xs'}`}>
      {Number(timeLeft.days) > 0 && (
        <span className="px-1.5 py-0.5 rounded bg-black/30 border border-[#d4a017]/40 text-[#f5d061] font-bold">
          {timeLeft.days}d
        </span>
      )}
      <span className="px-1.5 py-0.5 rounded bg-black/30 border border-[#d4a017]/40 text-[#f5d061] font-bold">
        {timeLeft.hours}h
      </span>
      <span className="px-1.5 py-0.5 rounded bg-black/30 border border-[#d4a017]/40 text-[#f5d061] font-bold">
        {timeLeft.minutes}m
      </span>
      <span className="px-1.5 py-0.5 rounded bg-black/30 border border-[#d4a017]/40 text-[#f5d061] font-bold">
        {timeLeft.seconds}s
      </span>
    </div>
  )
}

export default function PromoBanner({ className = '' }) {
  const [banners, setBanners] = useState([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedCode, setCopiedCode] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    let mounted = true
    fetchActivePromotions().then((promos) => {
      if (!mounted) return
      setBanners(getActiveBannerPromotions(promos))
    })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [banners.length])

  if (dismissed || banners.length === 0) return null

  const promo = banners[activeIndex % banners.length]
  if (!promo) return null

  const isFlash = promo.promoType === 'flash'
  const Icon = isFlash ? Flame : promo.promoType === 'festival' ? Sparkles : Tag

  const handleCopy = () => {
    if (!promo.couponCode) return
    navigator.clipboard?.writeText(promo.couponCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  return (
    <div
      className={`relative overflow-hidden border-y border-[#b8860b]/40 bg-gradient-to-r from-[#1a1308] via-[#2b1f0a] to-[#1a1308] text-white ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 pr-10 sm:pr-12">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#b8860b] text-white text-[10px] uppercase tracking-widest font-bold shrink-0">
            <Icon size={12} />
            {promo.badgeText || (isFlash ? 'Flash Sale' : promo.promoType === 'festival' ? 'Festival Sale' : 'Special Offer')}
          </span>
          <span className="text-xs sm:text-sm font-medium text-amber-50">
            {promo.bannerText || promo.title}
          </span>
          {promo.couponCode && (
            <button
              type="button"
              onClick={handleCopy}
              title="Copy coupon code"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-dashed border-[#d4a017] bg-[#d4a017]/15 text-[#f5d061] text-[11px] font-mono font-semibold hover:bg-[#d4a017]/25 transition-colors cursor-pointer"
            >
              <span>{promo.couponCode}</span>
              {copiedCode ? <Check size={12} /> : <Copy size={12} />}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {promo.endsAt && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-amber-200/80 hidden md:inline">
                Ends in:
              </span>
              <CountdownTimer endsAt={promo.endsAt} compact />
            </div>
          )}
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-[#f5d061] hover:text-white transition-colors"
          >
            Shop Now
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss promotion banner"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-amber-200/70 hover:text-white transition-colors cursor-pointer"
      >
        <X size={15} />
      </button>
    </div>
  )
}
