import { X } from 'lucide-react'
import AuthForm from './AuthForm'

export default function AuthModal({ isOpen, onClose, defaultMode = 'login', onAuthSuccess }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[#0d0b09] border border-[#b8860b]/30 p-8 shadow-2xl shadow-black/80 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800/50 rounded-full transition-colors cursor-pointer"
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
