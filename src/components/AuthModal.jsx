import { X } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import AuthForm from './AuthForm'

export default function AuthModal({ isOpen, onClose, defaultMode = 'login', onAuthSuccess }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className={`relative w-full max-w-md rounded-3xl border p-8 max-h-[92vh] overflow-y-auto shadow-2xl ${
          isDark
            ? 'bg-[#0d0b09] border-[#b8860b]/30 shadow-black/80'
            : 'bg-white border-[#b8860b]/20 shadow-[#b8860b]/10'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-2 rounded-full transition-colors cursor-pointer ${
            isDark
              ? 'text-neutral-400 hover:text-white hover:bg-white/10'
              : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-900/5'
          }`}
        >
          <X size={18} />
        </button>

        <AuthForm
          defaultMode={defaultMode}
          onSuccess={(user) => {
            if (onAuthSuccess) onAuthSuccess(user)
            onClose()
          }}
        />
      </div>
    </div>
  )
}
