const USER_KEY = 'furnicore_user'
const TOKEN_KEY = 'furnicore_token'

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated() {
  try {
    return !!localStorage.getItem(TOKEN_KEY)
  } catch {
    return false
  }
}

const MODULE_MAP = {
  '/dashboard': 'dashboard',
  '/products': 'products',
  '/sales': 'sales',
  '/purchase': 'purchase',
  '/manufacturing': 'manufacturing',
  '/bom': 'boms',
  '/users': 'users',
  '/logs': 'audit',
}

export function canViewPath(path) {
  const user = getUser()
  if (!user) return false
  if (user.role === 'ADMIN' || user.permissions?.['*']) return true
  const module = MODULE_MAP[path]
  if (!module) return true
  return !!user.permissions?.[module]?.view
}

export function canViewModule(module) {
  const user = getUser()
  if (!user) return false
  if (user.role === 'ADMIN' || user.permissions?.['*']) return true
  return !!user.permissions?.[module]?.view
}
