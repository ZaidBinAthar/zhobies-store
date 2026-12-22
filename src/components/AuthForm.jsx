import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Lock,
  Mail,
  User,
  CheckCircle,
  AlertCircle,
  Loader2,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { login, signup, sendOtp, loginWithGoogle } from '../utils/authService'
import GoogleSignInButton from './GoogleSignInButton'

/**
 * Shared authentication form used by AuthModal (popup) and the dedicated
 * /login and /signup pages. Keeps all existing email + OTP flows intact and
 * adds a "Continue with Google" option.
 *
 * `mode` may be controlled from the outside (pages drive it via the URL) or
 * left uncontrolled (the modal passes `defaultMode` and manages it internally).
 */
export default function AuthForm({ mode: modeProp, defaultMode = 'login', onModeChange, onSuccess }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [internalMode, setInternalMode] = useState(modeProp || defaultMode)
  const mode = modeProp ?? internalMode

  const [step, setStep] = useState('form') // 'form' or 'otp'
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [cooldown, setCooldown] = useState(0)

  const otpInputsRef = useRef([])

  const switchMode = useCallback(
    (next) => {
      if (onModeChange) onModeChange(next)
      else setInternalMode(next)
    },
    [onModeChange]
  )

  // Reset transient state whenever the mode changes
  useEffect(() => {
    setStep('form')
    setError('')
    setSuccess('')
    setOtp(['', '', '', '', '', ''])
  }, [mode])

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  // Handle individual OTP input changes
  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '')
    const newOtp = [...otp]

    if (cleaned.length > 1) {
      const digits = cleaned.slice(0, 6).split('')
      for (let i = 0; i < 6; i++) {
        newOtp[i] = digits[i] || ''
      }
      setOtp(newOtp)
      const nextFocus = Math.min(digits.length, 5)
      otpInputsRef.current[nextFocus]?.focus()
      return
    }

    newOtp[index] = cleaned
    setOtp(newOtp)

    if (cleaned && index < 5) {
      otpInputsRef.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pastedData) return

    const newOtp = [...otp]
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || ''
    }
    setOtp(newOtp)
    const nextFocus = Math.min(pastedData.length, 5)
    otpInputsRef.current[nextFocus]?.focus()
  }

  // Request / Resend OTP
  const handleRequestOtp = async (isResend = false) => {
    if (!email) {
      setError('Please provide a valid email address.')
      return
    }

    if (isResend) {
      setResending(true)
    } else {
      setLoading(true)
    }
    setError('')
    setSuccess('')

    try {
      await sendOtp({ email })
      setCooldown(60)
      setSuccess(`Verification code sent to ${email}`)
      setStep('otp')
      setTimeout(() => {
        otpInputsRef.current[0]?.focus()
      }, 100)
    } catch (err) {
      setError(err.message || 'Could not send verification code.')
    } finally {
      setLoading(false)
      setResending(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (mode === 'signup' && step === 'form') {
      if (!username || username.trim().length < 3) {
        setError('Username must be at least 3 characters long.')
        return
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.')
        return
      }
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters long.')
        return
      }

      await handleRequestOtp(false)
      return
    }

    setLoading(true)

    try {
      if (mode === 'signup' && step === 'otp') {
        const fullOtp = otp.join('')
        if (fullOtp.length !== 6) {
          setError('Please enter all 6 digits of your verification code.')
          setLoading(false)
          return
        }

        const res = await signup({
          username,
          email,
          password,
          fullName,
          otp: fullOtp,
        })

        setSuccess('Email verified & account registered successfully! Logging you in...')
        setTimeout(() => {
          onSuccess?.(res.user)
        }, 1200)
      } else {
        const res = await login({ usernameOrEmail: username || email, password })
        setSuccess('Logged in successfully!')
        setTimeout(() => {
          onSuccess?.(res.user)
        }, 800)
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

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
  const labelClass = `block text-[11px] font-semibold uppercase tracking-[0.15em] mb-2 ${
    isDark ? 'text-neutral-400' : 'text-neutral-500'
  }`
  const inputClass = `w-full rounded-xl pl-11 pr-10 py-3 text-sm transition-all border focus:outline-none focus:ring-2 ${
    isDark
      ? 'bg-[#171410] border-[#b8860b]/25 text-white placeholder-neutral-600 focus:border-[#d4a017] focus:ring-[#d4a017]/25'
      : 'bg-[#faf8f5] border-[#b8860b]/25 text-neutral-900 placeholder-neutral-400 focus:border-[#b8860b] focus:ring-[#b8860b]/20'
  }`
  const iconClass = `absolute left-3.5 top-1/2 -translate-y-1/2 ${
    isDark ? 'text-neutral-500' : 'text-neutral-400'
  }`
  const otpClass = `w-full h-14 text-center text-xl font-bold font-mono rounded-xl transition-all border focus:outline-none focus:ring-2 ${
    isDark
      ? 'bg-[#171410] border-[#b8860b]/25 text-white focus:border-[#d4a017] focus:ring-[#d4a017]/25'
      : 'bg-[#faf8f5] border-[#b8860b]/25 text-neutral-900 focus:border-[#b8860b] focus:ring-[#b8860b]/20'
  }`
  const primaryBtn =
    'w-full py-3.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] text-white bg-gradient-to-r from-[#b8860b] to-[#d4a017] hover:from-[#c9941a] hover:to-[#e0b02a] shadow-lg shadow-[#b8860b]/30 hover:shadow-[#b8860b]/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none cursor-pointer'
  const ghostBtn = `text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
    isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'
  }`
  const dividerLine = isDark ? 'bg-[#b8860b]/20' : 'bg-[#b8860b]/25'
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
          {step === 'otp' ? (
            <KeyRound size={22} className="text-[#d4a017]" />
          ) : (
            <Lock size={22} className="text-[#d4a017]" />
          )}
        </div>
        <h2 className={`font-serif text-2xl font-bold tracking-wide ${headingClass}`}>
          {mode === 'signup'
            ? step === 'otp'
              ? 'Verify Your Email'
              : 'Create an Account'
            : 'Welcome Back'}
        </h2>
        <p className={`text-xs mt-1.5 ${subClass}`}>
          {mode === 'signup'
            ? step === 'otp'
              ? `Enter the 6-digit verification code sent to ${email}`
              : 'Sign up to manage your orders & profile on BinAfzal Wears'
            : 'Sign in to your BinAfzal Wears account'}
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

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && step === 'otp' ? (
          /* ──────────────── STEP 2: OTP Verification Screen ──────────────── */
          <div className="space-y-5">
            <div>
              <label className={`${labelClass} text-center block`}>6-Digit Verification Code</label>
              <div className="flex justify-between gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpInputsRef.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className={otpClass}
                  />
                ))}
              </div>
              <p className={`text-[11px] text-center mt-3 ${subClass}`}>
                Code expires in <span className="text-[#d4a017] font-semibold">5 minutes</span>
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('form')
                  setError('')
                }}
                className={ghostBtn}
              >
                <ArrowLeft size={14} /> Back to Edit
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || resending}
                onClick={() => handleRequestOtp(true)}
                className="text-xs text-[#b8860b] hover:text-[#d4a017] hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
              >
                {resending ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Sending...
                  </>
                ) : cooldown > 0 ? (
                  `Resend code in ${cooldown}s`
                ) : (
                  <>
                    <RefreshCw size={13} /> Resend Code
                  </>
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className={primaryBtn}
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Create Account
                  <CheckCircle size={15} />
                </>
              )}
            </button>
          </div>
        ) : (
          /* ──────────────── STEP 1: Registration / Login Form ──────────────── */
          <>
            {mode === 'signup' && (
              <div>
                <label className={labelClass}>Full Name</label>
                <div className="relative">
                  <User size={16} className={iconClass} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelClass}>
                Username <span className="text-[#d4a017]">*</span>
              </label>
              <div className="relative">
                <User size={16} className={iconClass} />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={mode === 'signup' ? 'Choose a username' : 'Username or email'}
                  className={inputClass}
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className={labelClass}>
                  Email Address <span className="text-[#d4a017]">*</span>
                </label>
                <div className="relative">
                  <Mail size={16} className={iconClass} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelClass}>
                Password <span className="text-[#d4a017]">*</span>
              </label>
              <div className="relative">
                <Lock size={16} className={iconClass} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={inputClass}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className={`${primaryBtn} !mt-6`}>
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Processing...
                </>
              ) : mode === 'signup' ? (
                <>
                  Continue with Email Verification
                  <ArrowRight size={14} />
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Divider + Google Sign-In */}
            <div className="flex items-center gap-3 pt-1">
              <span className={`h-px flex-1 ${dividerLine}`} />
              <span className={`text-[10px] uppercase tracking-widest ${subClass}`}>or</span>
              <span className={`h-px flex-1 ${dividerLine}`} />
            </div>

            <GoogleSignInButton
              onCredential={handleGoogleCredential}
              onError={handleGoogleError}
              disabled={loading}
            />

            <p className={`text-[10px] text-center leading-relaxed ${subClass}`}>
              Secure Google sign-in — your ID token is verified on our server and a private
              httpOnly session cookie is stored. Your password is never shared with us.
            </p>
          </>
        )}
      </form>

      {/* Mode Switcher */}
      {step === 'form' && (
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
      )}
    </>
  )
}
