import { useState, useCallback } from 'react'
import { ShieldCheck, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { loginWithGoogle } from '../utils/authService'
import GoogleSignInButton from './GoogleSignInButton'

/**
 * Shared authentication form used by AuthModal (popup) and the dedicated
 * /login and /signup pages. Authentication is Google-only: the back end
 * verifies the Google ID token and starts a secure httpOnly cookie session.
 */
export default function AuthForm({ mode: modeProp, defaultMode = 'login', onModeChange, onSuccess }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [internalMode, setInternalMode] = useState(modeProp || defaultMode)
  const mode = modeProp ?? internalMode
  const switchMode = (next) => {
    if (onModeChange) onModeChange(next)
    else setInternalMode(next)
  }

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Continue with Google (server verifies the ID token and starts a session)
  const handleGoogleCredential = useCallback(
    async (credential) => {
      setError('')
      setSuccess('')
      setLoading(true)
      try {
        const res = await loginWithGoogle(credential)
        setSuccess(
          res.created
            ? 'Account created with Google! Signing you in...'
            : 'Signed in with Google!'
        )
        setTimeout(() => {
          onSuccess?.(res.user)
        }, 900)
      } catch (err) {
        setError(err.message || 'Google sign-in failed. Please try again.')
      } finally {
        setLoading(false)
      }
    },
    [onSuccess]
  )

  const handleGoogleError = useCallback((message) => {
    if (message) setError(message)
  }, [])

  // ── Theme-aware style tokens ──────────────────────────────────
  const headingClass = isDark ? 'text-white' : 'text-neutral-900'
  const subClass = isDark ? 'text-neutral-400' : 'text-neutral-500'
  const footerBorder = isDark ? 'border-[#b8860b]/15' : 'border-[#b8860b]/20'

  return (
    <>
      {/* Decorative accent */}
      <div className="h-1 w-16 mx-auto rounded-full bg-gradient-to-r from-[#b8860b] to-[#d4a017] mb-5" />

      {/* Header */}
      <div className="text-center mb-7">
        <div
          className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 border shadow-inner ${
            isDark
              ? 'bg-gradient-to-br from-[#b8860b]/20 to-transparent border-[#b8860b]/40'
              : 'bg-gradient-to-br from-[#b8860b]/15 to-transparent border-[#b8860b]/30'
          }`}
        >
          <ShieldCheck size={22} className="text-[#d4a017]" />
        </div>
        <h2 className={`font-serif text-2xl font-bold tracking-wide ${headingClass}`}>
          {mode === 'signup' ? 'Create an Account' : 'Welcome Back'}
        </h2>
        <p className={`text-xs mt-1.5 ${subClass}`}>
          {mode === 'signup'
            ? 'Continue with Google to create your BinAfzal Wears account'
            : 'Continue with Google to access your BinAfzal Wears account'}
        </p>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div
          className={`mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-xs flex items-center gap-2 ${
            isDark ? 'text-green-400' : 'text-green-700'
          }`}
        >
          <CheckCircle size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Google Sign-In */}
      <div className="space-y-4">
        <GoogleSignInButton
          onCredential={handleGoogleCredential}
          onError={handleGoogleError}
          disabled={loading}
        />

        {loading && (
          <p className={`text-[11px] text-center flex items-center justify-center gap-2 ${subClass}`}>
            <Loader2 size={13} className="animate-spin" /> Verifying with Google…
          </p>
        )}

        <p className={`text-[10px] text-center leading-relaxed ${subClass}`}>
          Secure Google sign-in — your ID token is verified on our server and a private
          httpOnly session cookie is stored. Your password is never shared with us.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className={`mt-6 pt-5 border-t text-center text-xs ${footerBorder} ${subClass}`}>
        {mode === 'signup' ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-[#b8860b] hover:text-[#d4a017] hover:underline font-semibold cursor-pointer"
            >
              Sign In
            </button>
          </>
        ) : (
          <>
            Don't have an account yet?{' '}
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className="text-[#b8860b] hover:text-[#d4a017] hover:underline font-semibold cursor-pointer"
            >
              Create one
            </button>
          </>
        )}
      </div>
    </>
  )
}
