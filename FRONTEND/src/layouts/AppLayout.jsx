import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { getUser, clearAuth, canViewPath } from '../lib/auth.js'
import NotificationCenter from '../components/ui/NotificationCenter.jsx'

const NAV_ITEMS = [
  { to: '/dashboard',     icon: 'dashboard',    label: 'Dashboard',     module: 'dashboard' },
  { to: '/products',      icon: 'inventory_2',  label: 'Products',      module: 'products' },
  { to: '/sales',         icon: 'payments',     label: 'Sales',         module: 'sales' },
  { to: '/purchase',      icon: 'shopping_cart',label: 'Purchase',      module: 'purchase' },
  { to: '/manufacturing', icon: 'factory',      label: 'Manufacturing', module: 'manufacturing' },
  { to: '/bom',           icon: 'account_tree', label: 'BoM',           module: 'boms' },
  { to: '/users',         icon: 'group',        label: 'Users',         module: 'users' },
  { to: '/logs',          icon: 'history',      label: 'Audit Logs',    module: 'audit' },
  { to: '/settings',      icon: 'settings',     label: 'Settings' },
]

export default function AppLayout() {
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const user = getUser()

  const visibleNav = NAV_ITEMS.filter(item => !item.module || canViewPath(item.to))

  function handleLogout() {
    clearAuth()
    navigate('/login')
  }

  return (
    <div className="bg-background text-on-surface flex h-screen overflow-hidden" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>

      {/* ── Dark mode radial glow ── */}
      {isDark && <div className="main-bg-glow" />}

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Navigation Sidebar ─────────────────────────────────── */}
      <aside
        className={`sidebar flex flex-col py-5 transition-transform duration-300 z-50
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{ background: 'var(--sidebar-bg)' }}
      >
        {/* Brand */}
        <div className="px-5 mb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: isDark ? 'rgba(0,229,255,0.15)' : 'rgba(37,99,235,0.15)', border: isDark ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(37,99,235,0.2)' }}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={{ color: isDark ? '#00E5FF' : '#2563EB' }}
              >precision_manufacturing</span>
            </div>
            <div>
              <h1
                className="sidebar-brand-title"
                style={{
                  color: isDark ? '#00E5FF' : '#ffffff',
                  textShadow: isDark ? '0 0 20px rgba(0,229,255,0.4)' : 'none',
                }}
              >KUDOO ERP</h1>
              <p style={{ fontSize: '11px', color: isDark ? 'rgba(0,229,255,0.5)' : 'rgba(255,255,255,0.4)', fontWeight: '600', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Manufacturing Suite
              </p>
            </div>
          </div>
        </div>

        {/* Nav divider label */}
        <p style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', padding: '0 20px', marginBottom: '8px' }}>
          Main Navigation
        </p>

        <nav className="flex-1 space-y-0.5 px-3">
          {visibleNav.map(({ to, icon, label }, idx) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.3 }}
            >
            <NavLink
              to={to}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative"
              style={({ isActive }) => ({
                background: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
              })}
            >
              {({ isActive }) => (
                <>
                  {/* Active left indicator */}
                  {isActive && (
                    <span
                      className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full nav-active-indicator`}
                      style={{ background: 'var(--sidebar-active-border)' }}
                    />
                  )}
                  <span
                    className="material-symbols-outlined transition-all"
                    style={{
                      fontSize: '20px',
                      color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
                      filter: isActive && isDark ? 'drop-shadow(0 0 6px rgba(0,229,255,0.6))' : 'none',
                    }}
                  >{icon}</span>
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '15px',
                      fontWeight: isActive ? '700' : '500',
                      color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
                    }}
                  >{label}</span>
                </>
              )}
            </NavLink>
            </motion.div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="px-5 mt-auto pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-3 transition-all"
            style={{
              background: isDark ? 'rgba(0,229,255,0.06)' : 'rgba(255,255,255,0.06)',
              color: isDark ? 'rgba(0,229,255,0.8)' : 'rgba(255,255,255,0.6)',
              border: isDark ? '1px solid rgba(0,229,255,0.15)' : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>

          {/* System status */}
          <div className="flex items-center gap-2.5 px-1">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{
                background: '#22c55e',
                boxShadow: '0 0 8px rgba(34,197,94,0.6)',
                animation: 'pulse 2s infinite',
              }}
            />
            <span style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)' }}>
              System Online
            </span>
          </div>
        </div>
      </aside>

      {/* ── Main area ────────────────────────────────────────── */}
      <div className="ml-0 lg:ml-[260px] flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* Top App Bar */}
        <header className="top-bar sticky top-0 z-40 flex items-center justify-between px-6 py-3" style={{ minHeight: '64px' }}>
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="p-2 rounded-xl hover:bg-surface-container transition-colors lg:hidden"
            >
              <span className="material-symbols-outlined text-on-surface-variant">menu</span>
            </button>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Search */}
            <div className="search-input-wrap hidden md:flex">
              <span className="material-symbols-outlined text-[18px]" style={{ color: 'var(--text-muted)', flexShrink: 0 }}>search</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Quick search… (Ctrl+K)"
                type="text"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(v => !v)}
                className="relative p-2 rounded-xl hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full border-2 border-white dark:border-[#060b18]" />
              </button>
              {showNotifications && (
                <div className="relative">
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <NotificationCenter onClose={() => setShowNotifications(false)} />
                </div>
              )}
            </div>

            <div className="w-px h-6 bg-outline-variant" />

            {/* User */}
            <button onClick={handleLogout} className="flex items-center gap-2.5 cursor-pointer group" title="Logout">
              <div className="text-right hidden sm:block">
                <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', lineHeight: 1.2 }}>{user?.name || 'User'}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  {user?.role === 'ADMIN' ? 'Superuser' : user?.position || 'User'}
                </p>
              </div>
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{
                  background: isDark ? 'linear-gradient(135deg, #00E5FF, #8B5CF6)' : 'linear-gradient(135deg, #2563EB, #8B5CF6)',
                  color: isDark ? '#060b18' : '#ffffff',
                }}
              >{user?.initials || 'U'}</div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto" style={{ background: 'var(--bg)' }}>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
