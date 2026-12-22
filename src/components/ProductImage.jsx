import { useState, useEffect, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

export default function ProductImage({
  src,
  alt = '',
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fallback = '/collection-formal.jpg',
}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [loaded, setLoaded] = useState(false)
  const [errored, setErrored] = useState(false)
  const imgRef = useRef(null)

  useEffect(() => {
    setErrored(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    } else {
      setLoaded(false)
    }
  }, [src])

  const effectiveSrc = errored ? fallback : src

  return (
    <div className="relative w-full h-full overflow-hidden">
      {(!loaded || !effectiveSrc) && (
        <div className={`absolute inset-0 flex flex-col items-center justify-center backdrop-blur-[1px] z-10 ${
          isDark ? 'bg-neutral-900/20' : 'bg-white/60'
        }`}>
          <Loader2 size={22} className="animate-spin text-[#d4a017]" />
          <span className={`mt-1.5 text-[10px] uppercase tracking-widest ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
            Loading
          </span>
        </div>
      )}
      {effectiveSrc && (
        <img
          ref={imgRef}
          src={effectiveSrc}
          alt={alt}
          loading={loading}
          decoding={decoding}
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (!errored) {
              setErrored(true)
            } else {
              setLoaded(true)
            }
          }}
          className={`${className} transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  )
}
