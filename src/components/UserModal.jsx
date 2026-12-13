import { useState, useEffect } from 'react'
import { X, User, Lock, Mail, Shield, Eye, EyeOff, Check, AlertCircle, Loader2 } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

export default function UserModal({ user, isOpen, onClose, onSave }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('admin')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isEditing = Boolean(user && user.id)

  useEffect(() => {
    if (user) {
      setUsername(user.username || '')
      setPassword('')
      setFullName(user.fullName || user.username || '')
      setEmail(user.email || '')
      setRole(user.role || 'admin')
      setError('')
    } else {
      setUsername('')
      setPassword('')
      setFullName('')
      setEmail('')
      setRole('admin')
      setError('')
    }
    setShowPassword(false)
  }, [user, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanUser = username.trim().toLowerCase()
    if (!cleanUser) {
      setError('Username is required.')
      return
    }

    if (!isEditing && (!password || password.trim().length < 4)) {
      setError('Password must be at least 4 characters long (e.g. ahmad123).')
      return
    }

    setLoading(true)
    try {
      await onSave({
        id: user?.id,
        username: cleanUser,
        password: password.trim() || undefined,
        fullName: fullName.trim() || cleanUser,
        email: email.trim() || `${cleanUser}@binafzalwears.com`,
        role,
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save user account.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = `w-full px-4 py-2.5 text-xs transition-all border focus:outline-none ${
    isDark
      ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-500'
      : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
  }`

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div
        className={`relative w-full max-w-lg border shadow-2xl overflow-hidden ${
          isDark ? 'bg-[#0f0d0a] border-[#b8860b]/30 text-white' : 'bg-white border-[#b8860b]/30 text-neutral-900'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#b8860b]/20 p-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#b8860b]/15 border border-[#b8860b]/40 flex items-center justify-center text-[#d4a017]">
              <User size={18} />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold">
                {isEditing ? `Edit User: @${user.username}` : 'Create New User Account'}
              </h3>
              <p className="text-[11px] text-neutral-400">
                {isEditing
                  ? 'Update role, name, or set a new password'
                  : 'Add a new administrative or staff user (e.g., ahmad / ahmad123)'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded hover:bg-neutral-800/40"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 border border-red-500/30 bg-red-500/10 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Username */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider mb-1 font-semibold ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
              Username *
            </label>
            <input
              type="text"
              required
              disabled={isEditing}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ahmad"
              className={`${inputClass} ${isEditing ? 'opacity-60 cursor-not-allowed' : ''}`}
            />
            {!isEditing && (
              <span className="text-[10px] text-neutral-500 mt-1 block">
                Alphanumeric characters only. (e.g. <code>ahmad</code>)
              </span>
            )}
          </div>

          {/* Full Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block text-[11px] uppercase tracking-wider mb-1 font-semibold ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ahmad Khan"
                className={inputClass}
              />
            </div>
            <div>
              <label className={`block text-[11px] uppercase tracking-wider mb-1 font-semibold ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ahmad@binafzalwears.com"
                className={inputClass}
              />
            </div>
          </div>

          {/* Password with Eye toggle */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={`block text-[11px] uppercase tracking-wider font-semibold ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                {isEditing ? 'New Password (Optional)' : 'Password *'}
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] text-[#d4a017] flex items-center gap-1 hover:underline cursor-pointer"
              >
                {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{showPassword ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required={!isEditing}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isEditing ? 'Leave blank to keep existing password' : 'e.g. ahmad123'}
                className={inputClass}
              />
            </div>
            {!isEditing && (
              <span className="text-[10px] text-neutral-500 mt-1 block">
                Minimum 4 characters (e.g. <code>ahmad123</code>).
              </span>
            )}
          </div>

          {/* Role Selection */}
          <div>
            <label className={`block text-[11px] uppercase tracking-wider mb-1.5 font-semibold ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
              Assigned Role *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 border flex flex-col justify-between cursor-pointer transition-all ${
                  role === 'admin'
                    ? 'border-[#b8860b] bg-[#b8860b]/15 text-[#d4a017]'
                    : isDark
                    ? 'border-[#b8860b]/15 bg-[#14110d] text-neutral-400'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs uppercase tracking-wider">Administrator</span>
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={role === 'admin'}
                    onChange={() => setRole('admin')}
                    className="accent-[#b8860b]"
                  />
                </div>
                <span className="text-[10px] text-neutral-400 leading-tight">
                  Full control: Products, Orders, Website Settings & User Management.
                </span>
              </label>

              <label
                className={`p-3 border flex flex-col justify-between cursor-pointer transition-all ${
                  role === 'owner'
                    ? 'border-blue-500 bg-blue-500/15 text-blue-400'
                    : isDark
                    ? 'border-[#b8860b]/15 bg-[#14110d] text-neutral-400'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs uppercase tracking-wider">Store Staff</span>
                  <input
                    type="radio"
                    name="role"
                    value="owner"
                    checked={role === 'owner'}
                    onChange={() => setRole('owner')}
                    className="accent-blue-500"
                  />
                </div>
                <span className="text-[10px] text-neutral-400 leading-tight">
                  Restricted: Manage products catalog and order enquiries only.
                </span>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-[#b8860b]/15 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-xs uppercase tracking-wider border cursor-pointer ${
                isDark ? 'border-neutral-700 text-neutral-400 hover:text-white' : 'border-neutral-300 text-neutral-600'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-[#b8860b] hover:bg-[#d4a017] text-white text-xs uppercase tracking-widest font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check size={14} />
                  <span>{isEditing ? 'Save Changes' : 'Create User'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
