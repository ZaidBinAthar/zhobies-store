import { neon } from '@neondatabase/serverless'

const NEON_CONNECTION_STRING =
  import.meta.env.VITE_NEON_DATABASE_URL ||
  import.meta.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_2hZz7JxsHWrS@ep-hidden-frog-azmbsupu-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

// Initialize serverless neon client directly for client-side universal syncing
const sql = neon(NEON_CONNECTION_STRING, { disableWarningInBrowsers: true })

export const DEFAULT_PRODUCTS = [
  {
    id: 4,
    name: 'Executive Navy Suit',
    category: 'Formal',
    price: 'PKR 8,500',
    badge: 'Bestseller',
    colors: ['#1a237e', '#37474f', '#212121'],
    image: '/collection-formal.jpg',
    images: ['/collection-formal.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom'],
    rating: 5,
    reviews: 42,
    description: 'Expertly tailored three-piece formal suit crafted from fine wool blend. Includes customized sizing options and breathable interior lining.',
    inStock: true,
  },
  {
    id: 5,
    name: 'Classic Cream Hoodie Set',
    category: 'Casual',
    price: 'PKR 3,200',
    badge: 'New',
    colors: ['#f5f0e8', '#37474f', '#795548'],
    image: '/collection-casual.jpg',
    images: ['/collection-casual.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom'],
    rating: 5,
    reviews: 28,
    description: 'Ultra-soft fleece hoodie and jogger combo designed for everyday comfort and modern streetwear fashion.',
    inStock: true,
  },
  {
    id: 6,
    name: 'Royal Embroidered Kurta',
    category: 'Traditional',
    price: 'PKR 5,800',
    badge: 'Premium',
    colors: ['#1a237e', '#4a148c', '#006064'],
    image: '/collection-traditional.jpg',
    images: ['/collection-traditional.jpg'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom'],
    rating: 5,
    reviews: 65,
    description: 'Intricately embroidered festive kurta made with pure cotton-silk fabric for formal events and celebrations.',
    inStock: true,
  },
]

// Normalizes a stock value coming from the admin form or the database.
// Returns a non-negative integer, or null when stock tracking is disabled.
export function normalizeStock(value) {
  if (value === '' || value === null || value === undefined) return null
  const num = Number(value)
  if (!Number.isFinite(num) || num < 0) return null
  return Math.floor(num)
}

// Turns a product's stock into a customer-friendly label.
// Returns null when the product has no stock quantity set.
//   qty <= 0  -> 'Sold out'
//   qty === 1 -> 'Last piece'
//   otherwise -> '<n> left'
export function getStockLabel(product) {
  const qty = normalizeStock(product?.stock)
  if (qty === null) return null
  if (qty <= 0) return { label: 'Sold out', tone: 'out' }
  if (qty === 1) return { label: 'Last piece', tone: 'low' }
  return { label: `${qty} left`, tone: qty <= 5 ? 'low' : 'ok' }
}

const STORAGE_KEY = 'binafzal_store_products_cache'
const LEGACY_STORAGE_KEY = 'zohaibies_store_products_cache'
const IDB_NAME = 'binafzal_store_db'
const IDB_STORE = 'products_cache'

let memoryProductsCache = null

function openProductsDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('No IndexedDB'))
    const req = indexedDB.open(IDB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function getCachedProductsAsync() {
  if (Array.isArray(memoryProductsCache) && memoryProductsCache.length > 0) {
    return memoryProductsCache
  }
  try {
    const db = await openProductsDB()
    const cached = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly')
      const req = tx.objectStore(IDB_STORE).get('all')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
    if (Array.isArray(cached) && cached.length > 0) {
      memoryProductsCache = cached
      return cached
    }
  } catch {
    // Fall back to localStorage
  }
  return getLocalProducts()
}

async function saveIndexedDBProducts(products) {
  try {
    const db = await openProductsDB()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).put(products, 'all')
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    // Ignore IndexedDB errors
  }
}

export function getLocalProducts() {
  if (Array.isArray(memoryProductsCache) && memoryProductsCache.length > 0) {
    return memoryProductsCache
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryProductsCache = parsed
        return parsed
      }
    }
  } catch (e) {
    console.warn('Error reading cached products', e)
  }
  return DEFAULT_PRODUCTS
}

export function saveLocalProducts(products) {
  memoryProductsCache = products
  saveIndexedDBProducts(products)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch {
    // QuotaExceededError: strip large base64 data URLs and retry lightweight cache
    try {
      const lightweight = products.map((p) => ({
        ...p,
        image: typeof p.image === 'string' && p.image.startsWith('data:') ? '' : p.image,
        images: Array.isArray(p.images)
          ? p.images.filter((img) => typeof img === 'string' && !img.startsWith('data:'))
          : [],
      }))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight))
    } catch {
      // In-memory cache still holds the full products for this session
    }
  }
  window.dispatchEvent(new Event('products_updated'))
}

// Ensure the products table exists in Neon
let tableChecked = false
async function ensureNeonTable() {
  if (tableChecked) return
  try {
    await sql.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        price VARCHAR(100) NOT NULL,
        badge VARCHAR(50),
        colors TEXT[],
        image TEXT,
        images TEXT[],
        sizes TEXT[],
        rating NUMERIC(2,1) DEFAULT 5.0,
        reviews INT DEFAULT 0,
        description TEXT,
        in_stock BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `)
    await sql.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS images TEXT[]')
    await sql.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS sizes TEXT[]')
    await sql.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS price_on_whatsapp BOOLEAN DEFAULT FALSE')
    await sql.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity INT')
    tableChecked = true
  } catch (err) {
    console.warn('Could not verify Neon table structure:', err)
  }
}

// 1. UNIVERSAL FETCH: Fetches directly from Neon PostgreSQL (deduplicates concurrent calls)
let inflightFetch = null
export async function fetchProducts() {
  if (inflightFetch) return inflightFetch
  inflightFetch = (async () => {
    try {
      await ensureNeonTable()
      const rows = await sql.query(
        `SELECT id, name, category, price, badge, colors, image, images, sizes, rating, reviews, description, in_stock, price_on_whatsapp, stock_quantity, created_at FROM products ORDER BY id ASC`
      )

      if (Array.isArray(rows) && rows.length > 0) {
        const formatted = rows.map((r) => ({
          id: r.id,
          name: r.name,
          category: r.category,
          price: r.price,
          badge: r.badge || '',
          colors: Array.isArray(r.colors) ? r.colors : [],
          image: r.image || '/collection-formal.jpg',
          images: Array.isArray(r.images) && r.images.length > 0
            ? r.images
            : [r.image || '/collection-formal.jpg'],
          sizes: Array.isArray(r.sizes) ? r.sizes : [],
          rating: Number(r.rating) || 5,
          reviews: Number(r.reviews) || 0,
          description: r.description || '',
          inStock: r.in_stock !== false,
          priceOnWhatsapp: r.price_on_whatsapp === true,
          stock: normalizeStock(r.stock_quantity),
          createdAt: r.created_at,
        }))
        saveLocalProducts(formatted)
        return formatted
      }
    } catch (err) {
      console.warn('Neon direct query failed, falling back to local cache:', err)
    } finally {
      inflightFetch = null
    }
    return getLocalProducts()
  })()
  return inflightFetch
}

// 2. UNIVERSAL ADD: Inserts directly into Neon PostgreSQL
export async function addProduct(productData) {
  await ensureNeonTable()
  const name = productData.name
  const category = productData.category
  const price = productData.price
  const badge = productData.badge || ''
  const colors = Array.isArray(productData.colors) ? productData.colors : []
  const image = productData.image || '/collection-formal.jpg'
  const images = Array.isArray(productData.images) && productData.images.length > 0
    ? productData.images
    : [image]
  const sizes = Array.isArray(productData.sizes) ? productData.sizes : []
  const rating = Number(productData.rating) || 5.0
  const reviews = Number(productData.reviews) || 0
  const description = productData.description || ''
  const inStock = productData.inStock !== false
  const priceOnWhatsapp = productData.priceOnWhatsapp === true
  const stock = normalizeStock(productData.stock)
  const storedPrice = priceOnWhatsapp ? '' : price

  try {
    const rows = await sql.query(
      `INSERT INTO products (name, category, price, badge, colors, image, images, sizes, rating, reviews, description, in_stock, price_on_whatsapp, stock_quantity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING id, name, category, price, badge, colors, image, images, sizes, rating, reviews, description, in_stock, price_on_whatsapp, stock_quantity, created_at`,
      [name, category, storedPrice, badge, colors, image, images, sizes, rating, reviews, description, inStock, priceOnWhatsapp, stock]
    )

    if (rows && rows.length > 0) {
      const saved = rows[0]
      const newProduct = {
        id: saved.id,
        name: saved.name,
        category: saved.category,
        price: saved.price,
        badge: saved.badge || '',
        colors: Array.isArray(saved.colors) ? saved.colors : [],
        image: saved.image || '/collection-formal.jpg',
        images: Array.isArray(saved.images) && saved.images.length > 0
          ? saved.images
          : [saved.image || '/collection-formal.jpg'],
        sizes: Array.isArray(saved.sizes) ? saved.sizes : [],
        rating: Number(saved.rating) || 5,
        reviews: Number(saved.reviews) || 0,
        description: saved.description || '',
        inStock: saved.in_stock !== false,
        priceOnWhatsapp: saved.price_on_whatsapp === true,
        stock: normalizeStock(saved.stock_quantity),
        createdAt: saved.created_at,
      }
      const localList = getLocalProducts().filter((p) => p.id !== newProduct.id)
      saveLocalProducts([newProduct, ...localList])
      return newProduct
    }
  } catch (err) {
    console.error('Failed to insert product into Neon:', err)
  }

  // Fallback local addition if network offline
  const fallback = {
    ...productData,
    id: Date.now(),
    createdAt: new Date().toISOString(),
  }
  saveLocalProducts([fallback, ...getLocalProducts()])
  return fallback
}

// 3. UNIVERSAL UPDATE: Updates directly in Neon PostgreSQL
export async function updateProduct(id, updatedFields) {
  await ensureNeonTable()
  try {
    const currentList = getLocalProducts()
    const current = currentList.find((p) => p.id === id) || {}
    const merged = { ...current, ...updatedFields }

    const colors = Array.isArray(merged.colors) ? merged.colors : []
    const image = merged.image || '/collection-formal.jpg'
    const images = Array.isArray(merged.images) && merged.images.length > 0
      ? merged.images
      : [image]
    const sizes = Array.isArray(merged.sizes) ? merged.sizes : []
    const rating = Number(merged.rating) || 5.0
    const reviews = Number(merged.reviews) || 0
    const inStock = merged.inStock !== false
    const priceOnWhatsapp = merged.priceOnWhatsapp === true
    const stock = normalizeStock(merged.stock)
    const storedPrice = priceOnWhatsapp ? '' : (merged.price || '')

    await sql.query(
      `UPDATE products
       SET name = $1, category = $2, price = $3, badge = $4, colors = $5, image = $6, images = $7, sizes = $8, rating = $9, reviews = $10, description = $11, in_stock = $12, price_on_whatsapp = $13, stock_quantity = $14
       WHERE id = $15`,
      [
        merged.name,
        merged.category,
        storedPrice,
        merged.badge || '',
        colors,
        image,
        images,
        sizes,
        rating,
        reviews,
        merged.description || '',
        inStock,
        priceOnWhatsapp,
        stock,
        id,
      ]
    )

    merged.price = storedPrice
    merged.priceOnWhatsapp = priceOnWhatsapp
    merged.stock = stock

    const updated = currentList.map((p) => (p.id === id ? merged : p))
    saveLocalProducts(updated)
    return updated
  } catch (err) {
    console.error('Failed to update product in Neon:', err)
    const localList = getLocalProducts()
    const updated = localList.map((p) =>
      p.id === id ? { ...p, ...updatedFields } : p
    )
    saveLocalProducts(updated)
    return updated
  }
}

// 4. UNIVERSAL DELETE: Deletes directly from Neon PostgreSQL
export async function deleteProduct(id) {
  await ensureNeonTable()
  try {
    await sql.query(`DELETE FROM products WHERE id = $1`, [id])
  } catch (err) {
    console.error('Failed to delete product from Neon:', err)
  }

  const localList = getLocalProducts()
  const updated = localList.filter((p) => p.id !== id)
  saveLocalProducts(updated)
  return updated
}
