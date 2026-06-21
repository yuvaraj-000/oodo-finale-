import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import { getUser } from '../lib/auth.js'
import Modal from '../components/ui/Modal.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const formatMoney = (amount) => '₹' + Number(amount).toLocaleString('en-IN')

const STATUS_CONFIG = {
  Received:   { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  Confirmed:  { bg: 'rgba(37,99,235,0.12)', color: '#2563EB', border: 'rgba(37,99,235,0.3)' },
  Draft:      { bg: 'rgba(94,114,130,0.12)', color: '#94a3b8', border: 'rgba(94,114,130,0.3)' },
  'Partially Received': { bg: 'rgba(249,115,22,0.12)', color: '#f97316', border: 'rgba(249,115,22,0.3)' },
  Cancelled:  { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
}

function StatusChip({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.Draft
  return <span className="status-badge flex items-center gap-1.5" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
    <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: c.color }} />
    {status}
  </span>
}

function PurchaseOrderModal({ title, initial, onClose, onSubmit, saving, products }) {
  const [form, setForm] = useState({
    vendor: '',
    vendorAddress: '',
    orderLines: [{ productId: '', orderedQty: 1, unitPrice: 0, subtotal: 0 }],
    ...initial
  })

  function addOrderLine() {
    setForm(f => ({
      ...f,
      orderLines: [...f.orderLines, { productId: '', orderedQty: 1, unitPrice: 0, subtotal: 0 }]
    }))
  }

  function removeOrderLine(index) {
    setForm(f => ({
      ...f,
      orderLines: f.orderLines.filter((_, i) => i !== index)
    }))
  }

  function updateOrderLine(index, field, value) {
    const newLines = [...form.orderLines]
    newLines[index][field] = field === 'productId' ? value : Number(value)
    newLines[index].subtotal = newLines[index].orderedQty * newLines[index].unitPrice
    setForm(f => ({ ...f, orderLines: newLines }))
  }

  const untaxedAmount = form.orderLines.reduce((sum, line) => sum + line.subtotal, 0)
  const tax = untaxedAmount * 0.18
  const total = untaxedAmount + tax

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      ...form,
      untaxedAmount,
      tax,
      total
    })
  }

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }))
  }

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title gradient-heading">{title}</h2>
          <p className="modal-subtitle">Complete all required fields to save the purchase order</p>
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
                <label className="form-field-label">Vendor Name *</label>
                <input className="form-input" placeholder="e.g. OakWood Timber Ltd." value={form.vendor} onChange={set('vendor')} type="text" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Vendor Address</label>
                <input className="form-input" placeholder="e.g. 123 Industrial Estate, Pune" value={form.vendorAddress} onChange={set('vendorAddress')} type="text" />
              </div>
            </div>

            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">Order Lines</label>
                {form.orderLines.map((line, idx) => (
                  <div key={idx} className="p-3 rounded-xl mb-2" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                    <div className="flex justify-between items-center mb-2">
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)' }}>Line {idx + 1}</span>
                      {form.orderLines.length > 1 && (
                        <button type="button" onClick={() => removeOrderLine(idx)} style={{ color: '#ef4444', fontSize: '12px' }}>Remove</button>
                      )}
                    </div>
                    <select
                      className="form-input mb-2"
                      value={line.productId}
                      onChange={(e) => updateOrderLine(idx, 'productId', e.target.value)}
                      required
                    >
                      <option value="">Select Product...</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.costPrice})</option>)}
                    </select>
                    <div className="flex gap-2 mb-2">
                      <input
                        className="form-input"
                        type="number"
                        placeholder="Qty"
                        value={line.orderedQty}
                        onChange={(e) => updateOrderLine(idx, 'orderedQty', e.target.value)}
                        min="1"
                        required
                        style={{ flex: 1 }}
                      />
                      <input
                        className="form-input"
                        type="number"
                        placeholder="Price"
                        value={line.unitPrice}
                        onChange={(e) => updateOrderLine(idx, 'unitPrice', e.target.value)}
                        min="0"
                        step="0.01"
                        required
                        style={{ flex: 1 }}
                      />
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Subtotal: {formatMoney(line.subtotal)}</div>
                  </div>
                ))}
                <button type="button" onClick={addOrderLine} className="btn-outline w-full py-2 rounded-xl" style={{ fontSize: '14px' }}>
                  + Add Product
                </button>
              </div>
            </div>
          </div>

          <div className="modal-form-full">
            <div className="p-4 rounded-xl" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Untaxed Amount</span>
                <span style={{ fontSize: '15px', fontWeight: '600' }}>{formatMoney(untaxedAmount)}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Tax (18%)</span>
                <span style={{ fontSize: '15px', fontWeight: '600' }}>{formatMoney(tax)}</span>
              </div>
              <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '16px', fontWeight: '700' }}>Total</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--brand)' }}>{formatMoney(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-outline px-6 py-3 rounded-xl" style={{ fontSize: '16px' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-neon px-8 py-3 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            {saving ? 'Saving...' : 'Save Purchase Order'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Purchase() {
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const { purchaseOrders, addPurchaseOrder, confirmPurchaseOrder, receivePurchaseOrder, cancelPurchaseOrder, products } = useERP()
  const user = getUser()

  const filtered = purchaseOrders.filter(po => {
    if (filter === 'all') return true
    return po.status.toLowerCase() === filter.toLowerCase()
  })

  async function handleCreate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    addPurchaseOrder(data)
    setShowModal(false)
    setSaving(false)
  }

  async function handleConfirm(id) {
    if (!confirm('Confirm this purchase order?')) return
    confirmPurchaseOrder(id, user?.name || 'Admin')
  }

  async function handleReceive(id) {
    const receivedQty = prompt('Enter quantity to receive:')
    if (!receivedQty) return
    
    const order = purchaseOrders.find(po => po.id === id)
    if (!order) return
    
    const receiptData = {}
    order.orderLines.forEach(line => {
      receiptData[line.productId] = parseInt(receivedQty)
    })
    
    receivePurchaseOrder(id, receiptData, user?.name || 'Admin')
  }

  async function handleCancel(id) {
    if (!confirm('Cancel this purchase order?')) return
    cancelPurchaseOrder(id, user?.name || 'Admin')
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <AnimatePresence>
        {showModal && (
          <PurchaseOrderModal
            title="New Purchase Order"
            onClose={() => setShowModal(false)}
            onSubmit={handleCreate}
            saving={saving}
            products={products}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Purchase Orders</h1>
          <p className="page-subtitle">Procurement management and vendor tracking</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="form-input" style={{ width: 'auto', minWidth: '150px' }}>
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="confirmed">Confirmed</option>
            <option value="partially received">Partially Received</option>
            <option value="received">Received</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button onClick={() => setShowModal(true)} className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
            New PO
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total POs', value: purchaseOrders.length, color: 'var(--brand)', icon: 'shopping_cart' },
          { label: 'Draft', value: purchaseOrders.filter(po => po.status === 'Draft').length, color: '#94a3b8', icon: 'edit' },
          { label: 'Confirmed', value: purchaseOrders.filter(po => po.status === 'Confirmed').length, color: '#2563EB', icon: 'check_circle' },
          { label: 'Received', value: purchaseOrders.filter(po => po.status === 'Received').length, color: '#22c55e', icon: 'local_shipping' },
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
                {['PO Number', 'Vendor', 'Product', 'Qty (Ord/Rec)', 'Status', 'Total', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>shopping_cart</span>
                    No purchase orders found
                  </td>
                </tr>
              ) : filtered.map((po, idx) => (
                <motion.tr
                  key={po.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                >
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', color: 'var(--brand)', fontSize: '14px', cursor: 'pointer' }} onClick={() => navigate(`/purchase/${po.id}`)}>{po.poNumber}</span></td>
                  <td><span style={{ fontWeight: '600', fontSize: '15px' }}>{po.vendor}</span></td>
                  <td>
                    {po.orderLines.map((line, i) => (
                      <div key={i} style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                        {line.productName} (x{line.orderedQty})
                      </div>
                    ))}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5" style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600', fontSize: '15px' }}>
                      <span>{po.orderLines.reduce((sum, l) => sum + l.orderedQty, 0)}</span>
                      <span style={{ color: 'var(--text-muted)' }}>/</span>
                      <span style={{ color: '#22c55e' }}>{po.orderLines.reduce((sum, l) => sum + l.receivedQty, 0)}</span>
                    </div>
                  </td>
                  <td><StatusChip status={po.status} /></td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', fontSize: '15px' }}>{formatMoney(po.total)}</span></td>
                  <td>
                    <div className="flex items-center gap-1">
                      {po.status === 'Draft' && (
                        <button onClick={() => handleConfirm(po.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#22c55e' }} title="Confirm">
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span>
                        </button>
                      )}
                      {po.status === 'Confirmed' && (
                        <button onClick={() => handleReceive(po.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#2563EB' }} title="Receive">
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>inventory</span>
                        </button>
                      )}
                      {(po.status === 'Draft' || po.status === 'Confirmed') && (
                        <button onClick={() => handleCancel(po.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: '#ef4444' }} title="Cancel">
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>cancel</span>
                        </button>
                      )}
                      <button onClick={() => navigate(`/purchase/${po.id}`)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: 'var(--brand)' }} title="View">
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>visibility</span>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {purchaseOrders.length} purchase orders
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
