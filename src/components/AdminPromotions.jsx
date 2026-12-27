import { useEffect, useState } from 'react'
import {
  Tag,
  Plus,
  Edit3,
  Trash2,
  Loader2,
  Calendar,
  Percent,
  Check,
  X,
  Flame,
  Sparkles,
  Power,
} from 'lucide-react'
import {
  fetchAdminPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  formatPKR,
} from '../utils/promotionsStore'

const EMPTY_FORM = {
  id: null,
  title: '',
  description: '',
  promoType: 'festival',
  discountType: 'percentage',
  discountValue: '',
  couponCode: '',
  targetScope: 'all',
  targetCategory: 'Formal',
  targetProductIds: [],
  minOrderAmount: '',
  maxDiscountAmount: '',
  usageLimit: '',
  startsAt: '',
  endsAt: '',
  isActive: true,
  bannerText: '',
  badgeText: '',
}

function toLocalInputValue(isoStr) {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const STATUS_STYLES = {
  active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  scheduled: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  expired: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/30',
  paused: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  exhausted: 'bg-red-500/15 text-red-400 border-red-500/30',
}

export default function AdminPromotions({ isDark, products = [] }) {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const categories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)))

  const loadPromotions = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchAdminPromotions()
      setPromotions(data)
    } catch (err) {
      setError(err.message || 'Failed to load promotions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPromotions()
  }, [])

  const openCreateForm = () => {
    const now = new Date()
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    setForm({
      ...EMPTY_FORM,
      startsAt: toLocalInputValue(now.toISOString()),
      endsAt: toLocalInputValue(nextWeek.toISOString()),
    })
    setShowForm(true)
    setError('')
  }

  const openEditForm = (promo) => {
    setForm({
      id: promo.id,
      title: promo.title || '',
      description: promo.description || '',
      promoType: promo.promoType || 'festival',
      discountType: promo.discountType || 'percentage',
      discountValue: String(promo.discountValue ?? ''),
      couponCode: promo.couponCode || '',
      targetScope: promo.targetScope || 'all',
      targetCategory: promo.targetCategory || categories[0] || 'Formal',
      targetProductIds: Array.isArray(promo.targetProductIds) ? promo.targetProductIds : [],
      minOrderAmount: promo.minOrderAmount ? String(promo.minOrderAmount) : '',
      maxDiscountAmount: promo.maxDiscountAmount ? String(promo.maxDiscountAmount) : '',
      usageLimit: promo.usageLimit ? String(promo.usageLimit) : '',
      startsAt: toLocalInputValue(promo.startsAt),
      endsAt: toLocalInputValue(promo.endsAt),
      isActive: promo.isActive !== false,
      bannerText: promo.bannerText || '',
      badgeText: promo.badgeText || '',
    })
    setShowForm(true)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : new Date().toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
      }
      if (form.id) {
        await updatePromotion(payload)
      } else {
        await createPromotion(payload)
      }
      setShowForm(false)
      await loadPromotions()
    } catch (err) {
      setError(err.message || 'Failed to save promotion')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (promo) => {
    try {
      await updatePromotion({ id: promo.id, isActive: !promo.isActive })
      await loadPromotions()
    } catch (err) {
      setError(err.message || 'Failed to update status')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this promotion? This cannot be undone.')) return
    try {
      await deletePromotion(id)
      await loadPromotions()
    } catch (err) {
      setError(err.message || 'Failed to delete promotion')
    }
  }

  const toggleProductSelection = (productId) => {
    setForm((prev) => {
      const exists = prev.targetProductIds.includes(productId)
      return {
        ...prev,
        targetProductIds: exists
          ? prev.targetProductIds.filter((id) => id !== productId)
          : [...prev.targetProductIds, productId],
      }
    })
  }

  const inputClass = `w-full px-3.5 py-2.5 text-xs border focus:outline-none ${
    isDark
      ? 'bg-[#171410] border-[#b8860b]/25 text-white placeholder-neutral-500 focus:border-[#d4a017]'
      : 'bg-[#faf8f5] border-[#b8860b]/30 text-neutral-900 placeholder-neutral-400 focus:border-[#b8860b]'
  }`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`font-serif text-2xl font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            Promotions & Discounts
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Manage festival sales, flash sales, category/product offers, and coupon codes.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#b8860b] to-[#d4a017] text-[#0d0b09] text-xs uppercase tracking-wider font-bold cursor-pointer hover:brightness-110 transition-all"
        >
          <Plus size={15} />
          New Promotion
        </button>
      </div>

      {error && (
        <div className="p-3.5 border border-red-500/40 bg-red-500/10 text-red-400 text-xs">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className={`p-5 sm:p-6 border space-y-5 ${
            isDark ? 'border-[#b8860b]/30 bg-[#120f0c]' : 'border-[#b8860b]/30 bg-white shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#b8860b]/20 pb-3">
            <h3 className={`font-serif text-lg font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              {form.id ? 'Edit Promotion' : 'Create Promotion'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-neutral-400 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Eid Festival Sale"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Promotion Type
              </label>
              <select
                value={form.promoType}
                onChange={(e) => setForm({ ...form, promoType: e.target.value })}
                className={inputClass}
              >
                <option value="festival">Festival Sale</option>
                <option value="flash">Flash Sale</option>
                <option value="category_offer">Category Offer</option>
                <option value="product_offer">Product Offer</option>
                <option value="coupon">Coupon Code Only</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Discount Type
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className={inputClass}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (PKR)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Discount Value *
              </label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                placeholder={form.discountType === 'percentage' ? 'e.g. 20' : 'e.g. 1000'}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Coupon Code {form.promoType === 'coupon' ? '*' : '(Optional)'}
              </label>
              <input
                type="text"
                required={form.promoType === 'coupon'}
                value={form.couponCode}
                onChange={(e) => setForm({ ...form, couponCode: e.target.value.toUpperCase() })}
                placeholder="e.g. EID20"
                className={`${inputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Applies To
              </label>
              <select
                value={form.targetScope}
                onChange={(e) => setForm({ ...form, targetScope: e.target.value })}
                className={inputClass}
              >
                <option value="all">All Products (Storewide)</option>
                <option value="category">Specific Category</option>
                <option value="product">Specific Products</option>
              </select>
            </div>

            {form.targetScope === 'category' && (
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                  Target Category
                </label>
                <select
                  value={form.targetCategory}
                  onChange={(e) => setForm({ ...form, targetCategory: e.target.value })}
                  className={inputClass}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Expiry Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.endsAt}
                onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Usage Limit (Optional)
              </label>
              <input
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="Unlimited if empty"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Min Order PKR (Optional)
              </label>
              <input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                placeholder="0"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
                Badge Text (Optional)
              </label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                placeholder="e.g. 20% OFF or FLASH SALE"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-1.5">
              Banner Announcement Text (Optional)
            </label>
            <input
              type="text"
              value={form.bannerText}
              onChange={(e) => setForm({ ...form, bannerText: e.target.value })}
              placeholder="e.g. Eid Mubarak! Enjoy 20% OFF on all Formal & Traditional wear."
              className={inputClass}
            />
          </div>

          {form.targetScope === 'product' && (
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#b8860b] font-semibold mb-2">
                Select Target Products ({form.targetProductIds.length} selected)
              </label>
              <div className="max-h-40 overflow-y-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-2 p-3 border border-[#b8860b]/20">
                {products.map((p) => {
                  const selected = form.targetProductIds.includes(Number(p.id))
                  return (
                    <label
                      key={p.id}
                      className={`flex items-center gap-2 text-xs p-1.5 cursor-pointer rounded ${
                        selected ? 'bg-[#b8860b]/15 text-[#d4a017]' : 'text-neutral-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleProductSelection(Number(p.id))}
                        className="accent-[#b8860b]"
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-[#b8860b] w-4 h-4"
              />
              <span className={isDark ? 'text-neutral-300' : 'text-neutral-700'}>
                Active immediately (within scheduled dates)
              </span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-xs border border-[#b8860b]/30 text-neutral-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 bg-[#b8860b] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#d4a017] disabled:opacity-60 cursor-pointer"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                {form.id ? 'Update Promotion' : 'Save Promotion'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center text-neutral-500 gap-2 text-xs">
          <Loader2 size={16} className="animate-spin text-[#b8860b]" />
          Loading promotions...
        </div>
      ) : promotions.length === 0 ? (
        <div className={`p-10 text-center border ${isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white'}`}>
          <Tag size={28} className="mx-auto text-[#b8860b]/60 mb-3" />
          <p className={`font-serif text-lg font-semibold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            No promotions created yet
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Create a Festival Sale, Flash Sale, or Coupon Code to display it on the storefront.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {promotions.map((promo) => {
            const Icon = promo.promoType === 'flash' ? Flame : promo.promoType === 'festival' ? Sparkles : Percent
            return (
              <div
                key={promo.id}
                className={`p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isDark ? 'border-[#b8860b]/20 bg-[#120f0c]' : 'border-[#b8860b]/20 bg-white shadow-sm'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Icon size={15} className="text-[#d4a017] shrink-0" />
                    <h4 className={`font-serif font-bold text-base ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                      {promo.title}
                    </h4>
                    <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border rounded-full ${STATUS_STYLES[promo.status] || STATUS_STYLES.active}`}>
                      {promo.status}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#b8860b]/15 text-[#d4a017] border border-[#b8860b]/30 rounded-full">
                      {promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `${formatPKR(promo.discountValue)} OFF`}
                    </span>
                    {promo.couponCode && (
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold border border-dashed border-[#d4a017]/50 text-[#d4a017]">
                        {promo.couponCode}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-neutral-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(promo.startsAt).toLocaleDateString()} – {new Date(promo.endsAt).toLocaleDateString()}
                    </span>
                    <span>
                      Scope: <strong className="text-neutral-400">{promo.targetScope}{promo.targetScope === 'category' ? ` (${promo.targetCategory})` : ''}</strong>
                    </span>
                    <span>
                      Used: <strong className="text-neutral-400">{promo.usageCount}{promo.usageLimit ? ` / ${promo.usageLimit}` : ' (unlimited)'}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(promo)}
                    title={promo.isActive ? 'Pause promotion' : 'Activate promotion'}
                    className={`p-2 border transition-colors cursor-pointer ${
                      promo.isActive
                        ? 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                        : 'border-amber-500/30 text-amber-400 hover:bg-amber-500/10'
                    }`}
                  >
                    <Power size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(promo)}
                    title="Edit promotion"
                    className="p-2 border border-[#b8860b]/30 text-[#d4a017] hover:bg-[#b8860b]/10 cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(promo.id)}
                    title="Delete promotion"
                    className="p-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
