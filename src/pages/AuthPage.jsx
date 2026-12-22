import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import AuthForm from '../components/AuthForm'
import { getCurrentUser } from '../utils/authService'

/**
 * Dedicated authentication page used by the /login and /signup routes.
 * Shares the exact same form (email + OTP + Google) as the auth modal.
 */
export default function AuthPage({ defaultMode = 'login' }) {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  useEffect(() => {
    if (getCurrentUser()) {
      navigate('/home', { replace: true })
    }
  }, [navigate])

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex items-start justify-center px-4 py-14">
      <div
        className={`w-full max-w-md rounded-3xl border p-8 shadow-2xl ${
          isDark
            ? 'bg-[#0d0b09] border-[#b8860b]/30 shadow-black/40'
            : 'bg-white border-[#b8860b]/20 shadow-[#b8860b]/10'
        }`}
      >
        <AuthForm
          mode={defaultMode}
          onModeChange={(next) => navigate(next === 'signup' ? '/signup' : '/login')}
          onSuccess={() => navigate('/home')}
        />
      </div>
    </div>
  )
}
