import { Star, Check, MapPin } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { BUSINESS_CONTACT } from '../utils/businessContact'
import DigitalIdCard from '../components/DigitalIdCard'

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
  const isDark = theme === 'dark'

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-16">
        {/* Digital contact card */}
        <DigitalIdCard className="mb-24" />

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
              className="w-full h-[280px] sm:h-[360px] md:h-[420px] block"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t ${
              isDark ? 'border-[#b8860b]/20' : 'border-[#b8860b]/15'
            }`}>
              <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                <MapPin size={16} className="text-[#d4a017] shrink-0" />
                {BUSINESS_CONTACT.address}
              </span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Millat%20Town%2C%20Faisalabad"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#b8860b] text-white text-xs font-semibold hover:bg-[#d4a017] transition-colors"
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
