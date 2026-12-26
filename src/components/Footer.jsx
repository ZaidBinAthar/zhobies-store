import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Mail, MessageCircle, MapPin, Lock, Music2, Code2, X, Globe } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useCompany } from '../hooks/useCompany'
import { BUSINESS_CONTACT, BUSINESS_SOCIAL_LINKS } from '../utils/businessContact'

const footerLinks = [
  { name: 'Home', path: '/home' },
  { name: 'Products', path: '/products' },
  { name: 'About Us', path: '/about' },
  { name: 'Contact', path: '/contact' },
]

const socialIcons = {
  Instagram: () => (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
  ),
  Facebook: () => (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
  ),
  TikTok: () => <Music2 size={16} />,
}

const socialLinks = BUSINESS_SOCIAL_LINKS.map((social) => ({
  ...social,
  icon: socialIcons[social.label],
}))

export default function Footer() {
  const { theme } = useTheme()
  const { company } = useCompany()
  const isDark = theme === 'dark'
  const [devModalOpen, setDevModalOpen] = useState(false)

  const companyName = company?.name || 'BinAfzal Wears'
  const logoLetter = companyName.trim().charAt(0).toUpperCase() || 'B'
  const logoUrl = company?.logoUrl
  const nameParts = companyName.split(' ')
  const firstNamePart = nameParts[0] || companyName
  const remainingNamePart = nameParts.slice(1).join(' ')

  return (
    <footer className={`border-t transition-colors duration-300 ${isDark ? 'border-[#b8860b]/15 bg-[#080604]' : 'border-[#b8860b]/20 bg-[#f5f0e8]'}`}>
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/home" className="flex items-center gap-3 mb-5 group w-fit">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={companyName}
                  className="w-11 h-11 object-contain rounded border border-[#b8860b]/40 p-1 bg-[#0d0b09]/40 group-hover:border-[#d4a017] transition-all"
                />
              ) : (
                <div className="w-10 h-10 border border-[#b8860b]/60 flex items-center justify-center text-[#d4a017] font-bold text-lg font-serif group-hover:border-[#d4a017] transition-all">
                  {logoLetter}
                </div>
              )}
              <div className="flex flex-col leading-tight">
                <span className={`font-serif font-bold text-xl tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                  {firstNamePart}
                </span>
                {remainingNamePart ? (
                  <span className="text-[#b8860b] text-[9px] tracking-[0.25em] uppercase font-medium -mt-0.5">
                    {remainingNamePart}
                  </span>
                ) : company?.tagline ? (
                  <span className="text-[#b8860b] text-[9px] tracking-[0.2em] uppercase font-medium -mt-0.5">
                    {company.tagline}
                  </span>
                ) : null}
              </div>
            </Link>
            <p className={`text-sm leading-relaxed mb-5 max-w-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
              {company?.description || 'Premier Pakistani haute couture, bespoke formal suits, and heritage ethnic garments — crafted with sartorial passion, delivered with care across the globe.'}
            </p>
            {/* Social Icons */}
            <div className="flex gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className={`w-9 h-9 border border-[#b8860b]/20 flex items-center justify-center transition-all duration-300 ${isDark
                    ? 'text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]'
                    : 'text-neutral-600 hover:text-[#8b6508] hover:border-[#8b6508]'
                    } hover:bg-[#b8860b]/10`}
                >
                  <social.icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`font-serif font-semibold mb-4 tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              Navigation
            </h4>
            <div className="flex flex-col gap-2.5">
              {footerLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-sm transition-all w-fit flex items-center gap-2 group ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#8b6508]'
                    }`}
                >
                  <span className="w-0 group-hover:w-3 h-px bg-[#b8860b] transition-all duration-300" />
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className={`font-serif font-semibold mb-4 tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              Atelier Inquiries
            </h4>
            <div className="flex flex-col gap-3">
              <a
                href={BUSINESS_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2.5 text-sm transition-colors ${isDark ? 'text-neutral-400 hover:text-green-400' : 'text-neutral-600 hover:text-green-600'}`}
              >
                <MessageCircle size={14} className="text-[#25D366]" />
                {BUSINESS_CONTACT.phone}
              </a>
              <a
                href={`mailto:${BUSINESS_CONTACT.email}`}
                className={`flex items-center gap-2.5 text-sm transition-colors ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#8b6508]'}`}
              >
                <Mail size={14} className="text-[#d4a017]" />
                {BUSINESS_CONTACT.email}
              </a>
              <div className={`flex items-center gap-2.5 text-sm ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                <MapPin size={14} className="text-[#b8860b]" />
                {BUSINESS_CONTACT.address}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={`border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 ${isDark ? 'border-[#b8860b]/15' : 'border-[#b8860b]/20'}`}>
          <div className="flex items-center gap-2">
            <p className={`text-xs tracking-wide ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
              &copy; {new Date().getFullYear()} {companyName}. All rights reserved.
            </p>
            {/* Secret Link to /admin */}
            <Link
              to="/admin"
              className="opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity p-1 text-neutral-500 hover:text-[#d4a017]"
              title="Portal Management"
              aria-label="Admin Portal"
            >
              <Lock size={11} />
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDevModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                isDark
                  ? 'border-[#b8860b]/30 text-[#d4a017] hover:bg-[#b8860b]/15 hover:border-[#d4a017]'
                  : 'border-[#b8860b]/40 text-[#8b6508] hover:bg-[#b8860b]/10 hover:border-[#b8860b]'
              }`}
            >
              <Code2 size={13} />
              <span>Contact Developer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Developer Info Modal */}
      {devModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setDevModalOpen(false)}
        >
          <div
            className={`relative w-full max-w-sm p-6 border rounded-2xl shadow-2xl transition-all ${
              isDark
                ? 'bg-[#120f0c] border-[#b8860b]/30 text-neutral-200'
                : 'bg-white border-[#b8860b]/30 text-neutral-800'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDevModalOpen(false)}
              className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer ${
                isDark ? 'text-neutral-400 hover:text-white hover:bg-white/10' : 'text-neutral-500 hover:text-black hover:bg-black/5'
              }`}
              aria-label="Close developer modal"
            >
              <X size={16} />
            </button>

            <div className="flex flex-col items-center text-center">
              <img
                src="/My Web Pic.jpg"
                alt="Zaid Bin Athar"
                className="w-24 h-24 rounded-full object-cover border-2 border-[#d4a017] shadow-lg mb-4"
              />
              <h3 className={`font-serif text-xl font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                Zaid Bin Athar
              </h3>
              <p className="text-xs uppercase tracking-[0.2em] text-[#d4a017] mt-1 mb-5">
                Full-Stack Developer
              </p>

              <div className="w-full space-y-2.5 text-sm">
                <a
                  href="https://zaidiprox.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border transition-colors ${
                    isDark
                      ? 'border-[#b8860b]/30 bg-[#171410] hover:border-[#d4a017] text-neutral-200'
                      : 'border-[#b8860b]/30 bg-[#faf8f5] hover:border-[#b8860b] text-neutral-800'
                  }`}
                >
                  <Globe size={15} className="text-[#d4a017]" />
                  <span>zaidiprox.vercel.app</span>
                </a>
                <a
                  href="mailto:zaidiprox@gmail.com"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border transition-colors ${
                    isDark
                      ? 'border-[#b8860b]/30 bg-[#171410] hover:border-[#d4a017] text-neutral-200'
                      : 'border-[#b8860b]/30 bg-[#faf8f5] hover:border-[#b8860b] text-neutral-800'
                  }`}
                >
                  <Mail size={15} className="text-[#d4a017]" />
                  <span>zaidiprox@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/923256232379"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#b8860b] hover:bg-[#d4a017] text-white font-semibold transition-colors"
                >
                  <MessageCircle size={15} />
                  <span>+92 3256232379</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
