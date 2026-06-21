import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import Modal from '../components/ui/Modal.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const MODULES = [
  { key: 'sales',          icon: 'payments',     label: 'Sales',          sub: 'Transactions & Quotes' },
  { key: 'purchase',       icon: 'shopping_cart', label: 'Purchase',       sub: 'Procurement & Vendors' },
  { key: 'manufacturing',  icon: 'factory',       label: 'Manufacturing',  sub: 'Work Orders & Shop Floor' },
  { key: 'product',        icon: 'chair',         label: 'Product',        sub: 'Catalog & Inventory' },
  { key: 'bom',            icon: 'account_tree',  label: 'BoM',            sub: 'Bill of Materials' },
  { key: 'users',          icon: 'people',        label: 'Users',          sub: 'User Management' },
  { key: 'audit',          icon: 'history',       label: 'Audit Logs',     sub: 'System Activity' },
]

const PERM_COLS = ['View', 'Create', 'Edit', 'Delete', 'Approve']

function UserModal({ title, initial, onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'user',
    permissions: {},
    ...initial
  })

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit(form)
  }

  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }))
  }

  const togglePerm = (module, perm) => {
    setForm(f => ({
      ...f,
      permissions: {
        ...f.permissions,
        [module]: {
          ...f.permissions[module],
          [perm]: !f.permissions[module]?.[perm]
        }
      }
    }))
  }

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <div>
          <h2 className="modal-title gradient-heading">{title}</h2>
          <p className="modal-subtitle">Complete all required fields to save the user</p>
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
                <label className="form-field-label">Full Name *</label>
                <input className="form-input" placeholder="e.g. Raj Kumar" value={form.name} onChange={set('name')} type="text" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Email *</label>
                <input className="form-input" placeholder="e.g. raj@company.com" value={form.email} onChange={set('email')} type="email" required />
              </div>
              <div className="form-field-wrap">
                <label className="form-field-label">Role *</label>
                <select className="form-input" value={form.role} onChange={set('role')} required>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="modal-form-col">
              <div className="form-field-wrap">
                <label className="form-field-label">Permissions</label>
                <div className="p-3 rounded-xl" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)', maxHeight: '300px', overflowY: 'auto' }}>
                  {MODULES.map(m => (
                    <div key={m.key} className="mb-3 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--brand)' }}>{m.icon}</span>
                        <span style={{ fontWeight: '600', fontSize: '14px' }}>{m.label}</span>
                      </div>
                      <div className="flex gap-3 flex-wrap">
                        {PERM_COLS.map(perm => (
                          <label key={perm} className="flex items-center gap-1" style={{ fontSize: '13px' }}>
                            <input
                              type="checkbox"
                              checked={form.permissions[m.key]?.[perm] || false}
                              onChange={() => togglePerm(m.key, perm)}
                              style={{ cursor: 'pointer' }}
                            />
                            {perm}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-outline px-6 py-3 rounded-xl" style={{ fontSize: '16px' }}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-neon px-8 py-3 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
            {saving ? 'Saving...' : 'Save User'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Users() {
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const { isDark } = useTheme()
  const { users, addUser, deleteUser } = useERP()

  async function handleCreate(data) {
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))
    addUser(data)
    setShowModal(false)
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return
    deleteUser(id)
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <AnimatePresence>
        {showModal && (
          <UserModal
            title="New User"
            onClose={() => setShowModal(false)}
            onSubmit={handleCreate}
            saving={saving}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">User Management</h1>
          <p className="page-subtitle">Manage users and their permissions</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '16px', fontWeight: '700' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>add</span>
          New User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {[
          { label: 'Total Users', value: users.length, icon: 'people', color: 'var(--brand)' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, icon: 'admin_panel_settings', color: '#22c55e' },
          { label: 'Regular Users', value: users.filter(u => u.role === 'user').length, icon: 'person', color: '#2563EB' },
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
                {['Name', 'Email', 'Role', 'Modules', 'Actions'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>people</span>
                    No users found
                  </td>
                </tr>
              ) : users.map((user, idx) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: isDark ? 'rgba(0,229,255,0.12)' : 'rgba(37,99,235,0.1)', color: 'var(--brand)' }}>
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <span style={{ fontWeight: '600', fontSize: '15px' }}>{user.name}</span>
                    </div>
                  </td>
                  <td><span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{user.email}</span></td>
                  <td>
                    <span className="status-badge" style={{
                      background: user.role === 'admin' ? 'rgba(34,197,94,0.12)' : 'rgba(37,99,235,0.12)',
                      color: user.role === 'admin' ? '#22c55e' : '#2563EB',
                      border: user.role === 'admin' ? 'rgba(34,197,94,0.3)' : 'rgba(37,99,235,0.3)'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {Object.keys(user.permissions || {}).filter(k => user.permissions[k]?.View).length} modules
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-lg hover:bg-surface-container transition-colors" title="Delete" style={{ color: '#ef4444' }}>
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
            Showing <strong style={{ color: 'var(--text-primary)' }}>{users.length}</strong> users
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
