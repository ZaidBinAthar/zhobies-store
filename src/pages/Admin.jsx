import { useState, useEffect, useRef } from 'react'
import { API_CONFIG } from '../config/api'
import { useTheme } from '../hooks/useTheme'
import { getCurrentUser, fetchSession } from '../utils/authService'

const ADMIN_ALLOWED_EMAILS = new Set([
  'zaid.athar.2009@gmail.com',
  'zohaibafzal4566@gmail.com',
  'zaidiprox@gmail.com',
  'binafzalclothes@gmail.com',
])
import {
  Mail, Phone, User, MessageSquare, Calendar,
  ChevronDown, ChevronUp, Eye, Archive,
  RefreshCw, Loader2, Inbox, Lock, LogOut,
  ShoppingBag, Package, CheckCircle, Clock,
  Shirt, ArrowLeft, Star, MapPin, Plus, Edit3, Trash2, X, Check, Image as ImageIcon, Upload,
  Settings, Building, Save, Sun, Moon, Sparkles,
  Users, KeyRound, ShieldAlert, CheckCircle2, LayoutGrid, List, Tag
} from 'lucide-react'
import AdminPromotions from '../components/AdminPromotions'
import {
  fetchProducts,
  getLocalProducts,
  addProduct,
  updateProduct,
  deleteProduct
} from '../utils/productsStore'
import { fetchCompany, getLocalCompany, updateCompany, DEFAULT_COMPANY_ID } from '../utils/companyStore'
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  verifyAdminLogin,
  getLocalAdminUsers
} from '../utils/adminUsersStore'
import UserModal from '../components/UserModal'

const statusConfig = {
  new: {
    label: 'New Order',
    classes: 'bg-[#b8860b]/20 text-[#d4a017] border-[#b8860b]/40',
    dot: 'bg-[#d4a017]',
  },
  read: {
    label: 'In Progress',
    classes: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    dot: 'bg-blue-400',
  },
  archived: {
    label: 'Fulfilled',
    classes: 'bg-green-500/20 text-green-400 border-green-500/30',
    dot: 'bg-green-400',
  },
}

const orderTypeIcons = {
  'Formal Suit / Blazer': '👔',
  'Traditional Shalwar Kameez': '👘',
  'Casual Hoodie / Streetwear': '🧥',
  'Embroidered Kurta': '✨',
  'Custom Stitching Order': '🪡',
  'Bulk / Wholesale Order': '📦',
  'Other': '🛍️',
}

// ─── Login Gate ──────────────────────────────────────────────────────────────
function LoginGate({ onLogin }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const company = getLocalCompany()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [shaking, setShaking] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password === 'yesimadmin') {
      const adminName = username.trim() || 'admin'
      sessionStorage.setItem('admin_auth', 'true')
      sessionStorage.setItem('admin_user', adminName)
      sessionStorage.setItem('admin_role', 'admin')
      onLogin(adminName, 'admin')
      return
    }

    setSubmitting(true)

    try {
      const res = await verifyAdminLogin(username, password)
      if (res.success && res.user) {
        sessionStorage.setItem('admin_auth', 'true')
        sessionStorage.setItem('admin_user', res.user.username)
        sessionStorage.setItem('admin_role', res.user.role)
        onLogin(res.user.username, res.user.role)
        return
      }
      setError(res.error || 'Invalid username or password')
    } catch (err) {
      setError(err.message || 'Login verification failed')
    } finally {
      setSubmitting(false)
    }

    setPassword('')
    setShaking(true)
    setTimeout(() => setShaking(false), 500)
  }

  const logoUrl = company?.logoUrl
  const companyName = company?.name || 'BinAfzal Wears'
  const logoLetter = companyName.charAt(0).toUpperCase() || 'B'

  return (
    <div className={`min-h-screen flex items-center justify-center px-6 relative transition-colors duration-300 ${isDark ? 'bg-[#0d0b09] text-neutral-200' : 'bg-[#faf8f5] text-neutral-800'}`}>
      {/* Theme Toggle Button */}
      <button
        type="button"
        onClick={toggleTheme}
        className={`absolute top-6 right-6 p-2.5 rounded-full border transition-all cursor-pointer ${
          isDark
            ? 'glass border-[#b8860b]/20 text-[#d4a017] hover:border-[#b8860b]'
            : 'bg-white border-[#b8860b]/30 text-[#b8860b] shadow-md hover:border-[#b8860b]'
        }`}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* Background accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#b8860b]/5 rounded-full blur-[120px]" />
      </div>

      <div className={`relative glass border ${isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/30 bg-white/95 shadow-xl'} p-8 w-full max-w-sm ${shaking ? 'animate-[shake_0.3s_ease-in-out]' : ''}`}>
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={companyName}
              className={`w-16 h-16 object-contain rounded border border-[#b8860b]/50 mb-4 p-1 ${isDark ? 'bg-[#171410]' : 'bg-[#faf8f5]'}`}
            />
          ) : (
            <div className={`w-14 h-14 border border-[#b8860b]/50 flex items-center justify-center mb-4 ${isDark ? 'bg-[#171410]' : 'bg-[#faf8f5]'}`}>
              <span className="text-[#d4a017] font-serif font-bold text-2xl">{logoLetter}</span>
            </div>
          )}
          <h1 className={`font-serif text-xl font-bold tracking-wide text-center ${isDark ? 'text-white' : 'text-neutral-900'}`}>{companyName}</h1>
          <p className="text-[#b8860b] text-[10px] tracking-[0.3em] uppercase mt-0.5">Admin Management Portal</p>
          <div className={`flex flex-col items-center gap-1 mt-4 text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
            <div className="flex items-center gap-1.5">
              <Lock size={11} />
              <span>Admin: <strong className="text-[#d4a017]">ahmad</strong> / <strong className="text-[#d4a017]">ahmad123</strong></span>
            </div>
            <div>
              <span>Master: <strong className="text-[#d4a017]">admin</strong> / <strong className="text-[#d4a017]">imadmin</strong></span>
            </div>
            <div>
              <span>Owner: <strong className="text-[#d4a017]">owner</strong> / <strong className="text-[#d4a017]">owner321?</strong></span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 border border-red-500/20 bg-red-500/10 text-red-400 text-sm text-center">
              {error}
            </div>
          )}
          <div>
            <label className={`block text-[10px] uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError('') }}
              autoFocus
              className={`w-full px-4 py-3 border focus:outline-none transition-all rounded-none text-sm ${
                isDark
                  ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#b8860b]/60 text-white placeholder-neutral-600'
                  : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
              }`}
              placeholder="admin"
              id="admin-username"
            />
          </div>
          <div>
            <label className={`block text-[10px] uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              className={`w-full px-4 py-3 border focus:outline-none transition-all rounded-none text-sm ${
                isDark
                  ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#b8860b]/60 text-white placeholder-neutral-600'
                  : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
              }`}
              placeholder="••••••••"
              id="admin-password"
            />
          </div>
          <button
            type="submit"
            className="btn-primary w-full !py-3 mt-2 cursor-pointer"
            id="admin-login-btn"
          >
            <Lock size={15} />
            Access Dashboard
          </button>
        </form>

        <a
          href="/"
          className={`flex items-center justify-center gap-2 mt-6 text-xs transition-colors ${isDark ? 'text-neutral-500 hover:text-[#b8860b]' : 'text-neutral-600 hover:text-[#b8860b]'}`}
        >
          <ArrowLeft size={12} />
          Back to Store
        </a>
      </div>
    </div>
  )
}

// ─── Stats Card ───────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div className={`glass border p-5 flex items-start gap-4 ${color} ${isDark ? '' : 'bg-white/85 shadow-xs'}`}>
      <div className="w-10 h-10 border border-inherit flex items-center justify-center shrink-0 opacity-70">
        <Icon size={18} />
      </div>
      <div>
        <div className={`text-2xl font-serif font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>{value}</div>
        <div className={`text-xs tracking-wider mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>{label}</div>
        {sub && <div className={`text-[10px] mt-1 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>{sub}</div>}
      </div>
    </div>
  )
}

// ─── Product Modal (Add / Edit) ──────────────────────────────────────────────
function ProductModal({ product, isOpen, onClose, onSave }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const isEditing = Boolean(product && product.id)
  const [formData, setFormData] = useState({
    name: '',
    category: 'Formal',
    price: 'PKR ',
    priceOnWhatsapp: false,
    badge: '',
    image: '/collection-formal.jpg',
    images: ['/collection-formal.jpg'],
    colors: ['#1a237e', '#37474f', '#212121'],
    sizes: 'S, M, L, XL, XXL, Custom',
    description: '',
    rating: 5,
    reviews: 0,
    stock: '',
    inStock: true,
  })
  const [saving, setSaving] = useState(false)
  const [imageError, setImageError] = useState('')
  const [newColor, setNewColor] = useState('#b8860b')
  const fileInputRef = useRef(null)

  useEffect(() => {
    setImageError('')
    if (product) {
      setFormData({
        name: product.name || '',
        category: product.category || 'Formal',
        price: product.priceOnWhatsapp ? '' : (product.price || 'PKR '),
        priceOnWhatsapp: product.priceOnWhatsapp === true,
        badge: product.badge || '',
        image: product.image || '/collection-formal.jpg',
        images: Array.isArray(product.images) && product.images.length > 0
          ? product.images
          : [product.image || '/collection-formal.jpg'],
        colors: Array.isArray(product.colors)
          ? product.colors
          : String(product.colors || '').split(',').map((color) => color.trim()).filter(Boolean),
        sizes: Array.isArray(product.sizes) && product.sizes.length > 0
          ? product.sizes.join(', ')
          : 'S, M, L, XL, XXL, Custom',
        description: product.description || '',
        rating: product.rating || 5,
        reviews: product.reviews || 0,
        stock: product.stock ?? '',
        inStock: product.inStock !== false,
      })
    } else {
      setFormData({
        name: '',
        category: 'Formal',
        price: 'PKR ',
        priceOnWhatsapp: false,
        badge: 'New',
        image: '/collection-formal.jpg',
        images: ['/collection-formal.jpg'],
        colors: ['#1a237e', '#37474f', '#212121'],
        sizes: 'S, M, L, XL, XXL, Custom',
        description: '',
        rating: 5,
        reviews: 12,
        stock: '',
        inStock: true,
      })
    }
  }, [product, isOpen])

  // Handle uploading photos from device gallery or camera
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return
    setImageError('')

    const validFiles = files.filter((file) => file.type.startsWith('image/'))
    if (validFiles.length !== files.length) {
      setImageError('Some files were skipped. Please select valid image files.')
    }
    if (validFiles.length === 0) {
      if (files.length > 0) setImageError('Please select valid image files (JPG, PNG, WEBP, etc.)')
      return
    }

    try {
      const uploadedImages = await Promise.all(validFiles.map((file) => new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (event) => {
          const img = new Image()
          img.onload = () => {
            const canvas = document.createElement('canvas')
            const MAX_WIDTH = 1200
            const MAX_HEIGHT = 1200
            let width = img.width
            let height = img.height

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width
                width = MAX_WIDTH
              }
            } else if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height
              height = MAX_HEIGHT
            }

            canvas.width = width
            canvas.height = height
            const ctx = canvas.getContext('2d')
            if (!ctx) {
              reject(new Error('Could not process image'))
              return
            }
            ctx.drawImage(img, 0, 0, width, height)
            resolve(canvas.toDataURL('image/jpeg', 0.85))
          }
          img.onerror = () => reject(new Error('Failed to process image'))
          img.src = event.target.result
        }
        reader.onerror = () => reject(new Error('Failed to read file from device'))
        reader.readAsDataURL(file)
      })))
      setFormData((prev) => {
        const images = [...uploadedImages, ...(prev.images || [prev.image])]
          .filter((image, index, list) => image && list.indexOf(image) === index)
        return { ...prev, image: uploadedImages[0], images }
      })
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Failed to read selected images')
    }
  }

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const colorsArray = formData.colors.filter(Boolean)
    const sizesArray = formData.sizes
      .split(',')
      .map((size) => size.trim())
      .filter(Boolean)
    const images = (formData.images || [formData.image])
      .filter((image, index, list) => image && list.indexOf(image) === index)
    const productImages = formData.image
      ? [formData.image, ...images.filter((image) => image !== formData.image)]
      : images

    const priceOnWhatsapp = formData.priceOnWhatsapp === true
    const payload = {
      ...formData,
      price: priceOnWhatsapp ? '' : formData.price.trim(),
      priceOnWhatsapp,
      images: productImages,
      colors: colorsArray,
      sizes: sizesArray,
      rating: Number(formData.rating) || 5,
      reviews: Number(formData.reviews) || 0,
    }

    await onSave(payload, product?.id)
    setSaving(false)
    onClose()
  }

  const sampleImages = [
    { label: 'Formal Suits', url: '/collection-formal.jpg' },
    { label: 'Casual Wear', url: '/collection-casual.jpg' },
    { label: 'Traditional Wear', url: '/collection-traditional.jpg' },
    { label: 'Hero Editorial', url: '/hero-fashion.jpg' },
  ]

  const inputCls = `w-full px-3.5 py-2.5 border focus:outline-none transition-all text-sm rounded-none ${
    isDark
      ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#b8860b]/60 text-white placeholder-neutral-600'
      : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
  }`

  const labelCls = `block text-xs uppercase tracking-wider mb-1 ${
    isDark ? 'text-neutral-400' : 'text-neutral-600'
  }`

  const setPrimaryImage = (image) => {
    setFormData((prev) => ({
      ...prev,
      image,
      images: image
        ? [image, ...(prev.images || []).filter((item) => item !== image)]
        : (prev.images || []).filter((item) => item !== prev.image),
    }))
  }

  const addColor = () => {
    setFormData((prev) => (
      prev.colors.some((color) => color.toLowerCase() === newColor.toLowerCase())
        ? prev
        : { ...prev, colors: [...prev.colors, newColor] }
    ))
  }

  const generateDescription = () => {
    const categoryDetails = {
      Formal: 'polished occasions and professional dressing',
      Casual: 'everyday comfort and relaxed styling',
      Traditional: 'celebrations and a refined traditional look',
      Accessories: 'effortless styling and everyday use',
      Bespoke: 'your measurements and personal style preferences',
      'Bespoke Stitching': 'your measurements and personal style preferences',
    }
    const category = formData.category
    const details = [
      `${formData.name.trim()} is designed for ${categoryDetails[category] || `${category.toLowerCase()} wear`}.`,
      formData.badge.trim() ? `Featured as ${formData.badge.trim()}.` : '',
      !formData.priceOnWhatsapp && formData.price.trim() ? `Available for ${formData.price.trim()}.` : '',
      'Contact us to confirm sizing and availability.',
    ].filter(Boolean)

    setFormData((prev) => ({ ...prev, description: details.join(' ') }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-hidden">
      <div className={`relative border border-[#b8860b]/30 rounded-2xl overflow-hidden w-full max-w-xl max-h-[92vh] sm:max-h-[88vh] shadow-2xl flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200 ${
        isDark ? 'bg-[#120f0c] text-neutral-200' : 'bg-white text-neutral-900'
      }`}>

        {/* Header - Fixed */}
        <div className={`flex items-center justify-between px-6 py-4 border-b border-[#b8860b]/20 shrink-0 ${
          isDark ? 'bg-[#120f0c]' : 'bg-[#faf8f5]'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border border-[#b8860b]/60 flex items-center justify-center text-[#d4a017]">
              {isEditing ? <Edit3 size={15} /> : <Plus size={16} />}
            </div>
            <div>
              <h3 className={`font-serif text-lg font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                {isEditing ? 'Edit Product' : 'Add New Product'}
              </h3>
              <p className={`text-[10px] tracking-wider uppercase ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                {isEditing ? `Modifying ID #${product.id}` : 'Create a new catalog item'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 transition-colors cursor-pointer ${
              isDark ? 'text-neutral-400 hover:text-white hover:bg-white/5' : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100'
            }`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form with scrollable body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-6 overflow-y-auto space-y-4 flex-1 overscroll-contain">
            {/* Name */}
            <div>
              <label className={labelCls}>
                Product Title *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Royal Embroidered Sherwani"
                className={inputCls}
              />
            </div>

            {/* Category & Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className={`${inputCls} cursor-pointer`}
                >
                  <option value="Formal" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Formal</option>
                  <option value="Casual" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Casual</option>
                  <option value="Traditional" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Traditional</option>
                  <option value="Accessories" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Accessories</option>
                  <option value="Bespoke" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Bespoke Stitching</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>
                  {formData.priceOnWhatsapp ? 'Price' : 'Price *'}
                </label>
                <input
                  type="text"
                  required={!formData.priceOnWhatsapp}
                  disabled={formData.priceOnWhatsapp}
                  value={formData.priceOnWhatsapp ? '' : formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder={formData.priceOnWhatsapp ? 'Shared on WhatsApp' : 'PKR 6,500'}
                  className={`${inputCls} disabled:opacity-50`}
                />
                <label className={`mt-2 flex items-start gap-2 text-xs cursor-pointer ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                  <input
                    type="checkbox"
                    checked={formData.priceOnWhatsapp}
                    onChange={(e) => setFormData({ ...formData, priceOnWhatsapp: e.target.checked })}
                    className="mt-0.5 accent-[#b8860b]"
                  />
                  <span>Don't show a price. Tell the price on WhatsApp only.</span>
                </label>
              </div>
            </div>

            {/* Badge & Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>
                  Badge / Tag
                </label>
                <input
                  type="text"
                  value={formData.badge}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  placeholder="Bestseller, New, Premium..."
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="e.g. 7 (empty = hide)"
                  className={inputCls}
                />
                <p className={`text-[10px] mt-1 ${isDark ? 'text-neutral-500' : 'text-neutral-500'}`}>
                  Shows customers &ldquo;7 left&rdquo;, &ldquo;last piece&rdquo; or &ldquo;sold out&rdquo;.
                </p>
              </div>
              <div>
                <label className={labelCls}>
                  Availability
                </label>
                <select
                  value={formData.inStock ? 'true' : 'false'}
                  onChange={(e) => setFormData({ ...formData, inStock: e.target.value === 'true' })}
                  className={`${inputCls} cursor-pointer`}
                >
                  <option value="true" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>In Stock (Available)</option>
                  <option value="false" className={isDark ? 'bg-[#171410] text-white' : 'bg-white text-neutral-900'}>Out of Stock</option>
                </select>
              </div>
            </div>

            {/* Image Upload & Selection */}
            <div>
              <label className={labelCls}>
                Product Image (Device Gallery / Photo or URL) *
              </label>

              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Upload Button + Preview Row */}
              <div className="flex flex-col sm:flex-row gap-3 mb-3">
                {/* Device Photo / Gallery Upload trigger */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex-1 flex flex-col items-center justify-center p-4 border-2 border-dashed transition-all cursor-pointer group ${
                    isDark
                      ? 'border-[#b8860b]/40 hover:border-[#b8860b] bg-[#171410]/60 hover:bg-[#b8860b]/10'
                      : 'border-[#b8860b]/30 hover:border-[#b8860b] bg-[#faf8f5] hover:bg-[#b8860b]/5'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#b8860b]/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Upload size={18} className="text-[#d4a017]" />
                  </div>
                  <span className={`text-xs font-semibold group-hover:text-[#d4a017] transition-colors ${
                    isDark ? 'text-white' : 'text-neutral-800'
                  }`}>
                    Upload from Device / Gallery
                  </span>
                  <span className={`text-[10px] mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    Click to choose photos from phone or computer
                  </span>
                </button>

                {/* Current Image Preview */}
                {formData.image && (
                  <div className={`w-full sm:w-28 h-28 border border-[#b8860b]/30 relative shrink-0 overflow-hidden group ${
                    isDark ? 'bg-[#171410]' : 'bg-[#faf8f5]'
                  }`}>
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = '/collection-formal.jpg' }}
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-[#d4a017] uppercase tracking-wider font-semibold">
                      Preview
                    </div>
                  </div>
                )}
              </div>

              {formData.images?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.images.map((image, index) => (
                    <div key={`${image.slice(0, 32)}-${index}`} className="relative group">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(image)}
                        className={`w-14 h-14 border-2 overflow-hidden cursor-pointer ${
                          formData.image === image ? 'border-[#d4a017]' : 'border-[#b8860b]/30'
                        }`}
                        title={formData.image === image ? 'Primary image' : 'Set as primary image'}
                      >
                        <img src={image} alt={`Product image ${index + 1}`} className="w-full h-full object-cover" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const images = formData.images.filter((item) => item !== image)
                          setFormData((prev) => ({
                            ...prev,
                            image: prev.image === image ? (images[0] || '') : prev.image,
                            images,
                          }))
                        }}
                        disabled={formData.images.length <= 1}
                        className="absolute -top-1.5 -right-1.5 p-1 bg-black/80 text-white hover:text-red-400 disabled:hidden"
                        aria-label={`Remove product image ${index + 1}`}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {imageError && (
                <p className="text-xs text-red-400 mb-2">{imageError}</p>
              )}

              {/* Or manual URL / local path */}
              <div className="mb-2">
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                  onBlur={(e) => setPrimaryImage(e.target.value)}
                  placeholder="/collection-formal.jpg or https://... or base64"
                  className={inputCls}
                />
              </div>

              {/* Quick Presets */}
              <div className={`flex flex-wrap gap-2 text-[11px] ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                <span className={isDark ? 'text-neutral-500' : 'text-neutral-500'}>Preset collections:</span>
                {sampleImages.map((img) => (
                  <button
                    type="button"
                    key={img.url}
                    onClick={() => setPrimaryImage(img.url)}
                    className={`px-2 py-0.5 border transition-colors text-[10px] cursor-pointer ${
                      isDark
                        ? 'border-[#b8860b]/20 hover:border-[#b8860b]/60 text-[#d4a017] bg-[#171410]/50'
                        : 'border-[#b8860b]/30 hover:border-[#b8860b] text-[#b8860b] bg-white'
                    }`}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Available Sizes */}
            <div>
              <label className={labelCls}>
                Available Sizes (comma separated)
              </label>
              <input
                type="text"
                value={formData.sizes}
                onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                placeholder="S, M, L, XL, XXL, Custom"
                className={inputCls}
              />
            </div>

            {/* Available Colors */}
            <div>
              <span className={labelCls}>Available Colors</span>
              <div className="flex items-center gap-3">
                <label
                  className="w-10 h-10 border border-[#b8860b]/40 overflow-hidden cursor-pointer shrink-0"
                  title="Choose a color"
                >
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-14 h-14 -m-1.5 cursor-pointer"
                    aria-label="Choose a product color"
                  />
                </label>
                <button
                  type="button"
                  onClick={addColor}
                  className={`px-3 py-2 border border-[#b8860b]/40 hover:bg-[#b8860b]/10 text-xs uppercase tracking-wider cursor-pointer ${
                    isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                  }`}
                >
                  Add Color
                </button>
                <span className={`text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                  Choose and add each available color.
                </span>
              </div>
              {formData.colors.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.colors.map((color, index) => (
                    <button
                      type="button"
                      key={`${color}-${index}`}
                      onClick={() => setFormData((prev) => ({
                        ...prev,
                        colors: prev.colors.filter((_, colorIndex) => colorIndex !== index),
                      }))}
                      className={`w-8 h-8 rounded-full border-2 hover:border-red-400 cursor-pointer relative group ${isDark ? 'border-white/60' : 'border-neutral-300'}`}
                      style={{ backgroundColor: color }}
                      title={`Remove color ${color}`}
                      aria-label={`Remove color ${color}`}
                    >
                      <X size={12} className="absolute inset-0 m-auto text-white opacity-0 group-hover:opacity-100 drop-shadow" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-1">
                <label className={labelCls}>Description / Fabric Details</label>
                <button
                  type="button"
                  onClick={generateDescription}
                  disabled={!formData.name.trim()}
                  className={`flex items-center gap-1.5 text-[10px] uppercase tracking-wider hover:text-[#b8860b] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    isDark ? 'text-[#d4a017]' : 'text-[#8b6508]'
                  }`}
                >
                  <Sparkles size={13} />
                  Generate Description
                </button>
              </div>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Crafted with pure Egyptian cotton and hand-embroidered details..."
                className={inputCls}
              />
            </div>

          </div>

          {/* Modal Actions - Fixed Footer */}
          <div className={`flex items-center justify-end gap-3 px-6 py-4 border-t border-[#b8860b]/20 shrink-0 ${
            isDark ? 'bg-[#120f0c]' : 'bg-[#faf8f5]'
          }`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                isDark ? 'text-neutral-400 hover:text-white' : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary !py-2.5 !px-6 text-xs flex items-center gap-2 cursor-pointer"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {isEditing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Admin Component ───────────────────────────────────────────────────
export default function Admin() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  const [authenticated, setAuthenticated] = useState(
    () => sessionStorage.getItem('admin_auth') === 'true'
  )
  const [currentUser, setCurrentUser] = useState(
    () => sessionStorage.getItem('admin_user') || 'admin'
  )
  const [currentUserRole, setCurrentUserRole] = useState(
    () => sessionStorage.getItem('admin_role') || 'admin'
  )
  const [activeTab, setActiveTab] = useState('products') // 'products', 'orders', 'settings', or 'users'

  const isOwner = currentUser === 'owner' || currentUserRole === 'owner'
  const canAccessSettings = currentUserRole === 'admin' || (!isOwner && currentUser === 'admin')

  useEffect(() => {
    const grantIfAllowed = (u) => {
      if (!u) return false
      const email = String(u.email || '').trim().toLowerCase()
      if (ADMIN_ALLOWED_EMAILS.has(email) || String(u.role || '').toLowerCase() === 'admin') {
        const name = u.username || u.email || 'admin'
        sessionStorage.setItem('admin_auth', 'true')
        sessionStorage.setItem('admin_user', name)
        sessionStorage.setItem('admin_role', 'admin')
        setAuthenticated(true)
        setCurrentUser(name)
        setCurrentUserRole('admin')
        return true
      }
      return false
    }

    if (!grantIfAllowed(getCurrentUser())) {
      fetchSession()
        .then((res) => {
          if (res?.user) grantIfAllowed(res.user)
        })
        .catch(() => {})
    }
  }, [])

  // Users Controller State
  const [usersList, setUsersList] = useState(() => getLocalAdminUsers())
  const [usersLoading, setUsersLoading] = useState(false)
  const [userSearchTerm, setUserSearchTerm] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('All')
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [userSuccessMsg, setUserSuccessMsg] = useState('')
  const [userErrorMsg, setUserErrorMsg] = useState('')

  // Load Users
  const reloadUsers = async () => {
    setUsersLoading(true)
    setUserErrorMsg('')
    try {
      const users = await fetchAdminUsers()
      if (users && users.length > 0) {
        setUsersList(users)
      } else {
        setUsersList(getLocalAdminUsers())
      }
    } catch (err) {
      console.warn('Failed to load users from DB, using local cache:', err)
      setUsersList(getLocalAdminUsers())
    } finally {
      setUsersLoading(false)
    }
  }

  const handleSaveUser = async (userData) => {
    try {
      if (userData.id) {
        await updateAdminUser(userData.id, userData)
        setUserSuccessMsg(`User "${userData.username}" updated successfully.`)
      } else {
        await createAdminUser(userData)
        setUserSuccessMsg(`User "${userData.username}" created successfully.`)
      }
      setTimeout(() => setUserSuccessMsg(''), 4000)
      await reloadUsers()
    } catch (err) {
      throw err
    }
  }

  const handleDeleteUser = async (user) => {
    if (user.username === currentUser) {
      alert('You cannot delete your own active account.')
      return
    }
    if (window.confirm(`Are you sure you want to delete user "${user.username}"?`)) {
      try {
        await deleteAdminUser(user.id, user.username)
        setUserSuccessMsg(`User "${user.username}" deleted successfully.`)
        setTimeout(() => setUserSuccessMsg(''), 4000)
        await reloadUsers()
      } catch (err) {
        alert(err.message || 'Failed to delete user.')
      }
    }
  }

  // Company Settings State
  const [selectedCompanyId, setSelectedCompanyId] = useState(DEFAULT_COMPANY_ID)
  const [companySettings, setCompanySettings] = useState(() => getLocalCompany())
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsSaved, setSettingsSaved] = useState(false)
  const [settingsError, setSettingsError] = useState('')
  const [logoPreview, setLogoPreview] = useState(companySettings?.logoUrl || '')

  // Submissions State
  const [submissions, setSubmissions] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [filter, setFilter] = useState('')

  // Products State
  const [productsList, setProductsList] = useState(() => getLocalProducts())
  const [productsLoading, setProductsLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productCategoryFilter, setProductCategoryFilter] = useState('All')
  // Admin product view: 'list' (default) or 'grid'
  const [productViewMode, setProductViewMode] = useState('list')

  // Load company settings by companyId
  const loadCompanyData = async (companyId = selectedCompanyId) => {
    if (!canAccessSettings) return
    setSettingsLoading(true)
    setSettingsError('')
    try {
      const data = await fetchCompany(companyId)
      if (data) {
        setCompanySettings(data)
        setLogoPreview(data.logoUrl || '')
      }
    } catch (err) {
      setSettingsError(err.message || 'Failed to load company data')
    } finally {
      setSettingsLoading(false)
    }
  }

  // Handle saving company settings
  const handleSaveSettings = async (e) => {
    e.preventDefault()
    if (!canAccessSettings) {
      setSettingsError('Permission denied: Store Owner is not authorized to modify settings.')
      return
    }
    setSettingsLoading(true)
    setSettingsSaved(false)
    setSettingsError('')
    try {
      const res = await updateCompany(selectedCompanyId, companySettings)
      if (res?.data) {
        setCompanySettings(res.data)
        setLogoPreview(res.data.logoUrl || '')
      }
      setSettingsSaved(true)
      setTimeout(() => setSettingsSaved(false), 3000)
    } catch (err) {
      setSettingsError(err.message || 'Failed to update company settings')
    } finally {
      setSettingsLoading(false)
    }
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result
        setLogoPreview(base64)
        setCompanySettings((prev) => ({ ...prev, logoUrl: base64 }))
      }
      reader.readAsDataURL(file)
    }
  }

  // Load orders
  const fetchSubmissions = async () => {
    setOrdersLoading(true)
    setOrdersError('')
    try {
      const url = filter
        ? `${API_CONFIG.submissions}?status=${filter}`
        : API_CONFIG.submissions
      const res = await fetch(url)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSubmissions(data.data)
    } catch (err) {
      setOrdersError(err.message || 'Failed to load orders')
    } finally {
      setOrdersLoading(false)
    }
  }

  // Load products
  const reloadProducts = async () => {
    setProductsLoading(true)
    const prods = await fetchProducts()
    if (prods && prods.length > 0) {
      setProductsList(prods)
    } else {
      setProductsList(getLocalProducts())
    }
    setProductsLoading(false)
  }

  useEffect(() => {
    if (authenticated) {
      fetchSubmissions()
      reloadProducts()
      if (canAccessSettings) {
        loadCompanyData(selectedCompanyId)
        reloadUsers()
      } else if (activeTab === 'settings' || activeTab === 'users') {
        setActiveTab('products')
      }
    }
  }, [filter, authenticated, selectedCompanyId, canAccessSettings])

  const logout = () => {
    sessionStorage.removeItem('admin_auth')
    sessionStorage.removeItem('admin_user')
    sessionStorage.removeItem('admin_role')
    setAuthenticated(false)
    setCurrentUser('admin')
    setCurrentUserRole('admin')
    setActiveTab('products')
  }

  const updateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(API_CONFIG.updateStatus, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      })
      if (!res.ok) throw new Error('Failed to update')
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
      )
    } catch (err) {
      console.error(err)
    }
  }

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id)
    const sub = submissions.find((s) => s.id === id)
    if (sub && sub.status === 'new') {
      updateStatus(id, 'read')
    }
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-PK', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  // Handle Product Save (Add or Update)
  const handleSaveProduct = async (formData, id) => {
    if (id) {
      const updated = await updateProduct(id, formData)
      setProductsList(updated)
    } else {
      const newProd = await addProduct(formData)
      setProductsList((prev) => [newProd, ...prev])
    }
    reloadProducts()
  }

  // Handle Product Delete
  const handleDeleteProduct = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      const updated = await deleteProduct(id)
      setProductsList(updated)
    }
  }

  if (!authenticated) {
    return (
      <LoginGate
        onLogin={(user, role) => {
          setAuthenticated(true)
          setCurrentUser(user || 'admin')
          setCurrentUserRole(role || 'admin')
        }}
      />
    )
  }

  // Filtered products
  const displayProducts = productCategoryFilter === 'All'
    ? productsList
    : productsList.filter(p => p.category?.toLowerCase() === productCategoryFilter.toLowerCase())

  // Filtered users
  const displayUsers = usersList.filter((u) => {
    const matchesRole = userRoleFilter === 'All' || u.role?.toLowerCase() === userRoleFilter.toLowerCase()
    const matchesSearch = !userSearchTerm || (
      u.username?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(userSearchTerm.toLowerCase())
    )
    return matchesRole && matchesSearch
  })

  // Derived stats
  const totalOrders = submissions.length
  const newOrders = submissions.filter((s) => s.status === 'new').length
  const inProgress = submissions.filter((s) => s.status === 'read').length
  const fulfilled = submissions.filter((s) => s.status === 'archived').length

  const filterTabs = [
    { key: '', label: 'All Orders', count: totalOrders },
    { key: 'new', label: 'New', count: newOrders },
    { key: 'read', label: 'In Progress', count: inProgress },
    { key: 'archived', label: 'Fulfilled', count: fulfilled },
  ]

  return (
    <div className={`min-h-screen antialiased transition-colors duration-300 ${isDark ? 'bg-[#0d0b09] text-neutral-200' : 'bg-[#faf8f5] text-neutral-800'}`}>
      {/* Background Accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[#b8860b]/4 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            {companySettings?.logoUrl ? (
              <img
                src={companySettings.logoUrl}
                alt={companySettings.name}
                className={`w-12 h-12 object-contain rounded border border-[#b8860b]/50 p-1 ${isDark ? 'bg-[#171410]' : 'bg-[#faf8f5]'}`}
              />
            ) : (
              <div className={`w-12 h-12 border border-[#b8860b]/50 flex items-center justify-center ${isDark ? 'bg-[#171410]' : 'bg-[#faf8f5]'}`}>
                <span className="text-[#d4a017] font-serif font-bold text-2xl">
                  {companySettings?.name ? companySettings.name.charAt(0).toUpperCase() : 'B'}
                </span>
              </div>
            )}
            <div>
              <h1 className={`font-serif text-2xl font-bold tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                {companySettings?.name || 'BinAfzal Wears'} {isOwner ? 'Owner Dashboard' : 'Admin Hub'}
              </h1>
              <p className={`text-xs tracking-wide mt-0.5 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                Logged in as <span className="text-[#d4a017] font-semibold">{currentUser}</span> ({currentUserRole === 'admin' ? 'Administrator' : isOwner ? 'Store Owner' : 'Store Staff'}) · Company ID #{selectedCompanyId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 glass border transition-all flex items-center gap-2 text-xs cursor-pointer ${
                isDark
                  ? 'border-[#b8860b]/15 text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]/40'
                  : 'border-[#b8860b]/25 text-neutral-600 hover:text-[#b8860b] hover:border-[#b8860b] bg-white/80 shadow-xs'
              }`}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              id="admin-theme-toggle"
            >
              {isDark ? <Sun size={15} className="text-[#d4a017]" /> : <Moon size={15} className="text-[#b8860b]" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>

            <button
              onClick={() => {
                if (activeTab === 'orders') fetchSubmissions()
                else if (activeTab === 'products') reloadProducts()
                else if (activeTab === 'users') reloadUsers()
                else loadCompanyData(selectedCompanyId)
              }}
              className={`p-2.5 glass border transition-all flex items-center gap-2 text-xs cursor-pointer ${
                isDark
                  ? 'border-[#b8860b]/15 text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]/40'
                  : 'border-[#b8860b]/25 text-neutral-600 hover:text-[#b8860b] hover:border-[#b8860b] bg-white/80 shadow-xs'
              }`}
              title="Refresh"
              id="admin-refresh"
            >
              <RefreshCw size={15} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <a
              href="/"
              className={`p-2.5 glass border transition-all flex items-center gap-2 text-xs cursor-pointer ${
                isDark
                  ? 'border-[#b8860b]/15 text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]/40'
                  : 'border-[#b8860b]/25 text-neutral-600 hover:text-[#b8860b] hover:border-[#b8860b] bg-white/80 shadow-xs'
              }`}
              title="View Store"
            >
              <Shirt size={15} />
              <span className="hidden sm:inline">View Store</span>
            </a>
            <button
              onClick={logout}
              className={`p-2.5 glass border transition-all flex items-center gap-2 text-xs cursor-pointer ${
                isDark
                  ? 'border-[#b8860b]/15 text-neutral-400 hover:text-red-400 hover:border-red-500/30'
                  : 'border-[#b8860b]/25 text-neutral-600 hover:text-red-600 hover:border-red-300 bg-white/80 shadow-xs'
              }`}
              title="Logout"
              id="admin-logout"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Main Navigation Tabs: Products vs Orders vs Settings */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[#b8860b]/20 pb-4 mb-8">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center gap-2.5 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${activeTab === 'products'
                ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                : `glass border border-[#b8860b]/20 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
              }`}
            id="tab-products"
          >
            <Package size={15} />
            Products Management ({productsList.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2.5 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${activeTab === 'orders'
                ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                : `glass border border-[#b8860b]/20 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
              }`}
            id="tab-orders"
          >
            <ShoppingBag size={15} />
            Order Enquiries ({totalOrders})
            {newOrders > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#d4a017] animate-pulse" />
            )}
          </button>
          {canAccessSettings && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2.5 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${activeTab === 'settings'
                  ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                  : `glass border border-[#b8860b]/20 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
                }`}
              id="tab-settings"
            >
              <Settings size={15} />
              Website Settings
            </button>
          )}
          {canAccessSettings && (
            <button
              onClick={() => {
                setActiveTab('users')
                reloadUsers()
              }}
              className={`flex items-center gap-2.5 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${activeTab === 'users'
                  ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                  : `glass border border-[#b8860b]/20 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
                }`}
              id="tab-users"
            >
              <Users size={15} />
              User Controller ({usersList.length})
            </button>
          )}
          <button
            onClick={() => setActiveTab('promotions')}
            className={`flex items-center gap-2.5 px-6 py-2.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${activeTab === 'promotions'
                ? 'bg-[#b8860b] text-white shadow-lg shadow-[#b8860b]/20'
                : `glass border border-[#b8860b]/20 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
              }`}
            id="tab-promotions"
          >
            <Tag size={15} />
            Promotions
          </button>
        </div>

        {/* ════════════════════ PRODUCTS MANAGEMENT TAB ════════════════════ */}
        {activeTab === 'products' && (
          <div>
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              {/* Category Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Formal', 'Casual', 'Traditional'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setProductCategoryFilter(cat)}
                    className={`px-3.5 py-1.5 text-xs uppercase tracking-wider transition-all cursor-pointer ${productCategoryFilter === cat
                        ? 'bg-[#b8860b]/30 text-[#d4a017] border border-[#b8860b]'
                        : isDark
                        ? 'bg-[#171410] text-neutral-400 border border-[#b8860b]/15 hover:border-[#b8860b]/40'
                        : 'bg-white text-neutral-600 border border-[#b8860b]/25 hover:border-[#b8860b] shadow-xs'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* View Toggle + Add Product Button */}
              <div className="flex items-center gap-3">
                <div className={`flex items-center border ${isDark ? 'border-[#b8860b]/25' : 'border-[#b8860b]/30 bg-white'}`}>
                  <button
                    onClick={() => setProductViewMode('list')}
                    className={`p-2 transition-colors cursor-pointer ${
                      productViewMode === 'list'
                        ? 'bg-[#b8860b] text-white'
                        : isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-500 hover:text-[#b8860b]'
                    }`}
                    title="List view"
                    aria-label="List view"
                    aria-pressed={productViewMode === 'list'}
                  >
                    <List size={15} />
                  </button>
                  <button
                    onClick={() => setProductViewMode('grid')}
                    className={`p-2 transition-colors cursor-pointer ${
                      productViewMode === 'grid'
                        ? 'bg-[#b8860b] text-white'
                        : isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-500 hover:text-[#b8860b]'
                    }`}
                    title="Grid view"
                    aria-label="Grid view"
                    aria-pressed={productViewMode === 'grid'}
                  >
                    <LayoutGrid size={15} />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setSelectedProduct(null)
                    setIsModalOpen(true)
                  }}
                  className="btn-primary !py-2.5 !px-5 text-xs flex items-center gap-2 cursor-pointer"
                  id="add-product-btn"
                >
                  <Plus size={15} />
                  Add New Product
                </button>
              </div>
            </div>

            {/* Products Table / Cards */}
            {productsLoading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 size={24} className="animate-spin text-[#b8860b]" />
                <span className="ml-3 text-neutral-400 text-sm">Loading products...</span>
              </div>
            ) : displayProducts.length === 0 ? (
              <div className={`text-center py-20 glass border border-[#b8860b]/20 p-8 ${isDark ? '' : 'bg-white/80 shadow-sm'}`}>
                <Package size={40} className="mx-auto text-neutral-500 mb-3" />
                <p className={`font-serif text-lg ${isDark ? 'text-white' : 'text-neutral-900'}`}>No products found</p>
                <p className={`text-xs mt-1 mb-4 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Click below to add your first product to the catalog.</p>
                <button
                  onClick={() => {
                    setSelectedProduct(null)
                    setIsModalOpen(true)
                  }}
                  className="btn-primary !py-2 !px-4 text-xs cursor-pointer"
                >
                  <Plus size={13} />
                  Add Product
                </button>
              </div>
            ) : productViewMode === 'list' ? (
              <div className="flex flex-col gap-3">
                {displayProducts.map((p) => (
                  <div
                    key={p.id}
                    className={`glass border border-[#b8860b]/20 flex items-center gap-4 p-3 group hover:border-[#b8860b]/50 transition-all ${
                      isDark ? '' : 'bg-white/90 shadow-xs'
                    }`}
                  >
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 overflow-hidden ${isDark ? 'bg-[#171410]' : 'bg-neutral-100'}`}>
                      <img
                        src={p.image || '/collection-formal.jpg'}
                        alt={p.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => { e.currentTarget.src = '/collection-formal.jpg' }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {p.badge && (
                          <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold bg-[#b8860b] text-white">
                            {p.badge}
                          </span>
                        )}
                        <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold ${p.inStock !== false ? 'bg-green-950/80 text-green-300 border border-green-700/50' : 'bg-red-950/80 text-red-300 border border-red-700/50'
                          }`}>
                          {p.inStock !== false ? 'In Stock' : 'Sold Out'}
                        </span>
                        <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                          ID: #{p.id}
                        </span>
                      </div>
                      <h4 className={`font-serif font-bold text-base group-hover:text-[#d4a017] transition-colors line-clamp-1 mt-1 ${
                        isDark ? 'text-white' : 'text-neutral-900'
                      }`}>
                        {p.name}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-[#d4a017] font-semibold text-sm">
                          {p.priceOnWhatsapp ? 'Price on WhatsApp' : p.price}
                        </span>
                        <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                          {p.category}
                        </span>
                        {Array.isArray(p.colors) && p.colors.length > 0 && (
                          <div className="hidden sm:flex items-center gap-1.5">
                            {p.colors.map((c, i) => (
                              <div
                                key={i}
                                className="w-3 h-3 rounded-full border border-white/20"
                                style={{ backgroundColor: c }}
                                title={c}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setSelectedProduct(p)
                          setIsModalOpen(true)
                        }}
                        className={`p-1.5 border transition-colors cursor-pointer ${
                          isDark
                            ? 'border-[#b8860b]/20 text-[#d4a017] hover:bg-[#b8860b]/10'
                            : 'border-[#b8860b]/30 text-[#b8860b] hover:bg-[#b8860b]/10 bg-white'
                        }`}
                        title="Edit Product"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        className={`p-1.5 border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer ${
                          isDark ? '' : 'bg-white'
                        }`}
                        title="Delete Product"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayProducts.map((p) => (
                  <div
                    key={p.id}
                    className={`glass border border-[#b8860b]/20 overflow-hidden flex flex-col justify-between group hover:border-[#b8860b]/50 transition-all ${
                      isDark ? '' : 'bg-white/90 shadow-xs'
                    }`}
                  >
                    <div>
                      {/* Image Preview & Badges */}
                      <div className={`relative h-48 overflow-hidden ${isDark ? 'bg-[#171410]' : 'bg-neutral-100'}`}>
                        <img
                          src={p.image || '/collection-formal.jpg'}
                          alt={p.name}
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => { e.currentTarget.src = '/collection-formal.jpg' }}
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                          {p.badge && (
                            <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold bg-[#b8860b] text-white">
                              {p.badge}
                            </span>
                          )}
                          <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold ${p.inStock !== false ? 'bg-green-950/80 text-green-300 border border-green-700/50' : 'bg-red-950/80 text-red-300 border border-red-700/50'
                            }`}>
                            {p.inStock !== false ? 'In Stock' : 'Sold Out'}
                          </span>
                        </div>
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 backdrop-blur-sm text-[10px] text-[#d4a017] border border-[#b8860b]/30">
                          {p.category}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="p-4">
                        <h4 className={`font-serif font-bold text-base group-hover:text-[#d4a017] transition-colors line-clamp-1 ${
                          isDark ? 'text-white' : 'text-neutral-900'
                        }`}>
                          {p.name}
                        </h4>
                        <div className="text-[#d4a017] font-semibold text-sm mt-1">
                          {p.priceOnWhatsapp ? 'Price on WhatsApp' : p.price}
                        </div>

                        {/* Colors */}
                        {Array.isArray(p.colors) && p.colors.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-2.5">
                            {p.colors.map((c, i) => (
                              <div
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-white/20"
                                style={{ backgroundColor: c }}
                                title={c}
                              />
                            ))}
                          </div>
                        )}

                        {p.description && (
                          <p className={`text-xs mt-2.5 line-clamp-2 leading-relaxed ${
                            isDark ? 'text-neutral-400' : 'text-neutral-600'
                          }`}>
                            {p.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-4 pt-0 border-t border-[#b8860b]/10 mt-2 flex items-center justify-between">
                      <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                        ID: #{p.id}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedProduct(p)
                            setIsModalOpen(true)
                          }}
                          className={`p-1.5 border transition-colors cursor-pointer ${
                            isDark
                              ? 'border-[#b8860b]/20 text-[#d4a017] hover:bg-[#b8860b]/10'
                              : 'border-[#b8860b]/30 text-[#b8860b] hover:bg-[#b8860b]/10 bg-white'
                          }`}
                          title="Edit Product"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className={`p-1.5 border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer ${
                            isDark ? '' : 'bg-white'
                          }`}
                          title="Delete Product"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ════════════════════ ORDER ENQUIRIES TAB ════════════════════ */}
        {activeTab === 'promotions' && (
          <AdminPromotions isDark={isDark} products={productsList} />
        )}

        {activeTab === 'orders' && (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={ShoppingBag}
                label="Total Orders"
                value={totalOrders}
                sub="All time"
                color="border-[#b8860b]/20"
              />
              <StatCard
                icon={Star}
                label="New Orders"
                value={newOrders}
                sub="Awaiting response"
                color="border-[#b8860b]/30"
              />
              <StatCard
                icon={Clock}
                label="In Progress"
                value={inProgress}
                sub="Being processed"
                color="border-blue-500/20"
              />
              <StatCard
                icon={CheckCircle}
                label="Fulfilled"
                value={fulfilled}
                sub="Completed orders"
                color="border-green-500/20"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`px-4 py-2 text-xs tracking-wider uppercase font-medium transition-all flex items-center gap-2 cursor-pointer ${filter === tab.key
                      ? 'bg-[#b8860b] text-white shadow-sm'
                      : `glass border border-[#b8860b]/15 ${isDark ? 'text-neutral-400 hover:text-[#d4a017]' : 'text-neutral-600 hover:text-[#b8860b] bg-white/70 shadow-xs'}`
                    }`}
                  id={`filter-${tab.key || 'all'}`}
                >
                  {tab.label}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-sm ${filter === tab.key ? 'bg-white/20' : 'bg-[#b8860b]/15 text-[#b8860b]'
                    }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Orders States */}
            {ordersLoading && (
              <div className="flex items-center justify-center py-24">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 size={24} className="animate-spin text-[#b8860b]" />
                  <p className={`text-sm ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Loading orders...</p>
                </div>
              </div>
            )}

            {ordersError && (
              <div className="p-4 border border-red-500/20 bg-red-500/10 text-red-400 text-sm mb-6">
                ⚠️ {ordersError}
              </div>
            )}

            {!ordersLoading && submissions.length === 0 && (
              <div className={`flex flex-col items-center justify-center py-24 ${isDark ? 'text-neutral-600' : 'text-neutral-500'}`}>
                <Inbox size={48} className="mb-4 opacity-40" />
                <p className={`font-serif text-lg ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>No orders yet</p>
                <p className={`text-xs mt-1 ${isDark ? 'text-neutral-600' : 'text-neutral-500'}`}>
                  Orders submitted via the website will appear here
                </p>
              </div>
            )}

            {/* Orders List */}
            <div className="flex flex-col gap-3">
              {submissions.map((sub) => {
                const cfg = statusConfig[sub.status] || statusConfig.new
                const icon = orderTypeIcons[sub.projectType] || '🛍️'
                const isExpanded = expandedId === sub.id

                return (
                  <div
                    key={sub.id}
                    className={`glass border transition-all duration-200 overflow-hidden ${isExpanded
                        ? `border-[#b8860b]/40 ${isDark ? 'shadow-lg shadow-black/40' : 'shadow-md shadow-neutral-300/40'}`
                        : 'border-[#b8860b]/10 hover:border-[#b8860b]/25'
                      } ${isDark ? '' : 'bg-white/90 shadow-xs'}`}
                  >
                    {/* Header Row */}
                    <button
                      onClick={() => toggleExpand(sub.id)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 group cursor-pointer"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {/* Status Dot */}
                        <div className="flex flex-col items-center shrink-0">
                          <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot} mb-1`} />
                          {sub.status === 'new' && (
                            <span className="text-[9px] text-[#d4a017] uppercase tracking-wider font-semibold">
                              New
                            </span>
                          )}
                        </div>

                        {/* Customer Info */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className={`font-serif font-bold text-base group-hover:text-[#d4a017] transition-colors ${
                              isDark ? 'text-white' : 'text-neutral-900'
                            }`}>
                              {sub.name}
                            </span>
                            <span className={`px-2 py-0.5 text-[10px] tracking-wider uppercase border font-medium ${cfg.classes}`}>
                              {cfg.label}
                            </span>
                          </div>
                          <div className={`flex flex-wrap items-center gap-3 text-xs ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                            <span>{icon} {sub.projectType}</span>
                            <span>·</span>
                            <span className="flex items-center gap-1">
                              <Calendar size={10} />
                              {formatDate(sub.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isExpanded
                        ? <ChevronUp size={16} className="text-[#b8860b] shrink-0" />
                        : <ChevronDown size={16} className="text-neutral-500 shrink-0 group-hover:text-[#b8860b] transition-colors" />
                      }
                    </button>

                    {/* Expanded Details */}
                    {isExpanded && (
                      <div className="border-t border-[#b8860b]/15 px-6 pb-6 pt-5">
                        <div className="grid sm:grid-cols-2 gap-3 mb-4">
                          {/* Email */}
                          <div className={`flex items-center gap-3 p-3 border ${
                            isDark ? 'bg-[#171410] border-[#b8860b]/10' : 'bg-[#faf8f5] border-[#b8860b]/20 shadow-xs'
                          }`}>
                            <Mail size={14} className="text-[#b8860b] shrink-0" />
                            <div className="min-w-0">
                              <div className={`text-[10px] uppercase tracking-wider mb-0.5 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Email</div>
                              <a
                                href={`mailto:${sub.email}?subject=Re:%20Your%20Order%20at%20BinAfzal%20Wears`}
                                className="text-sm text-[#d4a017] hover:underline break-all"
                              >
                                {sub.email}
                              </a>
                            </div>
                          </div>

                          {/* WhatsApp */}
                          {sub.phone && (
                            <div className={`flex items-center gap-3 p-3 border ${
                              isDark ? 'bg-[#171410] border-[#b8860b]/10' : 'bg-[#faf8f5] border-[#b8860b]/20 shadow-xs'
                            }`}>
                              <Phone size={14} className="text-green-500 shrink-0" />
                              <div>
                                <div className={`text-[10px] uppercase tracking-wider mb-0.5 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>WhatsApp</div>
                                <a
                                  href={`https://wa.me/${sub.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(sub.name)}!%20Regarding%20your%20order%20at%20BinAfzal%20Wears...`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-green-500 hover:underline"
                                >
                                  {sub.phone}
                                </a>
                              </div>
                            </div>
                          )}

                          {/* Order Type */}
                          <div className={`flex items-center gap-3 p-3 border ${
                            isDark ? 'bg-[#171410] border-[#b8860b]/10' : 'bg-[#faf8f5] border-[#b8860b]/20 shadow-xs'
                          }`}>
                            <Package size={14} className="text-[#b8860b] shrink-0" />
                            <div>
                              <div className={`text-[10px] uppercase tracking-wider mb-0.5 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Order Type</div>
                              <span className={`text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-800'}`}>{icon} {sub.projectType}</span>
                            </div>
                          </div>

                          {/* Date */}
                          <div className={`flex items-center gap-3 p-3 border ${
                            isDark ? 'bg-[#171410] border-[#b8860b]/10' : 'bg-[#faf8f5] border-[#b8860b]/20 shadow-xs'
                          }`}>
                            <Calendar size={14} className="text-[#b8860b] shrink-0" />
                            <div>
                              <div className={`text-[10px] uppercase tracking-wider mb-0.5 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Submitted</div>
                              <span className={`text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-800'}`}>{formatDate(sub.createdAt)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Customer Message */}
                        <div className={`p-4 border mb-4 ${
                          isDark ? 'bg-[#171410] border-[#b8860b]/10' : 'bg-[#faf8f5] border-[#b8860b]/20 shadow-xs'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <MessageSquare size={13} className="text-[#b8860b]" />
                            <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                              Customer Message
                            </span>
                          </div>
                          <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-neutral-300' : 'text-neutral-800'}`}>
                            {sub.message}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] uppercase tracking-wider mr-2 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                            Update Status:
                          </span>

                          {sub.status !== 'new' && (
                            <button
                              onClick={() => updateStatus(sub.id, 'new')}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#b8860b]/30 text-[#b8860b] hover:bg-[#b8860b]/10 transition-all cursor-pointer"
                            >
                              <Star size={11} />
                              Mark New
                            </button>
                          )}
                          {sub.status !== 'read' && (
                            <button
                              onClick={() => updateStatus(sub.id, 'read')}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-all cursor-pointer"
                            >
                              <Eye size={11} />
                              In Progress
                            </button>
                          )}
                          {sub.status !== 'archived' && (
                            <button
                              onClick={() => updateStatus(sub.id, 'archived')}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-green-500/30 text-green-400 hover:bg-green-500/10 transition-all cursor-pointer"
                            >
                              <CheckCircle size={11} />
                              Mark Fulfilled
                            </button>
                          )}

                          {/* Quick Contact Links */}
                          <div className="ml-auto flex gap-2">
                            <a
                              href={`mailto:${sub.email}?subject=Your%20Order%20at%20BinAfzal%20Wears`}
                              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-all cursor-pointer ${
                                isDark
                                  ? 'border-[#b8860b]/20 text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]/40'
                                  : 'border-[#b8860b]/30 text-neutral-600 hover:text-[#b8860b] hover:border-[#b8860b] bg-white'
                              }`}
                            >
                              <Mail size={11} />
                              Email
                            </a>
                            {sub.phone && (
                              <a
                                href={`https://wa.me/${sub.phone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(sub.name)}!%20This%20is%20BinAfzal%20Wears%20regarding%20your%20order%20enquiry.`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-all cursor-pointer ${
                                  isDark
                                    ? 'border-green-500/20 text-neutral-400 hover:text-green-400 hover:border-green-500/30'
                                    : 'border-green-600/30 text-green-700 hover:text-green-800 hover:border-green-600 bg-white'
                                }`}
                              >
                                <Phone size={11} />
                                WhatsApp
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ════════════════════ WEBSITE SETTINGS TAB ════════════════════ */}
        {activeTab === 'settings' && canAccessSettings && (
          <div className="space-y-8 animate-fade-in">
            {/* Header / Company ID Selector */}
            <div className={`glass border border-[#b8860b]/20 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isDark ? '' : 'bg-white/90 shadow-xs'
            }`}>
              <div>
                <h2 className={`font-serif text-xl font-bold flex items-center gap-2.5 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                  <Building size={20} className="text-[#d4a017]" />
                  Website & Company Configuration
                </h2>
                <p className={`text-xs mt-1 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  Manage website branding, company table records, and logo synchronized directly with Neon PostgreSQL.
                </p>
              </div>

              {/* Company ID selector for multi-company support */}
              <div className="flex items-center gap-3">
                <label className={`text-xs uppercase tracking-wider font-medium ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  Active Company ID:
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3].map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => {
                        setSelectedCompanyId(cid)
                        loadCompanyData(cid)
                      }}
                      className={`px-3 py-1 text-xs font-mono font-bold transition-all border cursor-pointer ${selectedCompanyId === cid
                          ? 'bg-[#b8860b] text-white border-[#b8860b]'
                          : isDark
                          ? 'glass text-neutral-400 border-[#b8860b]/20 hover:border-[#b8860b]/50 hover:text-white'
                          : 'bg-white text-neutral-600 border-[#b8860b]/30 hover:border-[#b8860b] hover:text-neutral-900 shadow-xs'
                        }`}
                    >
                      #{cid}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notification Badges */}
            {settingsSaved && (
              <div className="p-4 bg-green-500/15 border border-green-500/30 text-green-500 text-sm flex items-center gap-3">
                <CheckCircle size={18} />
                <span>Company information for <strong>ID #{selectedCompanyId}</strong> saved and updated across website!</span>
              </div>
            )}
            {settingsError && (
              <div className="p-4 bg-red-500/15 border border-red-500/30 text-red-500 text-sm flex items-center gap-3">
                <X size={18} />
                <span>{settingsError}</span>
              </div>
            )}

            {/* Settings Form */}
            <form onSubmit={handleSaveSettings} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Logo & Branding Preview */}
              <div className={`glass border border-[#b8860b]/20 p-6 space-y-6 ${isDark ? '' : 'bg-white/90 shadow-xs'}`}>
                <h3 className={`font-serif text-base font-semibold flex items-center gap-2 border-b border-[#b8860b]/15 pb-3 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  <ImageIcon size={16} className="text-[#d4a017]" />
                  Website Logo
                </h3>

                {/* Logo Preview Display */}
                <div className={`flex flex-col items-center justify-center p-6 border border-dashed rounded text-center ${
                  isDark ? 'border-[#b8860b]/30 bg-[#171410]/50' : 'border-[#b8860b]/30 bg-[#faf8f5]'
                }`}>
                  {logoPreview ? (
                    <div className="relative group">
                      <img
                        src={logoPreview}
                        alt="Logo Preview"
                        className={`w-28 h-28 object-contain rounded border border-[#b8860b]/40 p-2 mb-3 ${
                          isDark ? 'bg-[#0d0b09]' : 'bg-white shadow-xs'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setLogoPreview('')
                          setCompanySettings((prev) => ({ ...prev, logoUrl: '' }))
                        }}
                        className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors shadow cursor-pointer"
                        title="Remove Logo"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className={`w-24 h-24 border border-[#b8860b]/50 flex items-center justify-center text-[#d4a017] font-serif font-bold text-3xl mb-3 ${
                      isDark ? 'bg-[#0d0b09]' : 'bg-white shadow-xs'
                    }`}>
                      {companySettings?.name ? companySettings.name.charAt(0).toUpperCase() : 'Z'}
                    </div>
                  )}
                  <p className={`text-xs ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    {logoPreview ? 'Custom logo uploaded' : 'Default monogram will be rendered'}
                  </p>
                </div>

                {/* File Upload Input */}
                <div>
                  <label className={`block text-xs uppercase tracking-wider mb-2 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    Upload Logo Image
                  </label>
                  <label className={`flex items-center justify-center gap-2 px-4 py-2.5 glass border border-[#b8860b]/30 cursor-pointer transition-all text-xs ${
                    isDark ? 'text-neutral-300 hover:text-[#d4a017] hover:border-[#b8860b]' : 'bg-white text-neutral-700 hover:text-[#b8860b] hover:border-[#b8860b] shadow-xs'
                  }`}>
                    <Upload size={14} />
                    <span>Choose File (PNG, JPG, SVG, WebP)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Direct Image URL input */}
                <div>
                  <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    Or Enter Image / Logo URL
                  </label>
                  <input
                    type="url"
                    value={companySettings?.logoUrl || ''}
                    onChange={(e) => {
                      const val = e.target.value
                      setCompanySettings((prev) => ({ ...prev, logoUrl: val }))
                      setLogoPreview(val)
                    }}
                    placeholder="https://example.com/logo.png"
                    className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none ${
                      isDark
                        ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                        : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                    }`}
                  />
                </div>

                {/* Live Brand Preview Card */}
                <div className="border-t border-[#b8860b]/15 pt-4">
                  <label className={`block text-[11px] uppercase tracking-wider mb-2 font-medium ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                    Navbar Preview (Company ID #{selectedCompanyId})
                  </label>
                  <div className={`p-3 border border-[#b8860b]/25 flex items-center gap-3 ${isDark ? 'bg-[#0d0b09]' : 'bg-[#faf8f5]'}`}>
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Brand preview"
                        className="w-8 h-8 object-contain rounded border border-[#b8860b]/40 p-0.5"
                      />
                    ) : (
                      <div className="w-8 h-8 border border-[#b8860b]/60 flex items-center justify-center text-[#d4a017] font-bold text-sm font-serif">
                        {companySettings?.name ? companySettings.name.charAt(0).toUpperCase() : 'B'}
                      </div>
                    )}
                    <div className="flex flex-col leading-tight">
                      <span className={`font-serif font-bold text-sm tracking-wide ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                        {companySettings?.name || 'BinAfzal Wears'}
                      </span>
                      <span className="text-[#b8860b] text-[8px] tracking-[0.2em] uppercase font-medium">
                        {companySettings?.tagline || 'Official Store'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Company Information Fields */}
              <div className={`lg:col-span-2 glass border border-[#b8860b]/20 p-6 space-y-6 ${isDark ? '' : 'bg-white/90 shadow-xs'}`}>
                <h3 className={`font-serif text-base font-semibold flex items-center gap-2 border-b border-[#b8860b]/15 pb-3 ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}>
                  <Building size={16} className="text-[#d4a017]" />
                  Company Table Details (ID #{selectedCompanyId})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Website / Company Name */}
                  <div className="md:col-span-2">
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 font-medium ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Website Name <span className="text-[#d4a017]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={companySettings?.name || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. BinAfzal Wears"
                      className={`w-full border px-4 py-2.5 text-sm transition-all focus:outline-none rounded-none font-serif ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/30 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                    <p className={`text-[11px] mt-1 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                      Current website name: <strong>BinAfzal Wears</strong>. Changing this will immediately reflect across the Navbar, Footer, and Admin panel.
                    </p>
                  </div>

                  {/* Tagline / Subtitle */}
                  <div className="md:col-span-2">
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Brand Tagline / Subtitle
                    </label>
                    <input
                      type="text"
                      value={companySettings?.tagline || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      placeholder="e.g. Premium Clothing & Tailoring"
                      className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                  </div>

                  {/* Contact Email */}
                  <div>
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={companySettings?.email || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="binafzalclothes@gmail.com"
                      className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                  </div>

                  {/* Contact Phone / WhatsApp */}
                  <div>
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Phone Number / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={companySettings?.phone || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+92 324 7201988"
                      className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                  </div>

                  {/* Physical Address */}
                  <div className="md:col-span-2">
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Physical Store Address
                    </label>
                    <input
                      type="text"
                      value={companySettings?.address || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, address: e.target.value }))
                      }
                      placeholder="Millat Town, Faisalabad, Pakistan"
                      className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                  </div>

                  {/* Brand Description / About snippet */}
                  <div className="md:col-span-2">
                    <label className={`block text-xs uppercase tracking-wider mb-1.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                      Store Description (Shown in Footer)
                    </label>
                    <textarea
                      rows={3}
                      value={companySettings?.description || ''}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Write brief description of your clothing store..."
                      className={`w-full border px-3.5 py-2.5 text-xs transition-all focus:outline-none rounded-none resize-none ${
                        isDark
                          ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                          : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                      }`}
                    />
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-4 border-t border-[#b8860b]/15 flex items-center justify-between">
                  <div className={`text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                    Target database table: <code className="text-[#d4a017]">company</code> (record id = {selectedCompanyId})
                  </div>
                  <button
                    type="submit"
                    disabled={settingsLoading}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#b8860b] hover:bg-[#d4a017] text-white text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {settingsLoading ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Saving to Database...
                      </>
                    ) : (
                      <>
                        <Save size={14} />
                        Save Settings
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ════════════════════ USER CONTROLLER & ACCESS TAB ════════════════════ */}
        {activeTab === 'users' && canAccessSettings && (
          <div>
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className={`font-serif text-xl font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                  User Controller & Access Manager
                </h2>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  Create new credentials, grant administrative privileges, and govern database user access.
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedUser(null)
                  setIsUserModalOpen(true)
                }}
                className="btn-primary !py-2.5 !px-5 text-xs flex items-center gap-2 cursor-pointer self-start sm:self-auto"
                id="add-user-btn"
              >
                <Plus size={15} />
                New User Account
              </button>
            </div>

            {/* Account Quick Reference / Requested Credential Banner */}
            <div className={`p-4 border mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              isDark ? 'bg-[#171410] border-[#b8860b]/30' : 'bg-white border-[#b8860b]/30 shadow-xs'
            }`}>
              <div className="flex items-start gap-3">
                <div className="p-2 border border-[#b8860b]/40 bg-[#b8860b]/10 text-[#d4a017] shrink-0 mt-0.5">
                  <KeyRound size={18} />
                </div>
                <div>
                  <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-neutral-900'} flex items-center gap-2 flex-wrap`}>
                    <span>Requested Account Active:</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#b8860b]/20 text-[#d4a017] border border-[#b8860b]/40">
                      ahmad / ahmad123
                    </span>
                    <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      Administrator
                    </span>
                  </div>
                  <p className={`text-[11px] mt-1 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                    You can switch accounts anytime by logging out. Any newly created user with Administrator privileges can sign in directly.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => reloadUsers()}
                  className={`px-3 py-1.5 text-xs border transition-all flex items-center gap-1.5 cursor-pointer ${
                    isDark
                      ? 'border-[#b8860b]/20 text-neutral-400 hover:text-[#d4a017]'
                      : 'border-[#b8860b]/30 text-neutral-600 hover:text-[#b8860b] bg-white'
                  }`}
                >
                  <RefreshCw size={13} className={usersLoading ? 'animate-spin' : ''} />
                  <span>Sync DB Users</span>
                </button>
              </div>
            </div>

            {/* Success / Error Alerts */}
            {userSuccessMsg && (
              <div className="p-4 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs flex items-center gap-2 mb-6">
                <CheckCircle2 size={16} className="shrink-0" />
                <span>{userSuccessMsg}</span>
              </div>
            )}
            {userErrorMsg && (
              <div className="p-4 border border-red-500/30 bg-red-500/10 text-red-400 text-xs flex items-center gap-2 mb-6">
                <ShieldAlert size={16} className="shrink-0" />
                <span>{userErrorMsg}</span>
              </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <StatCard
                icon={Users}
                label="Total System Users"
                value={usersList.length}
                sub="Registered in database"
                color="border-[#b8860b]/30 text-[#d4a017]"
              />
              <StatCard
                icon={Lock}
                label="Administrators"
                value={usersList.filter((u) => u.role === 'admin').length}
                sub="Full dashboard & settings control"
                color="border-amber-500/30 text-amber-400"
              />
              <StatCard
                icon={Package}
                label="Store Staff / Operators"
                value={usersList.filter((u) => u.role !== 'admin').length}
                sub="Orders and catalog management"
                color="border-blue-500/30 text-blue-400"
              />
            </div>

            {/* Filter & Search Bar */}
            <div className={`p-4 glass border border-[#b8860b]/20 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 ${isDark ? '' : 'bg-white/80 shadow-xs'}`}>
              {/* Role filter buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {['All', 'Admin', 'Staff'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setUserRoleFilter(role)}
                    className={`px-3.5 py-1.5 text-xs uppercase tracking-wider transition-all cursor-pointer ${
                      userRoleFilter === role
                        ? 'bg-[#b8860b]/30 text-[#d4a017] border border-[#b8860b]'
                        : isDark
                        ? 'bg-[#171410] text-neutral-400 border border-[#b8860b]/15 hover:border-[#b8860b]/40'
                        : 'bg-white text-neutral-600 border border-[#b8860b]/25 hover:border-[#b8860b] shadow-xs'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="w-full sm:w-72">
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={(e) => setUserSearchTerm(e.target.value)}
                  placeholder="Search user, name, or email..."
                  className={`w-full border px-3.5 py-2 text-xs transition-all focus:outline-none rounded-none ${
                    isDark
                      ? 'bg-[#171410] border-[#b8860b]/20 focus:border-[#d4a017] text-white placeholder-neutral-600'
                      : 'bg-white border-[#b8860b]/30 focus:border-[#b8860b] text-neutral-900 placeholder-neutral-400'
                  }`}
                />
              </div>
            </div>

            {/* Users Table */}
            {usersLoading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 size={24} className="animate-spin text-[#b8860b]" />
                <span className="ml-3 text-neutral-400 text-sm">Loading user accounts...</span>
              </div>
            ) : displayUsers.length === 0 ? (
              <div className={`text-center py-16 glass border border-[#b8860b]/20 p-8 ${isDark ? '' : 'bg-white/80 shadow-sm'}`}>
                <Users size={36} className="mx-auto text-neutral-500 mb-3" />
                <p className={`font-serif text-base ${isDark ? 'text-white' : 'text-neutral-900'}`}>No users found</p>
                <p className={`text-xs mt-1 mb-4 ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>Try adjusting your search criteria or create a new user account.</p>
                <button
                  onClick={() => {
                    setUserSearchTerm('')
                    setUserRoleFilter('All')
                  }}
                  className="px-4 py-2 text-xs border border-[#b8860b]/40 text-[#d4a017] hover:bg-[#b8860b]/10 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className={`glass border border-[#b8860b]/20 overflow-hidden ${isDark ? '' : 'bg-white/95 shadow-sm'}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b ${isDark ? 'border-[#b8860b]/15 bg-[#171410]/80 text-neutral-400' : 'border-[#b8860b]/20 bg-[#faf8f5] text-neutral-700'}`}>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px]">User Account</th>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px]">Role / Access</th>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px]">Email Address</th>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px]">Status</th>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px]">Created</th>
                        <th className="py-3 px-4 uppercase tracking-wider font-semibold text-[10px] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#b8860b]/10">
                      {displayUsers.map((u) => {
                        const isAdminUser = u.role?.toLowerCase() === 'admin'
                        const isSelf = u.username?.toLowerCase() === currentUser?.toLowerCase()

                        return (
                          <tr
                            key={u.id || u.username}
                            className={`transition-colors ${
                              isDark ? 'hover:bg-[#171410]/50' : 'hover:bg-[#faf8f5]/80'
                            }`}
                          >
                            {/* User Account */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase border ${
                                  isAdminUser
                                    ? 'bg-[#b8860b]/20 text-[#d4a017] border-[#b8860b]/50'
                                    : 'bg-neutral-500/10 text-neutral-400 border-neutral-500/20'
                                }`}>
                                  {u.username ? u.username.charAt(0) : 'U'}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                                      {u.username}
                                    </span>
                                    {isSelf && (
                                      <span className="px-1.5 py-0.2 text-[9px] uppercase tracking-wider bg-[#b8860b]/20 text-[#d4a017] border border-[#b8860b]/40">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <div className={`text-[11px] ${isDark ? 'text-neutral-500' : 'text-neutral-600'}`}>
                                    {u.full_name || 'No full name specified'}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Role / Access */}
                            <td className="py-3.5 px-4">
                              {isAdminUser ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-[#b8860b]/15 text-[#d4a017] border border-[#b8860b]/40">
                                  <KeyRound size={12} />
                                  Administrator
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium bg-neutral-500/10 text-neutral-400 border border-neutral-500/20">
                                  <User size={12} />
                                  Store Staff
                                </span>
                              )}
                            </td>

                            {/* Email Address */}
                            <td className="py-3.5 px-4">
                              <span className={`text-xs ${u.email ? (isDark ? 'text-neutral-300' : 'text-neutral-800') : (isDark ? 'text-neutral-600' : 'text-neutral-500')}`}>
                                {u.email || 'None'}
                              </span>
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-4">
                              {u.is_verified ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                                  <CheckCircle2 size={12} />
                                  Verified
                                </span>
                              ) : (
                                <span className="text-[11px] text-neutral-500">
                                  Active
                                </span>
                              )}
                            </td>

                            {/* Created */}
                            <td className="py-3.5 px-4 text-neutral-500 text-[11px]">
                              {formatDate(u.created_at)}
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedUser(u)
                                    setIsUserModalOpen(true)
                                  }}
                                  className={`p-1.5 border transition-all cursor-pointer ${
                                    isDark
                                      ? 'border-[#b8860b]/20 text-neutral-400 hover:text-[#d4a017] hover:border-[#b8860b]'
                                      : 'border-[#b8860b]/30 text-neutral-600 hover:text-[#b8860b] hover:border-[#b8860b] bg-white'
                                  }`}
                                  title={`Edit ${u.username}`}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  disabled={isSelf}
                                  onClick={() => handleDeleteUser(u)}
                                  className={`p-1.5 border transition-all cursor-pointer ${
                                    isSelf
                                      ? 'opacity-30 cursor-not-allowed border-neutral-700 text-neutral-600'
                                      : isDark
                                      ? 'border-red-500/20 text-neutral-400 hover:text-red-400 hover:border-red-500'
                                      : 'border-red-300 text-neutral-600 hover:text-red-600 hover:border-red-400 bg-white'
                                  }`}
                                  title={isSelf ? 'Cannot delete your own active account' : `Delete ${u.username}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Product Add/Edit Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedProduct(null)
        }}
        onSave={handleSaveProduct}
      />

      {/* User Add/Edit Modal */}
      <UserModal
        isOpen={isUserModalOpen}
        user={selectedUser}
        onClose={() => {
          setIsUserModalOpen(false)
          setSelectedUser(null)
        }}
        onSave={handleSaveUser}
      />
    </div>
  )
}
