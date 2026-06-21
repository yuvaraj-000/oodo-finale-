import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart,
  Factory, Package, AlertTriangle, Clock, Activity,
} from 'lucide-react';
import TopNavbar from '../../components/layout/TopNavbar';
import ERPHealthScore from '../../components/ui/ERPHealthScore';
import AIInsightsPanel from '../../components/ui/AIInsightsPanel';
import { useData } from '../../store/dataStore';
import { formatCurrency } from '../../lib/csv';

// ── Mock chart data ───────────────────────────────────────────────────────────
const revenueData = [
  { month: 'Jan', revenue: 142000, expenses: 98000 },
  { month: 'Feb', revenue: 158000, expenses: 102000 },
  { month: 'Mar', revenue: 135000, expenses: 95000 },
  { month: 'Apr', revenue: 189000, expenses: 118000 },
  { month: 'May', revenue: 204000, expenses: 125000 },
  { month: 'Jun', revenue: 221000, expenses: 130000 },
  { month: 'Jul', revenue: 198000, expenses: 119000 },
  { month: 'Aug', revenue: 235000, expenses: 140000 },
];

const mfgData = [
  { week: 'W1', planned: 120, actual: 108 },
  { week: 'W2', planned: 135, actual: 129 },
  { week: 'W3', planned: 110, actual: 115 },
  { week: 'W4', planned: 140, actual: 132 },
  { week: 'W5', planned: 128, actual: 124 },
  { week: 'W6', planned: 150, actual: 143 },
];

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-3 py-2.5 rounded-xl shadow-xl text-[12px]">
      <p className="font-semibold text-white/70 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.value > 1000 ? `$${(p.value / 1000).toFixed(0)}k` : p.value}
        </p>
      ))}
    </div>
  );
};

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({ title, value, subtitle, icon: Icon, color, trend, trendValue, onClick, sparkData }) {
  const colors = {
    indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-600',  stroke: '#6366f1' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', stroke: '#10b981' },
    amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   stroke: '#f59e0b' },
    red:     { bg: 'bg-red-50',     text: 'text-red-500',     stroke: '#ef4444' },
    purple:  { bg: 'bg-violet-50',  text: 'text-violet-600',  stroke: '#8b5cf6' },
    cyan:    { bg: 'bg-cyan-50',    text: 'text-cyan-600',    stroke: '#06b6d4' },
  };
  const c = colors[color] || colors.indigo;
  const isUp = trend === 'up';
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="kpi-card p-5 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.text} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        <div className={`flex items-center gap-1 text-[11.5px] font-semibold px-2 py-1 rounded-lg ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
          {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {trendValue}
        </div>
      </div>
      <p className="text-[12px] font-medium text-slate-500 mb-1">{title}</p>
      <p className="text-[22px] font-bold text-slate-800 leading-none mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>{value}</p>
      {sparkData && (
        <ResponsiveContainer width="100%" height={36}>
          <AreaChart data={sparkData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.stroke} stopOpacity={0.15} />
                <stop offset="100%" stopColor={c.stroke} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={c.stroke} strokeWidth={1.5} fill={`url(#grad-${color})`} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
      <p className="text-[11.5px] text-slate-400 mt-1">{subtitle}</p>
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { data } = useData();
  const navigate = useNavigate();

  const totalRevenue    = data.salesOrders.reduce((s, o) => s + o.total, 0);
  const totalPurchase   = data.purchaseOrders.reduce((s, o) => s + o.total, 0);
  const inventoryValue  = data.products.reduce((s, p) => s + p.costPrice * p.stock, 0);
  const lowStock        = data.products.filter((p) => p.stock <= p.minStock).length;
  const activeMfgOrders = data.manufacturingOrders.filter((o) => o.status === 'In Progress').length;
  const pendingSales    = data.salesOrders.filter((o) => o.status === 'Pending').length;
  const pendingPurchases= data.purchaseOrders.filter((o) => o.status === 'Pending').length;

  const sparkRevenue  = revenueData.map((d) => ({ v: d.revenue }));
  const sparkExpenses = revenueData.map((d) => ({ v: d.expenses }));
  const sparkMfg      = mfgData.map((d) => ({ v: d.actual }));

  const orderStatusData = [
    { name: 'Delivered',          value: data.salesOrders.filter((o) => o.status === 'Delivered').length },
    { name: 'Partially Delivered',value: data.salesOrders.filter((o) => o.status === 'Partially Delivered').length },
    { name: 'Confirmed',          value: data.salesOrders.filter((o) => o.status === 'Confirmed').length },
    { name: 'Draft',              value: data.salesOrders.filter((o) => o.status === 'Draft').length },
  ].filter((d) => d.value > 0);

  return (
    <div className="flex flex-col h-screen bg-[var(--color-background)]">
      <TopNavbar title="Dashboard" subtitle="Operational Overview" />

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-5">

          {/* ── ERP Health Score ───────────────────────────── */}
          <ERPHealthScore data={data} />

          {/* ── KPI Grid ───────────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <KpiCard title="Total Revenue"     value={formatCurrency(totalRevenue)}   subtitle="All sales orders"    icon={DollarSign}    color="indigo"  trend="up"                           trendValue="+12.4%"              sparkData={sparkRevenue}                               onClick={() => navigate('/sales')} />
            <KpiCard title="Total Purchases"   value={formatCurrency(totalPurchase)}  subtitle="All purchase orders" icon={ShoppingCart}  color="amber"   trend="up"                           trendValue="+8.1%"               sparkData={sparkExpenses}                              onClick={() => navigate('/purchase')} />
            <KpiCard title="Inventory Value"   value={formatCurrency(inventoryValue)} subtitle="Current stock value" icon={Package}       color="emerald" trend="up"                           trendValue="+3.2%"               sparkData={sparkRevenue.map((d) => ({ v: d.v * 0.4 }))} onClick={() => navigate('/products')} />
            <KpiCard title="Low Stock Items"   value={lowStock}                       subtitle="Below min stock"     icon={AlertTriangle} color="red"     trend={lowStock > 5 ? 'down' : 'up'} trendValue={lowStock > 5 ? 'Action needed' : 'Healthy'}                                  onClick={() => navigate('/products')} />
            <KpiCard title="Active MFG Orders" value={activeMfgOrders}                subtitle="In production now"   icon={Factory}       color="purple"  trend="up"                           trendValue="On track"            sparkData={sparkMfg}                                   onClick={() => navigate('/manufacturing')} />
            <KpiCard title="Pending Sales"     value={pendingSales}                   subtitle="Awaiting fulfillment" icon={Clock}        color="cyan"    trend={pendingSales > 10 ? 'down' : 'up'} trendValue={`${pendingPurchases} purchases`}                                      onClick={() => navigate('/sales')} />
          </div>

          {/* ── Main grid: charts left + AI panel right ──────── */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">

            {/* ── Charts (2/3) ─────────────────────────────── */}
            <div className="xl:col-span-2 space-y-5">

              {/* Revenue vs Expenses */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-400 uppercase tracking-widest">Revenue vs Expenses</p>
                    <p className="text-[18px] font-bold text-slate-800 mt-0.5" style={{ fontFamily: 'Manrope, sans-serif' }}>Monthly Trend</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px] bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-lg font-semibold">
                    <TrendingUp size={12} /> +12.4% YTD
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={revenueData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                    <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue"  name="Revenue"  stroke="#6366f1" strokeWidth={2} fill="url(#gradRev)" dot={false} />
                    <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f59e0b" strokeWidth={2} fill="url(#gradExp)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Manufacturing + Pie side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-slate-100 p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-[11.5px] font-semibold text-slate-400 uppercase tracking-widest">Manufacturing</p>
                      <p className="text-[15px] font-bold text-slate-800 mt-0.5" style={{ fontFamily: 'Manrope, sans-serif' }}>Production Output</p>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] bg-violet-50 text-violet-600 px-2 py-1 rounded-lg font-semibold">
                      <Activity size={11} /> {activeMfgOrders} active
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={168}>
                    <BarChart data={mfgData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barGap={3}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                      <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="planned" name="Planned" fill="#e0e7ff" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="actual"  name="Actual"  fill="#6366f1" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' }}>
                  <p className="text-[11.5px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Sales Orders</p>
                  <p className="text-[15px] font-bold text-slate-800 mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>By Status</p>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={40} outerRadius={62} paddingAngle={3} dataKey="value">
                        {orderStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v, n) => [v, n]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {orderStatusData.map((d, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-[11.5px] text-slate-600">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="truncate">{d.name}:</span>
                        <span className="font-semibold">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── AI Insights Panel (1/3, sticky) ──────────── */}
            <div className="xl:col-span-1 xl:sticky xl:top-0" style={{ height: 'calc(100vh - 180px)' }}>
              <AIInsightsPanel data={data} onNavigate={navigate} />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
