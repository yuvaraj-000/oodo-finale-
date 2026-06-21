import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import Modal from '../components/ui/Modal.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const formatMoney = (amount) => '₹' + Number(amount).toLocaleString('en-IN')

const STATUS_CONFIG = {
  'In Production': { bg: 'rgba(37,99,235,0.12)', color: '#2563EB', border: 'rgba(37,99,235,0.3)' },
  Draft:           { bg: 'rgba(94,114,130,0.12)', color: '#94a3b8', border: 'rgba(94,114,130,0.3)' },
  Deprecated:      { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  Active:          { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
}

function StatusChip({ status }) {
  const c = STATUS_CONFIG[status] || STATUS_CONFIG.Draft
  return <span className="status-badge" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>{status}</span>
}

function BOMModal({ title, initial, onClose, onSubmit, saving, products }) {
  const [form, setForm] = useState({
    bomNumber: '',
    productId: '',
    components: [{ productId: '', quantity: 1 }],
    operations: [{ name: '', duration: 30 }],
    ...initial
  })

  function addComponent() {
    setForm(f => ({ ...f, components: [...f.components, { productId: '', quantity: 1 }] }))
  }

  function removeComponent(index) {
    setForm(f => ({ ...f, components: f.components.filter((_, i) => i !== index) }))
  }

  function addOperation() {
    setForm(f => ({ ...f, operations: [...f.operations, { name: '', duration: 30 }] }))
  }

  function removeOperation(index) {
    setForm(f => ({ ...f, operations: f.operations.filter((_, i) => i !== index) }))
  }

  function updateComponent(index, field, value) {
    const newComponents = [...form.components]
    newComponents[index][field] = field === 'quantity' ? Number(value) : value
    setForm(f => ({ ...f, components: newComponents }))
  }

  function updateOperation(index, field, value) {
    const newOperations = [...form.operations]
    newOperations[index][field] = field === 'duration' ? Number(value) : value
    setForm(f => ({ ...f, operations: newOperations }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit(form)
  }

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }))
  }

  const totalOpsTime = form.operations.reduce((sum, op) => sum + op.duration, 0)
  const estimatedCost = form.components.reduce((sum, comp) => {
    const product = products.find(p => p.id === comp.productId)
    return sum + (product ? product.costPrice * comp.quantity : 0)
  }, 0)

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title gradient-heading">{title}</h2>
          <p className="modal-subtitle">Define product recipe and manufacturing operations</p>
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
                <label className="form-field-label">BoM Number *</label>
                <input className="form-input" placeholder="e.g. BOM-001" value={form.bomNumber} onChange={set('bomNumber')} type="text" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Finished Product *</label>
                <select className="form-input" value={form.productId} onChange={set('productId')} required>
                  <option value="">Select Product...</option>
                  {products.filter(p => p.procurementMethod === 'Manufacturing').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Components</label>
                {form.components.map((comp, idx) => (
                  <div key={idx} className="p-3 rounded-xl mb-2" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                    <div className="flex justify-between items-center mb-2">
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)' }}>Component {idx + 1}</span>
                      {form.components.length > 1 && (
                        <button type="button" onClick={() => removeComponent(idx)} style={{ color: '#ef4444', fontSize: '12px' }}>Remove</button>
                      )}
                    </div>
                    <select
                      className="form-input mb-2"
                      value={comp.productId}
                      onChange={(e) => updateComponent(idx, 'productId', e.target.value)}
                      required
                    >
                      <option value="">Select Component...</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input
                      className="form-input"
                      type="number"
                      placeholder="Quantity"
                      value={comp.quantity}
                      onChange={(e) => updateComponent(idx, 'quantity', e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                ))}
                <button type="button" onClick={addComponent} className="btn-outline w-full py-2 rounded-xl" style={{ fontSize: '14px' }}>
                  + Add Component
                </button>
              </div>
            </div>

            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">Operations</label>
                {form.operations.map((op, idx) => (
                  <div key={idx} className="p-3 rounded-xl mb-2" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                    <div className="flex justify-between items-center mb-2">
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)' }}>Operation {idx + 1}</span>
                      {form.operations.length > 1 && (
                        <button type="button" onClick={() => removeOperation(idx)} style={{ color: '#ef4444', fontSize: '12px' }}>Remove</button>
                      )}
                    </div>
                    <input
                      className="form-input mb-2"
                      placeholder="Operation name (e.g. Assembly)"
                      value={op.name}
                      onChange={(e) => updateOperation(idx, 'name', e.target.value)}
                      required
                    />
                    <input
                      className="form-input"
                      type="number"
                      placeholder="Duration (minutes)"
                      value={op.duration}
                      onChange={(e) => updateOperation(idx, 'duration', e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                ))}
                <button type="button" onClick={addOperation} className="btn-outline w-full py-2 rounded-xl" style={{ fontSize: '14px' }}>
                  + Add Operation
                </button>
              </div>
            </div>
          </div>

          <div className="modal-form-full">
            <div className="p-4 rounded-xl" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between mb-2">
                <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Total Operations Time</span>
                <span style={{ fontSize: '15px', fontWeight: '600' }}>{totalOpsTime} min</span>
              </div>
              <div className="flex justify-between">
                <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Estimated Cost</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--brand)' }}>{formatMoney(estimatedCost)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-outline px-6 py-3 rounded-xl" style={{ fontSize: '16px' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-neon px-8 py-3 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            {saving ? 'Saving...' : 'Save BoM'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function BOM() {
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const { boms, addBOM, deleteBOM, products } = useERP()

  async function handleCreate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    addBOM(data)
    setShowModal(false)
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this BoM?')) return
    deleteBOM(id)
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <AnimatePresence>
        {showModal && (
          <BOMModal
            title="New Bill of Materials"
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
          <h1 className="page-title gradient-heading">Bill of Materials</h1>
          <p className="page-subtitle">Configure product recipes, components and manufacturing routes</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
          New BoM
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {[
          { label: 'Total BoMs', value: boms.length, icon: 'account_tree', color: 'var(--brand)' },
          { label: 'In Production', value: boms.filter(b => b.status === 'In Production').length, icon: 'factory', color: '#22c55e' },
          { label: 'Draft', value: boms.filter(b => b.status === 'Draft').length, icon: 'draft', color: 'var(--purple)' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="glass-card kpi-card-neon p-6 rounded-2xl flex items-center gap-5"
          >
            <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${s.color}18`, border: `1px solid ${s.color}30` }}>
              <span className="material-symbols-outlined" style={{ fontSize: '28px', color: s.color }}>{s.icon}</span>
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>{s.label}</p>
              <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Table */}
      <div className="bento-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="kudoo-table">
            <thead>
              <tr>
                {['BoM Number', 'Finished Product', 'Components', 'Ops Time', 'Est. Cost', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {boms.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>account_tree</span>
                    No BoMs found
                  </td>
                </tr>
              ) : boms.map((bom, idx) => (
                <motion.tr
                  key={bom.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                >
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', color: 'var(--brand)', fontSize: '14px', cursor: 'pointer' }} onClick={() => navigate(`/bom/${bom.id}`)}>{bom.bomNumber}</span></td>
                  <td>
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '15px' }}>{bom.product}</p>
                    </div>
                  </td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600', textAlign: 'center', display: 'block' }}>{bom.components.length}</span></td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '14px' }}>{bom.operations.reduce((sum, op) => sum + op.duration, 0)} min</span></td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '700', color: 'var(--brand)', fontSize: '15px' }}>{formatMoney(bom.estimatedCost)}</span></td>
                  <td><StatusChip status={bom.status} /></td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/bom/${bom.id}`)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" style={{ color: 'var(--brand)' }} title="Edit">
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit</span>
                      </button>
                      <button onClick={() => handleDelete(bom.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" title="Delete" style={{ color: '#ef4444' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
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
            Showing <strong style={{ color: 'var(--text-primary)' }}>{boms.length}</strong> BoMs
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
