import { neon } from '@neondatabase/serverless'
import { API_CONFIG } from '../config/api'

const NEON_CONNECTION_STRING =
  import.meta.env.VITE_NEON_DATABASE_URL ||
  import.meta.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_2hZz7JxsHWrS@ep-hidden-frog-azmbsupu-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

const sql = neon(NEON_CONNECTION_STRING)

const STORAGE_KEY = 'binafzal_admin_managed_users_v2'

/**
 * SHA-256 string hasher for client-side fallback
 */
async function sha256Hex(text) {
  const msgUint8 = new TextEncoder().encode(text)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const INITIAL_ADMIN_USERS = [
  {
    id: 101,
    username: 'ahmad',
    password: 'ahmad123',
    email: 'ahmad@binafzalwears.com',
    role: 'admin',
    fullName: 'Ahmad Khan',
    isVerified: true,
    createdAt: '2026-11-26T12:00:00Z',
  },
  {
    id: 102,
    username: 'admin',
    password: 'imadmin',
    email: 'admin@binafzalwears.com',
    role: 'admin',
    fullName: 'Store Administrator',
    isVerified: true,
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 103,
    username: 'owner',
    password: 'owner321?',
    email: 'owner@binafzalwears.com',
    role: 'owner',
    fullName: 'Store Owner',
    isVerified: true,
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 104,
    username: 'zaid',
    password: 'zaidipro',
    email: 'zaid.athar.2009@gmail.com',
    role: 'admin',
    fullName: 'Zaid Bin Athar',
    isVerified: true,
    createdAt: '2026-10-15T09:00:00Z',
  },
]

export function getLocalAdminUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch (err) {
    console.warn('Error reading admin users cache:', err)
  }
  return INITIAL_ADMIN_USERS
}

export function saveLocalAdminUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    window.dispatchEvent(new CustomEvent('admin_users_updated', { detail: users }))
  } catch (err) {
    console.error('Error saving admin users cache:', err)
  }
}

/**
 * Fetch all users from backend API or Neon PostgreSQL
 */
export async function fetchAdminUsers() {
  let dbUsers = []

  // 1. Try backend serverless endpoint
  try {
    const res = await fetch(API_CONFIG.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list-users' }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && Array.isArray(data.users)) {
      dbUsers = data.users.map((u) => ({
        id: u.id,
        username: u.username,
        email: u.email,
        role: u.role,
        fullName: u.full_name || u.username,
        isVerified: u.is_verified ?? true,
        createdAt: u.created_at,
      }))
    }
  } catch (apiErr) {
    console.warn('API list-users failed, attempting direct Neon query:', apiErr)
  }

  // 2. Direct Neon fallback if API didn't return
  if (dbUsers.length === 0) {
    try {
      const rows = await sql.query(`
        SELECT id, username, email, role, full_name, is_verified, created_at 
        FROM users 
        ORDER BY created_at DESC
      `)
      if (Array.isArray(rows) && rows.length > 0) {
        dbUsers = rows.map((u) => ({
          id: u.id,
          username: u.username,
          email: u.email,
          role: u.role,
          fullName: u.full_name || u.username,
          isVerified: u.is_verified ?? true,
          createdAt: u.created_at,
        }))
      }
    } catch (sqlErr) {
      console.warn('Direct Neon user fetch warning:', sqlErr)
    }
  }

  // Merge DB users with preset local users (like ahmad, admin, owner)
  const cached = getLocalAdminUsers()
  const combinedMap = new Map()

  // First add defaults & cached
  cached.forEach((u) => combinedMap.set(u.username.toLowerCase(), u))

  // Override / merge with DB users
  dbUsers.forEach((u) => {
    const key = u.username.toLowerCase()
    const existing = combinedMap.get(key)
    combinedMap.set(key, { ...existing, ...u })
  })

  const merged = Array.from(combinedMap.values())
  saveLocalAdminUsers(merged)
  return merged
}

/**
 * Create a new user (e.g. ahmad / ahmad123)
 */
export async function createAdminUser({ username, password, email, role = 'admin', fullName = '' }) {
  if (!username || !password) {
    throw new Error('Username and password are required.')
  }

  const cleanUser = username.trim().toLowerCase()
  const cleanPass = password.trim()
  const cleanFullName = fullName.trim() || cleanUser
  const cleanEmail = email ? email.trim().toLowerCase() : `${cleanUser}@binafzalwears.com`

  let createdUser = null

  // 1. Try serverless backend API
  try {
    const res = await fetch(API_CONFIG.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create-user',
        username: cleanUser,
        password: cleanPass,
        email: cleanEmail,
        role,
        fullName: cleanFullName,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create user')
    }
    createdUser = {
      id: data.user.id,
      username: data.user.username,
      password: cleanPass,
      email: data.user.email,
      role: data.user.role,
      fullName: data.user.full_name,
      isVerified: true,
      createdAt: data.user.created_at || new Date().toISOString(),
    }
  } catch (apiErr) {
    console.warn('API create-user fallback to direct Neon / local:', apiErr)

    // Direct Neon query fallback
    try {
      const passwordHash = await sha256Hex(cleanPass)
      const rows = await sql.query(
        `INSERT INTO users (username, email, password_hash, role, full_name, is_verified, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, TRUE, NOW(), NOW())
         ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role
         RETURNING id, username, email, role, full_name, is_verified, created_at`,
        [cleanUser, cleanEmail, passwordHash, role, cleanFullName]
      )
      if (rows && rows.length > 0) {
        createdUser = {
          id: rows[0].id,
          username: rows[0].username,
          password: cleanPass,
          email: rows[0].email,
          role: rows[0].role,
          fullName: rows[0].full_name,
          isVerified: true,
          createdAt: rows[0].created_at,
        }
      }
    } catch (sqlErr) {
      console.warn('Direct SQL create error:', sqlErr)
    }
  }

  // If both failed, create locally
  if (!createdUser) {
    createdUser = {
      id: Date.now(),
      username: cleanUser,
      password: cleanPass,
      email: cleanEmail,
      role,
      fullName: cleanFullName,
      isVerified: true,
      createdAt: new Date().toISOString(),
    }
  }

  // Update local cache
  const users = getLocalAdminUsers()
  const filtered = users.filter((u) => u.username.toLowerCase() !== cleanUser)
  const updated = [createdUser, ...filtered]
  saveLocalAdminUsers(updated)

  return createdUser
}

/**
 * Update user details or password
 */
export async function updateAdminUser(id, { fullName, role, password, email }) {
  let updatedRecord = null

  // Try API
  try {
    const res = await fetch(API_CONFIG.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update-user',
        id,
        fullName,
        role,
        password: password || undefined,
        email,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.user) {
      updatedRecord = {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        role: data.user.role,
        fullName: data.user.full_name,
        isVerified: true,
        createdAt: data.user.created_at,
      }
    }
  } catch (err) {
    console.warn('API update-user failed:', err)
  }

  // Update local cache
  const users = getLocalAdminUsers()
  const updated = users.map((u) => {
    if (String(u.id) === String(id)) {
      return {
        ...u,
        ...(fullName ? { fullName } : {}),
        ...(role ? { role } : {}),
        ...(password ? { password } : {}),
        ...(email ? { email } : {}),
      }
    }
    return u
  })
  saveLocalAdminUsers(updated)
  return updatedRecord || updated.find((u) => String(u.id) === String(id))
}

/**
 * Delete a user
 */
export async function deleteAdminUser(id, username) {
  // Try API
  try {
    await fetch(API_CONFIG.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete-user', id }),
    })
  } catch (err) {
    console.warn('API delete-user error:', err)
  }

  // Direct Neon query fallback
  try {
    await sql.query(`DELETE FROM users WHERE id = $1 OR LOWER(username) = $2`, [
      id,
      String(username || '').toLowerCase(),
    ])
  } catch (sqlErr) {
    console.warn('SQL delete fallback error:', sqlErr)
  }

  // Update local cache
  const users = getLocalAdminUsers()
  const updated = users.filter(
    (u) => String(u.id) !== String(id) && u.username.toLowerCase() !== String(username).toLowerCase()
  )
  saveLocalAdminUsers(updated)
  return true
}

/**
 * Universal Login Verifier for Admin Gate
 * Checks username & password against:
 * 1. Database & API
 * 2. Locally managed users (e.g. ahmad / ahmad123)
 * 3. Default preset accounts
 */
export async function verifyAdminLogin(inputUser, inputPass) {
  if (!inputUser || !inputPass) {
    return { success: false, error: 'Please enter both username and password.' }
  }

  const cleanUser = inputUser.trim().toLowerCase()
  const cleanPass = inputPass.trim()

  // 1. Check against local managed users list (instant check)
  const localUsers = getLocalAdminUsers()
  const matchedLocal = localUsers.find(
    (u) => u.username.toLowerCase() === cleanUser || u.email?.toLowerCase() === cleanUser
  )

  if (matchedLocal && matchedLocal.password === cleanPass) {
    return {
      success: true,
      user: {
        id: matchedLocal.id,
        username: matchedLocal.username,
        role: matchedLocal.role || 'admin',
        fullName: matchedLocal.fullName || matchedLocal.username,
      },
    }
  }

  // 2. Check defaults
  const preset = INITIAL_ADMIN_USERS.find(
    (u) => u.username.toLowerCase() === cleanUser && u.password === cleanPass
  )
  if (preset) {
    return {
      success: true,
      user: {
        id: preset.id,
        username: preset.username,
        role: preset.role,
        fullName: preset.fullName,
      },
    }
  }

  // 3. Try API login / DB verification
  try {
    const res = await fetch(API_CONFIG.auth, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'login',
        username: cleanUser,
        password: cleanPass,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.user) {
      return {
        success: true,
        user: {
          id: data.user.id,
          username: data.user.username,
          role: data.user.role || 'admin',
          fullName: data.user.fullName || data.user.username,
        },
      }
    }
  } catch (apiErr) {
    console.warn('API verification warning:', apiErr)
  }

  // 4. Try Direct Neon check
  try {
    const passwordHash = await sha256Hex(cleanPass)
    const rows = await sql.query(
      `SELECT id, username, role, full_name, password_hash
       FROM users
       WHERE LOWER(username) = $1 OR LOWER(email) = $1
       LIMIT 1`,
      [cleanUser]
    )

    if (rows && rows.length > 0) {
      const found = rows[0]
      if (found.password_hash === passwordHash) {
        return {
          success: true,
          user: {
            id: found.id,
            username: found.username,
            role: found.role || 'admin',
            fullName: found.full_name || found.username,
          },
        }
      }
    }
  } catch (sqlErr) {
    console.warn('Direct Neon check error:', sqlErr)
  }

  return { success: false, error: 'Invalid username or password.' }
}
