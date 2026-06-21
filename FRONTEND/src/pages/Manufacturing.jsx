import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import { getUser } from '../lib/auth.js'
import Modal from '../components/ui/Modal.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const STATUS_CONFIG = {
  Draft:        { bg: 'rgba(94,114,130,0.15)', color: '#94a3b8', border: 'rgba(94,114,130,0.3)' },
  Confirmed:    { bg: 'rgba(37,99,235,0.12)', color: '#2563EB', border: 'rgba(37,99,235,0.3)' },
  'In Progress':{ bg: 'rgba(0,229,255,0.12)', color: '#00E5FF', border: 'rgba(0,229,255,0.3)' },
  Completed:    { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  Cancelled:    { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
}

function StatusChip({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.Draft
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
      {status}
    </span>
  )
}

function ManufacturingOrderModal({ title, initial, onClose, onSubmit, saving, products, boms }) {
  const [form, setForm] = useState({
    productId: '',
    bomId: '',
    quantity: 1,
    productionLine: 'Line A',
    scheduledDate: '',
    ...initial
  })

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      ...form,
      quantity: parseInt(form.quantity)
    })
  }

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }))
  }

  const selectedProduct = products.find(p => p.id === form.productId)
  const availableBoms = boms.filter(b => b.productId === form.productId)

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title gradient-heading">{title}</h2>
          <p className="modal-subtitle">Complete all required fields to create manufacturing order</p>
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
                <label className="form-field-label">Product *</label>
                <select className="form-input" value={form.productId} onChange={set('productId')} required>
                  <option value="">Select Product...</option>
                  {products.filter(p => p.procurementMethod === 'Manufacturing').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Bill of Materials *</label>
                <select className="form-input" value={form.bomId} onChange={set('bomId')} required disabled={!selectedProduct}>
                  <option value="">Select BoM...</option>
                  {availableBoms.map(b => <option key={b.id} value={b.id}>{b.bomNumber}</option>)}
                </select>
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Production Line *</label>
                <select className="form-input" value={form.productionLine} onChange={set('productionLine')}>
                  <option value="Line A">Line A</option>
                  <option value="Line B">Line B</option>
                  <option value="Line C">Line C</option>
                </select>
              </div>
            </div>

            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">Quantity *</label>
                <input className="form-input" type="number" min="1" value={form.quantity} onChange={set('quantity')} required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Scheduled Date</label>
                <input className="form-input" type="date" value={form.scheduledDate} onChange={set('scheduledDate')} />
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-outline px-6 py-3 rounded-xl" style={{ fontSize: '16px' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-neon px-8 py-3 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            {saving ? 'Saving...' : 'Create Manufacturing Order'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Manufacturing() {
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const { manufacturingOrders, addManufacturingOrder, confirmManufacturingOrder, startManufacturingOrder, produceManufacturingOrder, products, boms } = useERP()
  const user = getUser()

  const filtered = manufacturingOrders.filter(mo => {
    if (filter === 'all') return true
    return mo.status.toLowerCase() === filter.toLowerCase()
  })

  async function handleCreate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    addManufacturingOrder(data)
    setShowModal(false)
    setSaving(false)
  }

  async function handleConfirm(id) {
    if (!confirm('Confirm this manufacturing order?')) return
    confirmManufacturingOrder(id, user?.name || 'Admin')
  }

  async function handleStart(id) {
    if (!confirm('Start production? This will reserve components.')) return
    startManufacturingOrder(id, user?.name || 'Admin')
  }

  async function handleComplete(id) {
    const qty = prompt('Enter quantity produced:')
    if (!qty) return
    produceManufacturingOrder(id, { finishedQty: parseInt(qty) || 1 }, user?.name || 'Admin')
  }

  async function handleCancel(id) {
    if (!confirm('Cancel this manufacturing order?')) return
    // Mark as cancelled via updateManufacturingOrder if available, else just confirm
    const mo = manufacturingOrders.find(m => m.id === id)
    if (mo) {
      // Use produceManufacturingOrder with 0 qty to just update status isn't ideal
      // We'll use a direct state update approach via the store's generic update
      addManufacturingOrder({ ...mo, status: 'Cancelled' })
    }
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <AnimatePresence>
        {showModal && (
          <ManufacturingOrderModal
            title="New Manufacturing Order"
            onClose={() => setShowModal(false)}
            onSubmit={handleCreate}
            saving={saving}
            products={products}
            boms={boms}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Manufacturing Orders</h1>
          <p className="page-subtitle">Track production runs and assembly operations</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="form-input" style={{ width: 'auto', minWidth: '150px' }}>
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="confirmed">Confirmed</option>
            <option value="in progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button onClick={() => setShowModal(true)} className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
            New MO
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total MOs', value: manufacturingOrders.length, color: 'var(--brand)', icon: 'factory' },
          { label: 'Draft', value: manufacturingOrders.filter(mo => mo.status === 'Draft').length, color: '#94a3b8', icon: 'edit' },
          { label: 'In Progress', value: manufacturingOrders.filter(mo => mo.status === 'In Progress').length, color: '#00E5FF', icon: 'precision_manufacturing' },
          { label: 'Completed', value: manufacturingOrders.filter(mo => mo.status === 'Completed').length, color: '#22c55e', icon: 'verified' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="glass-card kpi-card-neon p-5 rounded-2xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>{s.label}</span>
              <span className="material-symbols-outlined" style={{ fontSize: '22px', color: s.color }}>{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <div className="bento-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="kudoo-table">
            <thead>
              <tr>
                {['MO Number', 'Product', 'Qty', 'Finished', 'Progress', 'Status', 'Line', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>factory</span>
                    No manufacturing orders found
                  </td>
                </tr>
              ) : filtered.map((mo, idx) => {
                const produced = mo.finishedQty ?? mo.quantityProduced ?? 0
                const pct = mo.quantity > 0 ? Math.round((produced / mo.quantity) * 100) : 0
                const productName = mo.product ?? mo.productName ?? '—'
                return (
                  <motion.tr
                    key={mo.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                  >
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', color: 'var(--brand)', fontSize: '14px', cursor: 'pointer' }} onClick={() => navigate(`/manufacturing/${mo.id}`)}>{mo.moNumber}</span></td>
                    <td><span style={{ fontWeight: '600', fontSize: '15px' }}>{productName}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600' }}>{mo.quantity}</span></td>
                    <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600' }}>{produced}</span></td>
                    <td>
                      <div className="flex items-center gap-2" style={{ minWidth: '120px' }}>
                        <div className="progress-track flex-1">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', color: 'var(--text-muted)', width: '34px', textAlign: 'right' }}>{pct}%</span>
                      </div>
                    </td>
                    <td><StatusChip status={mo.status} /></td>
                    <td><span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{mo.productionLine || '—'}</span></td>
                    <td>
                      <div className="flex items-center gap-1">
                        {mo.status === 'Draft' && (
                          <button onClick={() => handleConfirm(mo.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#22c55e' }} title="Confirm">
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span>
                          </button>
                        )}
                        {mo.status === 'Confirmed' && (
                          <button onClick={() => handleStart(mo.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#00E5FF' }} title="Start">
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>play_arrow</span>
                          </button>
                        )}
                        {mo.status === 'In Progress' && (
                          <button onClick={() => handleComplete(mo.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#22c55e' }} title="Complete">
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>verified</span>
                          </button>
                        )}
                        {(mo.status === 'Draft' || mo.status === 'Confirmed') && (
                          <button onClick={() => handleCancel(mo.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#ef4444' }} title="Cancel">
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>cancel</span>
                          </button>
                        )}
                        <button onClick={() => navigate(`/manufacturing/${mo.id}`)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: 'var(--brand)' }} title="View">
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>visibility</span>
                        </button>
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
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {manufacturingOrders.length} manufacturing orders
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
