import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const SECTIONS = [
  { key: 'general',    icon: 'settings',       label: 'General' },
  { key: 'security',   icon: 'security',       label: 'Security' },
  { key: 'notify',     icon: 'notifications',  label: 'Notifications' },
  { key: 'integrations', icon: 'integration_instructions', label: 'Integrations' },
  { key: 'appearance', icon: 'palette',        label: 'Appearance' },
]

export default function Settings() {
  const [active, setActive] = useState('general')
  const [company, setCompany] = useState('Enterprise ERP')
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)')
  const [currency, setCurrency] = useState('INR (₹)')
  const [emailNotify, setEmailNotify] = useState(true)
  const [stockAlerts, setStockAlerts] = useState(true)
  const [orderAlerts, setOrderAlerts] = useState(false)
  const [saved, setSaved] = useState(false)
  const { isDark } = useTheme()

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Settings</h1>
          <p className="page-subtitle">Configure your ERP environment and preferences</p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-label-md shadow-sm transition-all ${
            saved
              ? 'bg-green-600 text-white'
              : 'btn-neon'
          }`}
          style={{ fontSize: '16px', fontWeight: '700' }}
        >
          <span className="material-symbols-outlined text-[18px]">{saved ? 'check' : 'save'}</span>
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar nav */}
        <div className="lg:col-span-3">
          <div className="bento-card rounded-2xl overflow-hidden">
            {SECTIONS.map((s) => (
              <button
                key={s.key}
                onClick={() => setActive(s.key)}
                className={`w-full flex items-center gap-3 px-5 py-4 text-left transition-colors border-b last:border-0 font-label-md text-label-md ${
                  active === s.key
                    ? 'bg-surface-container text-brand border-l-4 border-l-brand'
                    : 'text-secondary hover:bg-surface-container'
                }`}
                style={{
                  background: active === s.key ? 'var(--surface-container)' : 'transparent',
                  color: active === s.key ? 'var(--brand)' : 'var(--text-secondary)'
                }}
              >
                <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content pane */}
        <div className="lg:col-span-9 space-y-6">

          {/* General */}
          {active === 'general' && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bento-card p-6 rounded-2xl"
              >
                <h3 className="section-title mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>business</span>
                  Company Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-field-wrap">
                    <label className="form-field-label">Company Name</label>
                    <input
                      className="form-input"
                      value={company}
                      onChange={e => setCompany(e.target.value)}
                    />
                  </div>
                  <div className="form-field-wrap">
                    <label className="form-field-label">Industry</label>
                    <select className="form-input">
                      <option>Furniture Manufacturing</option>
                      <option>General Manufacturing</option>
                      <option>Retail</option>
                    </select>
                  </div>
                  <div className="form-field-wrap">
                    <label className="form-field-label">Default Currency</label>
                    <select
                      className="form-input"
                      value={currency}
                      onChange={e => setCurrency(e.target.value)}
                    >
                      <option>INR (₹)</option>
                      <option>USD ($)</option>
                      <option>EUR (€)</option>
                      <option>GBP (£)</option>
                    </select>
                  </div>
                  <div className="form-field-wrap">
                    <label className="form-field-label">Timezone</label>
                    <select
                      className="form-input"
                      value={timezone}
                      onChange={e => setTimezone(e.target.value)}
                    >
                      <option>Asia/Kolkata (IST)</option>
                      <option>UTC-5 (Eastern Time)</option>
                      <option>UTC-8 (Pacific Time)</option>
                      <option>UTC+0 (GMT)</option>
                      <option>UTC+1 (Central Europe)</option>
                    </select>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bento-card p-6 rounded-2xl"
              >
                <h3 className="section-title mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>inventory</span>
                  Inventory Defaults
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="form-field-wrap">
                    <label className="form-field-label">Default Reorder Level</label>
                    <div className="flex items-center">
                      <input
                        className="form-input rounded-l-lg rounded-r-none border-r-0"
                        type="number"
                        defaultValue={10}
                      />
                      <span className="h-11 px-4 flex items-center" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)', borderLeft: 0, borderRadius: '0 8px 8px 0', color: 'var(--text-secondary)' }}>
                        Units
                      </span>
                    </div>
                  </div>
                  <div className="form-field-wrap">
                    <label className="form-field-label">Default Supplier Lead Time</label>
                    <div className="flex items-center">
                      <input
                        className="form-input rounded-l-lg rounded-r-none border-r-0"
                        type="number"
                        defaultValue={7}
                      />
                      <span className="h-11 px-4 flex items-center" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)', borderLeft: 0, borderRadius: '0 8px 8px 0', color: 'var(--text-secondary)' }}>
                        Days
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}

          {/* Notifications */}
          {active === 'notify' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bento-card p-6 rounded-2xl"
            >
              <h3 className="section-title mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>notifications</span>
                Notification Preferences
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Email Notifications', sub: 'Receive system alerts via email', val: emailNotify, set: setEmailNotify },
                  { label: 'Low Stock Alerts',    sub: 'Notify when items fall below reorder level', val: stockAlerts, set: setStockAlerts },
                  { label: 'Order Status Updates',sub: 'Notify when order status changes', val: orderAlerts, set: setOrderAlerts },
                ].map(({ label, sub, val, set }) => (
                  <label key={label} className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '15px' }}>{label}</p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{sub}</p>
                    </div>
                    <div
                      onClick={() => set(!val)}
                      className={`w-11 h-6 rounded-full relative transition-colors ${val ? 'bg-brand' : 'bg-outline-variant'}`}
                      style={{ background: val ? 'var(--brand)' : 'var(--outline-variant)' }}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${val ? 'right-0.5' : 'left-0.5'}`} />
                    </div>
                  </label>
                ))}
              </div>
            </motion.div>
          )}

          {/* Security */}
          {active === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bento-card p-6 rounded-2xl"
            >
              <h3 className="section-title mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>lock</span>
                Security Settings
              </h3>
              <div className="space-y-6">
                <div className="form-field-wrap">
                  <label className="form-field-label">Current Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
                <div className="form-field-wrap">
                  <label className="form-field-label">New Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
                <div className="form-field-wrap">
                  <label className="form-field-label">Confirm New Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
                <div className="p-4 rounded-xl flex gap-3" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                  <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>info</span>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    Password must be at least 8 characters and contain uppercase, lowercase, and a number.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Integrations */}
          {active === 'integrations' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bento-card p-6 rounded-2xl"
            >
              <h3 className="section-title mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>integration_instructions</span>
                Connected Integrations
              </h3>
              <div className="space-y-4">
                {[
                  { name: 'Slack', icon: 'chat', connected: true,  desc: 'Order and alert notifications via Slack.' },
                  { name: 'QuickBooks', icon: 'receipt_long', connected: false, desc: 'Sync invoices and financial data.' },
                  { name: 'Shopify', icon: 'storefront', connected: true, desc: 'Sync online orders in real-time.' },
                ].map(({ name, icon, connected, desc }) => (
                  <div key={name} className="flex items-center justify-between p-4 rounded-xl transition-all" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: isDark ? 'rgba(0,229,255,0.12)' : 'rgba(37,99,235,0.1)' }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>{icon}</span>
                      </div>
                      <div>
                        <p style={{ fontWeight: '600', fontSize: '15px' }}>{name}</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{desc}</p>
                      </div>
                    </div>
                    <span className="status-badge" style={{
                      background: connected ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.12)',
                      color: connected ? '#22c55e' : '#94a3b8',
                      border: connected ? 'rgba(34,197,94,0.3)' : 'rgba(148,163,184,0.3)'
                    }}>
                      {connected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Appearance */}
          {active === 'appearance' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bento-card p-6 rounded-2xl"
            >
              <h3 className="section-title mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined" style={{ color: 'var(--brand)' }}>palette</span>
                Appearance
              </h3>
              <div className="space-y-6">
                <div>
                  <p style={{ fontWeight: '600', fontSize: '15px', marginBottom: '12px', color: 'var(--text-secondary)' }}>Theme</p>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { key: 'light', label: 'Light',  bg: isDark ? '#ffffff' : '#ffffff', dot: '#0058be' },
                      { key: 'dark',  label: 'Dark',   bg: isDark ? '#0f172a' : '#0f172a', dot: '#adc6ff' },
                      { key: 'system',label: 'System', bg: 'linear-gradient(to bottom right, #ffffff, #0f172a)', dot: '#64748b' },
                    ].map(({ key, label, bg, dot }) => (
                      <button key={key} className="p-4 rounded-xl border flex flex-col items-center gap-2 transition-all hover:border-brand/60" style={{ borderColor: key === 'light' ? 'var(--brand)' : 'var(--border)' }}>
                        <div className="w-full h-12 rounded-lg" style={{ background: bg }} />
                        <span style={{ fontWeight: '600', fontSize: '14px' }}>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ fontWeight: '600', fontSize: '15px', marginBottom: '12px', color: 'var(--text-secondary)' }}>Accent Color</p>
                  <div className="flex gap-3">
                    {['#00E5FF', '#7c3aed', '#059669', '#dc2626', '#d97706'].map((color) => (
                      <button
                        key={color}
                        style={{ background: color }}
                        className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${color === '#00E5FF' ? 'ring-2 ring-offset-2 ring-brand' : ''}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </PageMotion>
  )
}
