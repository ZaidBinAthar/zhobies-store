import { useState, useRef } from 'react'
import html2canvas from 'html2canvas-pro'
import {
  Star, Check, ArrowRight,
  MapPin, Music2, Mail, Phone, RotateCw, Download
} from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { BUSINESS_CONTACT, BUSINESS_SOCIAL_LINKS } from '../utils/businessContact'
import sirZohaibImg from '../public/Sir Zohaib.jpeg'

const socialIcons = {
  Instagram: ArrowRight,
  Facebook: ArrowRight,
  TikTok: Music2,
}

const testimonials = [
  {
    name: 'Ahmed Raza',
    city: 'Faisalabad',
    role: 'Corporate Attorney',
    text: 'The three-piece navy formal suit was tailored to perfection. The horsehair canvas gives it a structured drape that matches bespoke savile row suits at a fraction of the price.',
    rating: 5,
  },
  {
    name: 'Bilal Khan',
    city: 'Lahore',
    role: 'Creative Director',
    text: 'Commissioned a traditional embroidered kurta for my wedding festivities. The resham needlework and collar detailing earned continuous compliments. Pure craftsmanship.',
    rating: 5,
  },
  {
    name: 'Usman Malik',
    city: 'Islamabad',
    role: 'Tech Founder',
    text: 'From the fleece hoodie set to my bespoke blazers, BinAfzal Wears delivers exceptional consistency. Delivery was on time and packaging felt truly regal.',
    rating: 5,
  },
]

export default function About() {
  const { theme } = useTheme()
  const [isCardFlipped, setIsCardFlipped] = useState(false)
  const [downloadingCard, setDownloadingCard] = useState(false)
  const cardFrontRef = useRef(null)
  const isDark = theme === 'dark'

  const handleDownloadCard = async () => {
    const node = cardFrontRef.current
    if (!node) return
    try {
      setDownloadingCard(true)
      const canvas = await html2canvas(node, { backgroundColor: null, scale: 2, useCORS: true })
      const link = document.createElement('a')
      link.download = 'binafzal-wears-digital-id.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('Failed to download digital ID card:', err)
    } finally {
      setDownloadingCard(false)
    }
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-16">
        {/* Digital contact card */}
        <section aria-labelledby="digital-contact-title" className="max-w-6xl mx-auto mb-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-7">
            <div>
              <span className="text-[#b8860b] text-[10px] uppercase tracking-[0.3em] font-semibold">
                Digital Identity
              </span>
              <h2
                id="digital-contact-title"
                className={`font-sans text-3xl sm:text-4xl font-bold tracking-tight mt-1 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                One card. <span className="text-[#d4a017]">All my links.</span>
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsCardFlipped((flipped) => !flipped)}
                aria-pressed={isCardFlipped}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#b8860b]/40 bg-[#b8860b]/10 text-xs font-semibold hover:bg-[#b8860b]/20 transition-colors cursor-pointer ${
                  isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                }`}
              >
                <RotateCw size={15} />
                {isCardFlipped ? 'Show front' : 'Flip card'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={downloadingCard}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#b8860b] text-white text-xs font-semibold hover:bg-[#d4a017] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Download size={15} />
                {downloadingCard ? 'Preparing...' : 'Download card'}
              </button>
            </div>
          </div>

          <div style={{ perspective: '1400px' }}>
            <div
              className="relative min-h-[420px]"
              style={{
                transformStyle: 'preserve-3d',
                transform: isCardFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: 'transform 900ms cubic-bezier(0.2, 0.75, 0.25, 1)',
                willChange: 'transform',
              }}
            >
              {/* Front of the card */}
              <div
                ref={cardFrontRef}
                className={`absolute inset-0 min-h-[420px] overflow-hidden rounded-[28px] border border-[#b8860b]/35 p-6 sm:p-9 shadow-2xl flex flex-col ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  backgroundImage: isDark
                    ? 'radial-gradient(circle at 85% 12%, rgba(184, 134, 11, 0.18), transparent 32%), radial-gradient(rgba(212, 160, 23, 0.09) 1px, transparent 1px), linear-gradient(135deg, #120f0c, #0d0b09 58%, #171410)'
                    : 'radial-gradient(circle at 85% 12%, rgba(184, 134, 11, 0.12), transparent 32%), radial-gradient(rgba(139, 101, 8, 0.07) 1px, transparent 1px), linear-gradient(135deg, #fffdf8, #f7f1e4 58%, #fffaf0)',
                  backgroundSize: 'auto, 18px 18px, auto',
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg border border-[#b8860b]/50 flex items-center justify-center font-bold ${
                      isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                    }`}>
                      B
                    </div>
                    <span className={`text-[11px] uppercase tracking-[0.18em] ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                      BinAfzal <strong className={isDark ? 'text-white' : 'text-neutral-900'}>Wears</strong>
                    </span>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full border border-[#b8860b]/35 bg-[#b8860b]/10 text-[10px] uppercase tracking-wider ${
                    isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                  }`}>
                    Digital ID
                  </span>
                </div>

                <div className="flex-1 grid md:grid-cols-[170px_1fr] items-center gap-7 sm:gap-10 py-8">
                  <div className={`w-32 h-36 sm:w-36 sm:h-40 rounded-[26px] overflow-hidden border border-[#b8860b]/45 flex items-center justify-center shadow-[0_0_45px_rgba(184,134,11,0.18)] ${
                    isDark
                      ? 'bg-gradient-to-br from-[#b8860b]/30 via-[#171410] to-[#0d0b09]'
                      : 'bg-gradient-to-br from-[#b8860b]/20 via-white to-[#f7f1e4]'
                  }`}>
                    <img
                      src={sirZohaibImg}
                      alt="Zohaib Afzal"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className={`text-[10px] uppercase tracking-[0.25em] font-semibold ${
                      isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                    }`}>
                      Founder · BinAfzal Wears
                    </span>
                    <h3 className="font-sans text-4xl sm:text-5xl font-bold tracking-tight mt-2">
                      Zohaib Afzal
                    </h3>
                    <p className={`text-sm sm:text-base mt-3 ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                      Bringing personal style and thoughtful tailoring together.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-5">
                      {['Apparel', 'Bespoke tailoring', 'Faisalabad'].map((tag) => (
                        <span
                          key={tag}
                          className={`px-3 py-1.5 rounded-full border border-[#b8860b]/30 bg-[#b8860b]/10 text-[10px] ${isDark ? 'text-[#e8c547]' : 'text-[#8b6508]'}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#b8860b]/25 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className={`block text-[9px] uppercase tracking-[0.2em] ${
                      isDark ? 'text-[#d4a017]/70' : 'text-[#8b6508]'
                    }`}>
                      Email
                    </span>
                    <span className={`text-xs ${isDark ? 'text-neutral-200' : 'text-neutral-700'}`}>{BUSINESS_CONTACT.email}</span>
                  </div>
                  <span className={`text-[10px] ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    {BUSINESS_CONTACT.address}
                  </span>
                </div>
              </div>

              {/* Back of the card */}
              <div
                className={`absolute inset-0 min-h-[420px] overflow-hidden rounded-[28px] border border-[#b8860b]/35 p-6 sm:p-9 shadow-2xl flex flex-col ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
                style={{
                  transform: 'rotateY(180deg)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  backgroundImage: isDark
                    ? 'radial-gradient(circle at 15% 90%, rgba(184, 134, 11, 0.18), transparent 34%), radial-gradient(rgba(212, 160, 23, 0.09) 1px, transparent 1px), linear-gradient(135deg, #120f0c, #0d0b09 58%, #171410)'
                    : 'radial-gradient(circle at 15% 90%, rgba(184, 134, 11, 0.12), transparent 34%), radial-gradient(rgba(139, 101, 8, 0.07) 1px, transparent 1px), linear-gradient(135deg, #fffdf8, #f7f1e4 58%, #fffaf0)',
                  backgroundSize: 'auto, 18px 18px, auto',
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className={`text-[11px] uppercase tracking-[0.18em] ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    Zohaib Afzal · Contact
                  </span>
                  <span className={`px-3 py-1.5 rounded-full border border-[#b8860b]/35 bg-[#b8860b]/10 text-[10px] uppercase tracking-wider ${
                    isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                  }`}>
                    Back of card
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-center py-7">
                  <h3 className="font-sans text-2xl sm:text-3xl font-bold mb-5">
                    Connect with me
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3 mb-5">
                    <a
                      href={`tel:+${BUSINESS_CONTACT.phoneDigits}`}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border border-[#b8860b]/25 transition-colors hover:border-[#d4a017]/60 ${
                        isDark ? 'bg-white/[0.04] text-neutral-200' : 'bg-white/70 text-neutral-800'
                      }`}
                    >
                      <Phone size={17} className={`shrink-0 ${isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'}`} />
                      <span className="text-sm">{BUSINESS_CONTACT.phone}</span>
                    </a>
                    <a
                      href={`mailto:${BUSINESS_CONTACT.email}`}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border border-[#b8860b]/25 transition-colors hover:border-[#d4a017]/60 ${
                        isDark ? 'bg-white/[0.04] text-neutral-200' : 'bg-white/70 text-neutral-800'
                      }`}
                    >
                      <Mail size={17} className={`shrink-0 ${isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'}`} />
                      <span className="text-sm break-all">{BUSINESS_CONTACT.email}</span>
                    </a>
                    <div className={`sm:col-span-2 flex items-center gap-3 p-3.5 rounded-xl border border-[#b8860b]/25 ${
                      isDark ? 'bg-white/[0.04] text-neutral-200' : 'bg-white/70 text-neutral-800'
                    }`}>
                      <MapPin size={17} className={`shrink-0 ${isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'}`} />
                      <span className="text-sm">{BUSINESS_CONTACT.address}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {BUSINESS_SOCIAL_LINKS.map((social) => {
                      const Icon = socialIcons[social.label]
                      return (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#b8860b]/30 bg-[#b8860b]/10 text-xs font-medium hover:bg-[#b8860b]/20 transition-colors ${
                            isDark ? 'text-[#e8c547]' : 'text-[#8b6508]'
                          }`}
                        >
                          <Icon size={14} />
                          {social.label}
                        </a>
                      )
                    })}
                  </div>
                </div>

                <div className={`border-t border-[#b8860b]/25 pt-4 flex items-center justify-between gap-3 text-[10px] ${
                  isDark ? 'text-neutral-400' : 'text-neutral-600'
                }`}>
                  <span>Millat Town, Faisalabad</span>
                  <span>BinAfzal Wears</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Client Testimonials ── */}
        <div className="py-16">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[#b8860b] text-xs tracking-[0.3em] uppercase font-semibold">
              Verified Word of Mouth
            </span>
            <h2 className={`font-serif text-3xl sm:text-4xl font-bold mt-2 mb-4 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              Loved by <span className="gradient-text">Gentlemen</span> Nationwide
            </h2>
            <div className="gold-divider mt-4 mx-auto" />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className={`p-8 border flex flex-col justify-between ${
                  isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1 text-[#d4a017] mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={14} className="fill-[#d4a017]" />
                    ))}
                  </div>
                  <p className={`text-xs leading-relaxed italic mb-6 ${
                    isDark ? 'text-neutral-300' : 'text-neutral-700'
                  }`}>
                    "{t.text}"
                  </p>
                </div>

                <div className="pt-4 border-t border-[#b8860b]/15 flex items-center justify-between text-xs">
                  <div>
                    <div className={`font-serif font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                      {t.name}
                    </div>
                    <div className="text-[11px] text-neutral-500">{t.role} · {t.city}</div>
                  </div>
                  <Check size={14} className="text-[#d4a017]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 3. Location Map ── */}
        <div className="mt-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[#b8860b] text-xs tracking-[0.3em] uppercase font-semibold">
              Visit Our Atelier
            </span>
            <h2 className={`font-serif text-3xl sm:text-4xl font-bold mt-2 mb-4 ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}>
              Find Us in <span className="gradient-text">Millat Town, Faisalabad</span>
            </h2>
            <div className="gold-divider mt-4 mx-auto" />
          </div>

          <div className={`rounded-2xl overflow-hidden border shadow-sm ${
            isDark ? 'border-[#b8860b]/25 bg-[#120f0c]' : 'border-[#b8860b]/25 bg-white'
          }`}>
            <iframe
              title="Millat Town, Faisalabad location map"
              src="https://maps.google.com/maps?q=Millat%20Town%2C%20Faisalabad&t=&z=13&ie=UTF8&iwloc=&output=embed"
              className="w-full h-[420px] block"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-t ${
              isDark ? 'border-[#b8860b]/20' : 'border-[#b8860b]/15'
            }`}>
              <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <MapPin size={16} className="text-[#d4a017]" />
                {BUSINESS_CONTACT.address}
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Millat%20Town%2C%20Faisalabad"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#b8860b] text-white text-xs font-semibold hover:bg-[#d4a017] transition-colors"
              >
                <MapPin size={14} />
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
