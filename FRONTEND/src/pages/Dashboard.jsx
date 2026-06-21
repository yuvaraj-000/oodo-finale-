import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTheme } from '../lib/ThemeContext.jsx'
import { useERP } from '../lib/ERPStore.jsx'
import PageMotion from '../components/ui/PageMotion.jsx'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isDark } = useTheme()
  const { getDashboardStats } = useERP()
  const stats = getDashboardStats()

  const sales = stats.salesOrders
  const purchase = stats.purchaseOrders
  const mfg = stats.manufacturingOrders

  const kpiCards = [
    { label: 'Total Products', value: stats.products.total, sub: 'Live catalog count', icon: 'inventory_2', color: 'var(--brand)', to: '/products' },
    { label: 'Low Stock Items', value: stats.products.lowStock, sub: 'Needs attention', icon: 'production_quantity_limits', color: '#ef4444', to: '/products' },
    { label: 'Pending Deliveries', value: stats.pendingDeliveries, sub: 'Awaiting shipping', icon: 'local_shipping', color: '#f97316', to: '/sales' },
  ]

  const formatMoney = (amount) => {
    return '₹' + amount.toLocaleString('en-IN')
  }

  const inventoryValue = stats.products.total * 15000 // Simplified calculation

  return (
    <PageMotion className="p-6" style={{ fontFamily: 'Inter, Manrope, sans-serif' }}>

      {/* Page header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title gradient-heading">Overview</h1>
          <p className="page-subtitle">Real-time status of operations and inventory</p>
        </div>
        <button
          onClick={() => navigate('/sales')}
          className="btn-neon flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm shadow-md"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
          New Order
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8 stagger-children">
        {kpiCards.map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.45 }}
            whileHover={{ y: -4, scale: 1.01 }}
            className="glass-card kpi-card-neon p-6 rounded-2xl flex items-center justify-between cursor-pointer group"
            onClick={() => navigate(c.to)}
          >
            <div>
              <p style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--text-muted)', marginBottom: '8px' }}>{c.label}</p>
              <div className="stat-value" style={{ color: c.color, marginBottom: '4px' }}>{c.value}</div>
              <p style={{ fontSize: '14px', color: c.color, fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>trending_flat</span>
                {c.sub}
              </p>
            </div>
            <div className="rounded-xl flex items-center justify-center w-14 h-14 group-hover:scale-110 transition-transform"
              style={{ background: `${c.color}18`, border: `1px solid ${c.color}30` }}>
              <span className="material-symbols-outlined" style={{ fontSize: '28px', color: c.color }}>{c.icon}</span>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Order Status Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        {[
          { title: 'Sales Orders', icon: 'payments', to: '/sales', rows: [{ label: 'Draft', count: String(sales.draft || 0).padStart(2, '0') }, { label: 'Confirmed', count: String(sales.confirmed || 0).padStart(2, '0'), active: true, color: 'var(--brand)' }, { label: 'Delivered', count: String(sales.delivered || 0).padStart(2, '0'), color: '#22c55e' }] },
          { title: 'Purchase Orders', icon: 'shopping_cart', to: '/purchase', rows: [{ label: 'Draft', count: String(purchase.draft || 0).padStart(2, '0') }, { label: 'Confirmed', count: String(purchase.confirmed || 0).padStart(2, '0'), active: true, color: 'var(--purple)' }, { label: 'Received', count: String(purchase.received || 0).padStart(2, '0'), color: '#22c55e' }] },
          { title: 'Manufacturing Orders', icon: 'factory', to: '/manufacturing', rows: [{ label: 'Draft', count: String(mfg.draft || 0).padStart(2, '0') }, { label: 'In Progress', count: String(mfg.inProgress || 0).padStart(2, '0'), active: true, color: '#00E5FF' }, { label: 'Completed', count: String(mfg.completed || 0).padStart(2, '0'), color: '#22c55e' }] },
        ].map((card, ci) => (
          <div
            key={ci}
            className="glass-card rounded-2xl overflow-hidden flex flex-col hover:border-opacity-50 transition-all cursor-pointer group animate-fade-in"
            onClick={() => navigate(card.to)}
            style={{ animationDelay: `${ci * 100}ms` }}
          >
            <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: '22px' }}>{card.icon}</span>
                <h3 className="section-title" style={{ fontSize: '18px' }}>{card.title}</h3>
              </div>
              <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform" style={{ color: 'var(--text-muted)', fontSize: '20px' }}>chevron_right</span>
            </div>
            <div className="p-5 space-y-3 flex-1">
              {card.rows.map((row, ri) => (
                <div key={ri} className="flex items-center justify-between p-3 rounded-xl" style={{
                  background: row.active ? `${row.color}10` : 'var(--surface-container)',
                  borderLeft: row.active ? `3px solid ${row.color}` : '3px solid transparent',
                }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: row.color || 'var(--text-muted)' }} />
                    <span style={{ fontSize: '15px', fontWeight: row.active ? '700' : '500', color: 'var(--text-primary)' }}>{row.label}</span>
                  </div>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace', fontSize: '14px', fontWeight: '700',
                    padding: '2px 10px', borderRadius: '9999px',
                    background: row.active ? row.color : `${row.color || 'var(--text-muted)'}20`,
                    color: row.active ? (isDark && row.color === '#00E5FF' ? '#060b18' : '#ffffff') : (row.color || 'var(--text-secondary)'),
                  }}>{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Live Feed + Distribution */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h4 className="section-title" style={{ fontSize: '18px' }}>Assembly Line Feed</h4>
            <span className="status-badge" style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', animation: 'pulse 2s infinite' }}>
              ● LIVE
            </span>
          </div>
          <div className="relative h-56 rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            <img
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800"
              alt="Assembly line"
              className="w-full h-full object-cover opacity-80"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800"
              }}
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)' }} />
            <div className="absolute bottom-4 left-4 flex items-center gap-4">
              <div>
                <span className="text-white font-bold" style={{ fontSize: '16px' }}>Dining Chair #402</span>
                <p className="text-white/70" style={{ fontSize: '13px' }}>Unit B-12 · Line A</p>
              </div>
              <div className="px-3 py-1 rounded-full" style={{ background: 'rgba(0,229,255,0.15)', border: '1px solid rgba(0,229,255,0.4)', backdropFilter: 'blur(4px)' }}>
                <span style={{ color: '#00E5FF', fontSize: '13px', fontWeight: '700' }}>84% Complete</span>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="section-title" style={{ fontSize: '18px' }}>Global Distribution</h4>
              <span className="material-symbols-outlined" style={{ color: 'var(--text-muted)', fontSize: '22px' }}>public</span>
            </div>
            <div className="relative h-40 w-full rounded-xl overflow-hidden" style={{ background: 'var(--surface-container)', border: '1px solid var(--border)' }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-full opacity-20" style={{ background: 'radial-gradient(var(--brand) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                {[[{ t: '25%', l: '33%' }, { b: '33%', r: '25%' }]].flat().map((pos, pi) => (
                  <div key={pi} className="absolute" style={pos}>
                    <div className="w-2 h-2 rounded-full animate-ping" style={{ background: 'var(--brand)' }} />
                    <div className="absolute inset-0 w-2 h-2 rounded-full" style={{ background: 'var(--brand)', boxShadow: isDark ? '0 0 10px rgba(0,229,255,0.8)' : '0 0 10px rgba(37,99,235,0.6)' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-5">
            <div className="p-4 rounded-xl" style={{ background: 'var(--surface-container)' }}>
              <p style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>ERP Health Score</p>
              <p className="stat-value" style={{ fontSize: '28px', marginTop: '4px', color: '#22c55e' }}>100%</p>
            </div>
            <div className="p-4 rounded-xl" style={{ background: 'var(--surface-container)' }}>
              <p style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>Inventory Valuation</p>
              <p className="stat-value" style={{ fontSize: '28px', marginTop: '4px', color: 'var(--brand)' }}>{formatMoney(inventoryValue)}</p>
            </div>
          </div>
        </div>
      </section>
    </PageMotion>
  )
}
