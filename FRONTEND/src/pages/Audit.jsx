import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

const ACTION_CONFIG = {
  CREATE: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)', icon: 'add_circle' },
  UPDATE: { bg: 'rgba(37,99,235,0.12)', color: '#2563EB', border: 'rgba(37,99,235,0.3)', icon: 'edit' },
  DELETE: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)', icon: 'delete' },
  CONFIRM: { bg: 'rgba(0,229,255,0.12)', color: '#00E5FF', border: 'rgba(0,229,255,0.3)', icon: 'check_circle' },
  CANCEL: { bg: 'rgba(249,115,22,0.12)', color: '#f97316', border: 'rgba(249,115,22,0.3)', icon: 'cancel' },
  COMPLETE: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)', icon: 'verified' },
  START: { bg: 'rgba(139,92,246,0.12)', color: '#8B5CF6', border: 'rgba(139,92,246,0.3)', icon: 'play_arrow' },
  RECEIVE: { bg: 'rgba(16,185,129,0.12)', color: '#10b981', border: 'rgba(16,185,129,0.3)', icon: 'inventory' },
}

function ActionChip({ action }) {
  const c = ACTION_CONFIG[action] || ACTION_CONFIG.UPDATE
  return (
    <span className="status-badge flex items-center gap-1.5" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
      <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>{c.icon}</span>
      {action}
    </span>
  )
}

export default function Audit() {
  const [filterModule, setFilterModule] = useState('all')
  const [filterAction, setFilterAction] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const { isDark } = useTheme()
  const { auditLogs } = useERP()

  const filtered = auditLogs.filter(log => {
    const matchesModule = filterModule === 'all' || log.module.toLowerCase() === filterModule.toLowerCase()
    const matchesAction = filterAction === 'all' || log.action.toLowerCase() === filterAction.toLowerCase()
    const matchesSearch = searchTerm === '' || 
      log.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesModule && matchesAction && matchesSearch
  })

  const modules = [...new Set(auditLogs.map(l => l.module))]
  const actions = [...new Set(auditLogs.map(l => l.action))]

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Audit Logs</h1>
          <p className="page-subtitle">Track system activity and changes</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bento-card p-4 rounded-2xl mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              className="form-input"
              placeholder="Search by entity or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ fontSize: '14px' }}
            />
          </div>
          <select value={filterModule} onChange={(e) => setFilterModule(e.target.value)} className="form-input" style={{ width: 'auto', minWidth: '150px' }}>
            <option value="all">All Modules</option>
              {modules.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          <select value={filterAction} onChange={(e) => setFilterAction(e.target.value)} className="form-input" style={{ width: 'auto', minWidth: '150px' }}>
            <option value="all">All Actions</option>
              {actions.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Logs', value: auditLogs.length, color: 'var(--brand)', icon: 'history' },
          { label: 'Today', value: auditLogs.filter(l => l.timestamp.startsWith(new Date().toISOString().split('T')[0])).length, color: '#22c55e', icon: 'today' },
          { label: 'This Week', value: auditLogs.length, color: '#2563EB', icon: 'calendar_week' },
          { label: 'Users Active', value: [...new Set(auditLogs.map(l => l.user))].length, color: '#8B5CF6', icon: 'people' },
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
                {['Timestamp', 'User', 'Module', 'Entity', 'Action', 'Details', 'IP Address'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)', fontSize: '16px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '48px', display: 'block', marginBottom: '12px', opacity: 0.4 }}>history</span>
                    No audit logs found
                  </td>
                </tr>
              ) : filtered.map((log, idx) => (
                <motion.tr
                  key={log.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.02 }}
                  whileHover={{ backgroundColor: isDark ? 'rgba(0,229,255,0.04)' : 'var(--table-row-hover)' }}
                >
                  <td>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: isDark ? 'rgba(0,229,255,0.12)' : 'rgba(37,99,235,0.1)', color: 'var(--brand)' }}>
                        {log.user.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </div>
                      <span style={{ fontWeight: '600', fontSize: '14px' }}>{log.user}</span>
                    </div>
                  </td>
                  <td><span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{log.module}</span></td>
                  <td><span style={{ fontWeight: '600', fontSize: '14px' }}>{log.entity}</span></td>
                  <td><ActionChip action={log.action} /></td>
                  <td><span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{log.details}</span></td>
                  <td><span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', color: 'var(--text-muted)' }}>{log.ipAddress}</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--table-border)', background: 'var(--table-header-bg)' }}>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filtered.length}</strong> of {auditLogs.length} audit logs
          </p>
        </div>
      </div>
    </PageMotion>
  )
}
