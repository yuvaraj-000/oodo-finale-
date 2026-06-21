import { useState } from 'react'
import { useTheme } from '../lib/ThemeContext.jsx'

const LOGS = [
  { date: '2023-10-31', time: '14:22:15', user: 'John Doe', initials: 'JD', module: 'Inventory', action: 'Stock Reserved', detail: 'QTY: 150 → 45 — Oak Dining Table (SKU-882)', isError: false },
  { date: '2023-10-31', time: '14:18:02', user: 'Sarah Adams', initials: 'SA', module: 'Products', action: 'Product Created', detail: 'New: "Nordic Minimalist Sofa" — PRD-99201', isError: false },
  { date: '2023-10-31', time: '13:55:20', user: 'System Core', initials: 'SYS', module: 'Manufacturing', action: 'Job Paused', detail: 'STATUS: RUNNING → HALTED — Material Shortage (Screw M8)', isError: true },
  { date: '2023-10-31', time: '13:42:00', user: 'Marcus Riley', initials: 'MR', module: 'Finance', action: 'Invoice Paid', detail: 'BAL: $1,240.00 → $0.00 — Ref: INV-88712-B', isError: false },
  { date: '2023-10-31', time: '12:30:15', user: 'Lisa Wong', initials: 'LW', module: 'BOM', action: 'Component Swapped', detail: 'Pine Wood → Walnut Wood — Modern Executive Desk', isError: false },
  { date: '2023-10-31', time: '11:15:22', user: 'Admin User', initials: 'AD', module: 'System', action: 'Permissions Modified', detail: "Role 'Warehouse Manager' gained 'Export' access", isError: false },
]

const MODULE_COLORS = {
  Inventory:     { bg: 'rgba(37,99,235,0.12)', color: '#2563EB' },
  Products:      { bg: 'rgba(139,92,246,0.12)', color: '#8B5CF6' },
  Manufacturing: { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' },
  Finance:       { bg: 'rgba(34,197,94,0.12)', color: '#22c55e' },
  BOM:           { bg: 'rgba(249,115,22,0.12)', color: '#f97316' },
  System:        { bg: 'rgba(94,114,130,0.12)', color: '#94a3b8' },
}

const AVATAR_COLORS = [
  { bg: 'rgba(37,99,235,0.15)', color: '#2563EB' },
  { bg: 'rgba(139,92,246,0.15)', color: '#8B5CF6' },
  { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' },
  { bg: 'rgba(34,197,94,0.15)', color: '#22c55e' },
  { bg: 'rgba(0,229,255,0.15)', color: '#00E5FF' },
  { bg: 'rgba(249,115,22,0.15)', color: '#f97316' },
]

export default function Logs() {
  const [selected, setSelected] = useState(null)
  const { isDark } = useTheme()

  return (
    <div className="flex flex-col h-full overflow-hidden animate-fade-in" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* Header */}
        <div>
          <h1 className="page-title gradient-heading">Audit Logs</h1>
          <p className="page-subtitle">Complete activity history and system event trail</p>
        </div>

        {/* Filters */}
        <div className="bento-card p-5 rounded-2xl">
          <div className="flex flex-wrap items-end gap-5">
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>Date Range</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2" style={{ fontSize: '18px', color: 'var(--text-muted)' }}>calendar_today</span>
                <input className="form-input" style={{ paddingLeft: '40px' }} type="text" defaultValue="Oct 24, 2023 - Oct 31, 2023" />
              </div>
            </div>
            <div className="w-44 space-y-1.5">
              <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>Module</label>
              <select className="form-input" style={{ appearance: 'none' }}>
                <option>All Modules</option>
                {Object.keys(MODULE_COLORS).map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="w-44 space-y-1.5">
              <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>User Role</label>
              <select className="form-input" style={{ appearance: 'none' }}>
                <option>All Users</option>
                <option>Admin</option>
                <option>Manager</option>
                <option>Operator</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button className="btn-neon flex items-center gap-2 px-5 py-2.5 rounded-xl" style={{ fontSize: '15px', fontWeight: '700' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>filter_list</span>Apply
              </button>
              <button className="btn-outline flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ fontSize: '15px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>download</span>CSV
              </button>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="flex justify-between items-center">
          <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Showing 1,248 total events</span>
          <div className="flex items-center gap-2.5">
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: '500' }}>Auto-refresh</span>
            <div className="w-9 h-5 rounded-full relative cursor-pointer" style={{ background: isDark ? 'rgba(0,229,255,0.3)' : '#2563EB' }}>
              <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bento-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="kudoo-table">
              <thead>
                <tr>
                  {['Timestamp', 'User', 'Module', 'Action', 'Details', ''].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {LOGS.map((log, i) => {
                  const mc = MODULE_COLORS[log.module] || MODULE_COLORS.System
                  const av = AVATAR_COLORS[i % AVATAR_COLORS.length]
                  return (
                    <tr
                      key={i}
                      onClick={() => setSelected(selected === i ? null : i)}
                      className="animate-fade-in"
                      style={{
                        animationDelay: `${i * 40}ms`,
                        cursor: 'pointer',
                        background: selected === i ? (isDark ? 'rgba(0,229,255,0.05)' : 'rgba(37,99,235,0.04)') : log.isError ? (isDark ? 'rgba(239,68,68,0.04)' : 'rgba(239,68,68,0.02)') : 'transparent',
                      }}
                    >
                      <td>
                        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>{log.date}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{log.time}</div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: av.bg, color: av.color }}>
                            {log.initials}
                          </div>
                          <span style={{ fontSize: '15px', fontWeight: '500' }}>{log.user}</span>
                        </div>
                      </td>
                      <td>
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase" style={{ background: mc.bg, color: mc.color }}>
                          {log.module}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '15px', fontWeight: '600', color: log.isError ? '#ef4444' : 'var(--text-primary)' }}>{log.action}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono, monospace' }}>{log.detail}</span>
                      </td>
                      <td className="text-right">
                        <button style={{ color: log.isError ? '#ef4444' : 'var(--text-muted)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{log.isError ? 'error' : 'info'}</span>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pb-4">
          <div style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Page <strong style={{ color: 'var(--text-primary)' }}>1</strong> of 62</div>
          <div className="flex gap-2">
            {['chevron_left', '1', '2', '3', '…', '62', 'chevron_right'].map((item, i) => (
              item === '…' ? (
                <span key={i} style={{ width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>…</span>
              ) : item === '1' ? (
                <button key={i} className="btn-neon rounded-lg flex items-center justify-center" style={{ width: '36px', height: '36px', fontSize: '14px', fontWeight: '700' }}>{item}</button>
              ) : item === 'chevron_left' || item === 'chevron_right' ? (
                <button key={i} className="btn-outline rounded-lg flex items-center justify-center" style={{ width: '36px', height: '36px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{item}</span>
                </button>
              ) : (
                <button key={i} className="btn-outline rounded-lg flex items-center justify-center" style={{ width: '36px', height: '36px', fontSize: '14px' }}>{item}</button>
              )
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
