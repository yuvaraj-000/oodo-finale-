export function formatMoney(value) {
  const n = Number(value) || 0
  return `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatStatus(status) {
  if (!status) return ''
  return status
    .split('_')
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(' ')
}

export function getInitials(name) {
  if (!name) return '??'
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

export function procurementLabel(method) {
  if (method === 'MANUFACTURING') return 'In-House Manufacturing'
  if (method === 'PURCHASE') return 'Vendor Managed'
  return method || '—'
}

export function productStatusLabel(status) {
  const map = { ACTIVE: 'Active', LOW_STOCK: 'Low Stock', ARCHIVED: 'Archived' }
  return map[status] || formatStatus(status)
}

export function orderSummary(items = []) {
  if (!items.length) return '—'
  if (items.length === 1) {
    const i = items[0]
    return `${i.product_name} (x${i.ordered_qty})`
  }
  return `${items[0].product_name} (+${items.length - 1} more)`
}

export function totalOrderedQty(items = []) {
  return items.reduce((s, i) => s + (i.ordered_qty || 0), 0)
}

export function totalDeliveredQty(items = []) {
  return items.reduce((s, i) => s + (i.delivered_qty || 0), 0)
}
