import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import Modal from '../components/ui/Modal.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const formatMoney = (amount) => '₹' + Number(amount).toLocaleString('en-IN')

function StatusBadge({ status }) {
  const map = {
    'Active': { bg: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', dot: '#22c55e' },
    'Archived': { bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400', dot: '#94a3b8' },
  }
  const s = map[status] || map['Active']
  return (
    <span className={`status-badge ${s.bg} flex items-center gap-1.5`}>
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: s.dot }} />
      {status}
    </span>
  )
}

function ProductFormModal({ title, initial, onClose, onSubmit, saving, boms }) {
  const [form, setForm] = useState({
    name: '',
    sku: '',
    salesPrice: '',
    costPrice: '',
    onHandQty: '',
    reservedQty: '',
    status: 'Active',
    procureOnDemand: false,
    procurementMethod: 'Purchase',
    preferredVendor: '',
    bomId: '',
    ...initial
  })

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      ...form,
      salesPrice: parseFloat(form.salesPrice),
      costPrice: parseFloat(form.costPrice),
      onHandQty: parseInt(form.onHandQty),
      reservedQty: parseInt(form.reservedQty),
      procureOnDemand: form.procureOnDemand === 'true',
      bomId: form.procurementMethod === 'Manufacturing' ? (form.bomId || null) : null
    })
  }

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  }

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title gradient-heading">{title}</h2>
          <p className="modal-subtitle">Complete all required fields to save the product</p>
        </div>
        <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-surface-container transition-colors" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <div className="modal-body">
          <div className="modal-form-columns">
            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">Product Name *</label>
                <input className="form-input" placeholder="e.g. Office Chair" value={form.name} onChange={set('name')} type="text" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">SKU *</label>
                <input className="form-input" placeholder="e.g. FUR-001" value={form.sku} onChange={set('sku')} type="text" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Sales Price (₹) *</label>
                <input className="form-input" placeholder="0.00" value={form.salesPrice} onChange={set('salesPrice')} type="number" step="0.01" min="0" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Cost Price (₹) *</label>
                <input className="form-input" placeholder="0.00" value={form.costPrice} onChange={set('costPrice')} type="number" step="0.01" min="0" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Status</label>
                <select className="form-input" value={form.status} onChange={set('status')}>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">On Hand Quantity *</label>
                <input className="form-input" placeholder="0" value={form.onHandQty} onChange={set('onHandQty')} type="number" min="0" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Reserved Quantity</label>
                <input className="form-input" placeholder="0" value={form.reservedQty} onChange={set('reservedQty')} type="number" min="0" />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Procure On Demand</label>
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={form.procureOnDemand} onChange={set('procureOnDemand')} className="w-4 h-4 rounded" style={{ accentColor: 'var(--brand)' }} />
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Enable automatic procurement</span>
                </div>
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Procurement Method</label>
                <select className="form-input" value={form.procurementMethod} onChange={set('procurementMethod')}>
                  <option value="Purchase">Purchase</option>
                  <option value="Manufacturing">Manufacturing</option>
                </select>
              </div>
              {form.procurementMethod === 'Purchase' && (
                <div className="form-field-wrap">
                  <label className="form-field-label">Preferred Vendor</label>
                  <input className="form-input" placeholder="e.g. Furniture Suppliers Inc" value={form.preferredVendor} onChange={set('preferredVendor')} type="text" />
                </div>
              )}
              {form.procurementMethod === 'Manufacturing' && (
                <div className="form-field-wrap">
                  <label className="form-field-label">Bill of Materials</label>
                  <select className="form-input" value={form.bomId} onChange={set('bomId')}>
                    <option value="">Select BoM...</option>
                    {boms.map(b => <option key={b.id} value={b.id}>{b.bomNumber} - {b.product}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-outline px-6 py-3 rounded-xl" style={{ fontSize: '16px' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-neon px-8 py-3 rounded-xl flex items-center gap-2" style={{ fontSize: '16px', fontWeight: '700' }}>
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Products() {
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const { products, addProduct, updateProduct, deleteProduct, boms } = useERP()
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = products.filter(p => {
    const matchSearch = !search ||
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
    
    if (filter === 'all') return matchSearch
    if (filter === 'active') return matchSearch && p.status === 'Active'
    if (filter === 'archived') return matchSearch && p.status === 'Archived'
    if (filter === 'low_stock') return matchSearch && (p.onHandQty - p.reservedQty) < 5
    if (filter === 'purchase') return matchSearch && p.procurementMethod === 'Purchase'
    if (filter === 'manufacturing') return matchSearch && p.procurementMethod === 'Manufacturing'
    return matchSearch
  })

  const lowStockCount = products.filter(p => (p.onHandQty - p.reservedQty) < 5).length
  const inventoryValue = products.reduce((s, p) => s + (p.onHandQty * p.costPrice), 0)

  const statCards = [
    { label: 'Total Products', value: products.length, sub: 'Live catalog count', icon: 'inventory_2', color: 'var(--brand)' },
    { label: 'Inventory Value', value: formatMoney(inventoryValue), sub: 'Calculated at cost price', icon: 'account_balance', color: '#8B5CF6' },
    { label: 'Low Stock Items', value: lowStockCount, sub: 'Needs attention', icon: 'warning', color: '#f97316' },
    { label: 'Active Products', value: products.filter(p => p.status === 'Active').length, sub: 'Available for sale', icon: 'check_circle', color: '#22c55e' },
  ]

  async function handleCreate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    addProduct(data)
    setShowModal(false)
    setSaving(false)
  }

  async function handleUpdate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    updateProduct(editProduct.id, data)
    setEditProduct(null)
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return
    deleteProduct(id)
  }

  function toFormInitial(p) {
    return {
      name: p.name,
      sku: p.sku,
      salesPrice: String(p.salesPrice),
      costPrice: String(p.costPrice),
      onHandQty: String(p.onHandQty),
      reservedQty: String(p.reservedQty),
      status: p.status,
      procureOnDemand: p.procureOnDemand,
      procurementMethod: p.procurementMethod,
      preferredVendor: p.preferredVendor || '',
      bomId: p.bomId || ''
    }
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <AnimatePresence>
        {showModal && (
          <ProductFormModal
            title="New Product"
            onClose={() => setShowModal(false)}
            onSubmit={handleCreate}
            saving={saving}
            boms={boms}
          />
        )}
        {editProduct && (
          <ProductFormModal
            title="Edit Product"
            initial={toFormInitial(editProduct)}
            onClose={() => setEditProduct(null)}
            onSubmit={handleUpdate}
            saving={saving}
            boms={boms}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Products</h1>
          <p className="page-subtitle">Manage inventory items, pricing, and procurement logic</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={() => setShowModal(true)} className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
            New Product
          </button>
        </div>
      </div>

      {/* Stats KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="glass-card kpi-card-neon p-5 rounded-2xl flex flex-col gap-3 cursor-pointer"
            onClick={() => s.label === 'Low Stock Items' ? setFilter('low_stock') : null}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>{s.label}</span>
              <span className="material-symbols-outlined" style={{ fontSize: '22px', color: s.color }}>{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{s.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="search-input-wrap flex-1" style={{ maxWidth: '420px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--text-muted)' }}>search</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search Products..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '16px', color: 'var(--text-primary)' }}
          />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="form-input" style={{ width: 'auto', minWidth: '200px' }}>
          <option value="all">All Products</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
          <option value="low_stock">Low Stock</option>
          <option value="purchase">Purchase Method</option>
          <option value="manufacturing">Manufacturing Method</option>
        </select>
      </div>

      {/* Table */}
      <div className="bento-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="kudoo-table">
            <thead>
              <tr>
                {['Product Name', 'SKU', 'Sales Price', 'Cost Price', 'On Hand Qty', 'Free To Use', 'Procurement', 'Status', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>inventory_2</span>
                    No products found
                  </td>
                </tr>
              ) : filtered.map((p, idx) => {
                const freeQty = p.onHandQty - p.reservedQty
                return (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                  >
                    <td>
                      <span style={{ fontWeight: '600', fontSize: '16px', color: 'var(--text-primary)', cursor: 'pointer' }} onClick={() => navigate(`/products/${p.id}`)}>
                        {p.name}
                      </span>
                    </td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '14px', color: 'var(--text-secondary)' }}>{p.sku}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600', fontSize: '15px' }}>{formatMoney(p.salesPrice)}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '15px', color: 'var(--text-secondary)' }}>{formatMoney(p.costPrice)}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', fontSize: '16px' }}>{p.onHandQty}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600', fontSize: '15px', color: freeQty < 5 ? '#ef4444' : 'var(--text-primary)' }}>{freeQty}</span></td>
                    <td><span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{p.procurementMethod}</span></td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => setEditProduct(p)} className="p-2 rounded-lg hover:bg-surface-container transition-colors" style={{ color: 'var(--purple)' }} title="Edit">
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit</span>
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-surface-container transition-colors" title="Delete" style={{ color: '#ef4444' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {products.length} products
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
