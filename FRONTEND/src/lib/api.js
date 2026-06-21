const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

function getToken() {
  try {
    return localStorage.getItem('furnicore_token') || ''
  } catch {
    return ''
  }
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (data) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/products${qs ? `?${qs}` : ''}`)
  },
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Sales
  getSalesOrders: () => request('/sales'),
  getSalesOrder: (id) => request(`/sales/${id}`),
  createSalesOrder: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
  updateSalesOrder: (id, data) => request(`/sales/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSalesOrder: (id) => request(`/sales/${id}`, { method: 'DELETE' }),
  confirmSalesOrder: (id) => request(`/sales/${id}/confirm`, { method: 'PATCH' }),
  deliverSalesOrder: (id) => request(`/sales/${id}/deliver`, { method: 'PATCH' }),
  cancelSalesOrder: (id) => request(`/sales/${id}/cancel`, { method: 'PATCH' }),

  // Purchase
  getPurchaseOrders: () => request('/purchase'),
  getPurchaseOrder: (id) => request(`/purchase/${id}`),
  createPurchaseOrder: (data) => request('/purchase', { method: 'POST', body: JSON.stringify(data) }),
  updatePurchaseOrder: (id, data) => request(`/purchase/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePurchaseOrder: (id) => request(`/purchase/${id}`, { method: 'DELETE' }),
  confirmPurchaseOrder: (id) => request(`/purchase/${id}/confirm`, { method: 'PATCH' }),
  receivePurchaseOrder: (id) => request(`/purchase/${id}/receive`, { method: 'PATCH' }),
  cancelPurchaseOrder: (id) => request(`/purchase/${id}/cancel`, { method: 'PATCH' }),

  // Manufacturing
  getManufacturingOrders: () => request('/manufacturing'),
  getManufacturingOrder: (id) => request(`/manufacturing/${id}`),
  createManufacturingOrder: (data) => request('/manufacturing', { method: 'POST', body: JSON.stringify(data) }),
  updateManufacturingOrder: (id, data) => request(`/manufacturing/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteManufacturingOrder: (id) => request(`/manufacturing/${id}`, { method: 'DELETE' }),
  confirmManufacturingOrder: (id) => request(`/manufacturing/${id}/confirm`, { method: 'PATCH' }),
  startManufacturingOrder: (id) => request(`/manufacturing/${id}/start`, { method: 'PATCH' }),
  produceManufacturingOrder: (id, data) => request(`/manufacturing/${id}/produce`, { method: 'PATCH', body: JSON.stringify(data) }),
  cancelManufacturingOrder: (id) => request(`/manufacturing/${id}/cancel`, { method: 'PATCH' }),

  // BoM
  getBOMs: () => request('/boms'),
  getBOM: (id) => request(`/boms/${id}`),
  createBOM: (data) => request('/boms', { method: 'POST', body: JSON.stringify(data) }),
  updateBOM: (id, data) => request(`/boms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBOM: (id) => request(`/boms/${id}`, { method: 'DELETE' }),
  activateBOM: (id) => request(`/boms/${id}/activate`, { method: 'PATCH' }),
  archiveBOM: (id) => request(`/boms/${id}/archive`, { method: 'PATCH' }),

  // Users
  getUsers: () => request('/users'),
  getUser: (id) => request(`/users/${id}`),
  createUser: (data) => request('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  toggleUserStatus: (id) => request(`/users/${id}/status`, { method: 'PATCH' }),
  updateUserPermissions: (id, data) => request(`/users/${id}/permissions`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Audit Logs
  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/audit${qs ? `?${qs}` : ''}`)
  },

  // Dashboard
  getDashboard: () => request('/dashboard'),
}

export function saveToken(token) {
  localStorage.setItem('furnicore_token', token)
}

export function clearToken() {
  localStorage.removeItem('furnicore_token')
}
