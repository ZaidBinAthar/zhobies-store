import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
const GSI_SRC = 'https://accounts.google.com/gsi/client'

let gsiLoaderPromise = null

/** Lazily load the Google Identity Services script exactly once. */
function loadGsiScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in the browser.'))
  }
  if (window.google?.accounts?.id) return Promise.resolve()
  if (gsiLoaderPromise) return gsiLoaderPromise

  gsiLoaderPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GSI_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In.')))
      return
    }
    const script = document.createElement('script')
    script.src = GSI_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In.'))
    document.head.appendChild(script)
  })

  return gsiLoaderPromise
}

/**
 * Professional "Continue with Google" button powered by Google Identity Services.
 * Renders the official Google button when VITE_GOOGLE_CLIENT_ID is configured.
 */
export default function GoogleSignInButton({
  onCredential,
  onError,
  text = 'continue_with',
  disabled = false,
}) {
  const holderRef = useRef(null)
  const [status, setStatus] = useState(GOOGLE_CLIENT_ID ? 'loading' : 'unconfigured')

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return

    let cancelled = false

    loadGsiScript()
      .then(() => {
        if (cancelled || !holderRef.current || !window.google?.accounts?.id) return

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            if (response?.credential) {
              onCredential?.(response.credential)
            } else {
              onError?.('Google sign-in was cancelled.')
            }
          },
        })

        const availableWidth = holderRef.current.clientWidth || 320
        const width = Math.min(400, Math.max(220, Math.round(availableWidth)))

        window.google.accounts.id.renderButton(holderRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text,
          logo_alignment: 'center',
          width,
        })

        setStatus('ready')
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error')
          onError?.(err.message || 'Failed to load Google Sign-In.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [onCredential, onError, text])

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onError?.(
            'Google sign-in is not configured yet. Add VITE_GOOGLE_CLIENT_ID to your environment.'
          )
        }
        className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-full border border-[#b8860b]/35 bg-white text-neutral-700 text-xs font-medium transition-all opacity-70 cursor-not-allowed"
        title="Set VITE_GOOGLE_CLIENT_ID to enable Google sign-in"
      >
        <GoogleGlyph />
        Continue with Google
      </button>
    )
  }

  return (
    <div className="w-full">
      <div ref={holderRef} className="flex justify-center min-h-[40px]" />
      {status === 'loading' && (
        <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
          <Loader2 size={13} className="animate-spin" />
          Loading Google Sign-In...
        </div>
      )}
    </div>
  )
}

/** Inline multi-colour Google "G" mark used by the unconfigured fallback button. */
function GoogleGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}
