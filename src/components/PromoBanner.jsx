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

  const units = [
    ...(Number(timeLeft.days) > 0 ? [{ val: timeLeft.days, label: 'd' }] : []),
    { val: timeLeft.hours, label: 'h' },
    { val: timeLeft.minutes, label: 'm' },
    { val: timeLeft.seconds, label: 's' },
  ]

  return (
    <div className={`inline-flex items-center gap-1 font-mono ${compact ? 'text-[11px]' : 'text-xs'}`}>
      {units.map((u, idx) => (
        <span key={u.label} className="inline-flex items-center gap-1">
          <span className="px-2 py-0.5 rounded-md bg-black/45 border border-[#d4a017]/35 text-[#f7dc7a] font-bold shadow-inner backdrop-blur-xs">
            {u.val}
            <span className="text-[9px] text-amber-300/70 ml-0.5 font-normal">{u.label}</span>
          </span>
          {idx < units.length - 1 && (
            <span className="text-[#d4a017]/50 font-bold text-[10px]">:</span>
          )}
        </span>
      ))}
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
    const load = () => {
      fetchActivePromotions().then((promos) => {
        if (!mounted) return
        setBanners(getActiveBannerPromotions(promos))
      })
    }
    load()
    window.addEventListener('promotionsUpdated', load)
    return () => {
      mounted = false
      window.removeEventListener('promotionsUpdated', load)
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
      className={`relative overflow-hidden border-y border-[#d4a017]/35 bg-gradient-to-r from-[#120e08] via-[#261b09] to-[#120e08] text-white shadow-[0_8px_30px_rgba(184,134,11,0.12)] ${className}`}
    >
      {/* Subtle radial gold glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, rgba(212, 160, 23, 0.25), transparent 45%), radial-gradient(circle at 80% 50%, rgba(184, 134, 11, 0.2), transparent 45%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 pr-10 sm:pr-12">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3 text-center sm:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#b8860b] to-[#d4a017] text-[#0d0b09] text-[10px] uppercase tracking-[0.18em] font-extrabold shadow-md shadow-[#b8860b]/25 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0d0b09] animate-pulse" />
            <Icon size={12} />
            {promo.badgeText || (isFlash ? 'Flash Sale' : promo.promoType === 'festival' ? 'Festival Sale' : 'Special Offer')}
          </span>

          <span className="text-xs sm:text-sm font-medium tracking-wide text-amber-50/95">
            {promo.bannerText || promo.title}
          </span>

          {promo.couponCode && (
            <button
              type="button"
              onClick={handleCopy}
              title="Copy coupon code"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-dashed border-[#d4a017]/70 bg-[#d4a017]/15 text-[#f7dc7a] text-[11px] font-mono font-semibold hover:bg-[#d4a017]/25 transition-all cursor-pointer"
            >
              <span>{promo.couponCode}</span>
              {copiedCode ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3.5 shrink-0">
          {promo.endsAt && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.15em] text-amber-200/70 hidden md:inline">
                Ends in
              </span>
              <CountdownTimer endsAt={promo.endsAt} compact />
            </div>
          )}

          <Link
            to="/products"
            className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#d4a017]/50 bg-[#d4a017]/10 text-[11px] uppercase tracking-wider font-semibold text-[#f7dc7a] hover:bg-[#d4a017] hover:text-[#0d0b09] transition-all"
          >
            Shop Sale
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss promotion banner"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-amber-200/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  )
}
