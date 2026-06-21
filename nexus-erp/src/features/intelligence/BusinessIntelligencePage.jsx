import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import {
  Brain, TrendingUp, Package, Factory, Users, Shield,
  BarChart2, Zap, AlertTriangle, CheckCircle, ArrowUpRight,
  Activity, Target, Clock,
} from 'lucide-react';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import InventoryPredictionWidget from '../../components/ui/InventoryPredictionWidget';
import { computeHealthScore } from '../../components/ui/ERPHealthScore';
import { predictInventory } from '../../lib/inventoryPrediction';
import { useData } from '../../store/dataStore';
import { useNavigate } from 'react-router-dom';

// ── Static forecast data ──────────────────────────────────────────────────────
const revenueForecast = [
  { month: 'Jul', actual: 198000, forecast: null },
  { month: 'Aug', actual: 235000, forecast: null },
  { month: 'Sep', actual: null,   forecast: 248000 },
  { month: 'Oct', actual: null,   forecast: 267000 },
  { month: 'Nov', actual: null,   forecast: 291000 },
  { month: 'Dec', actual: null,   forecast: 318000 },
];

const mfgTrend = [
  { week: 'W1', efficiency: 90,  defects: 3.2, throughput: 108 },
  { week: 'W2', efficiency: 96,  defects: 2.1, throughput: 129 },
  { week: 'W3', efficiency: 105, defects: 1.4, throughput: 115 },
  { week: 'W4', efficiency: 94,  defects: 2.8, throughput: 132 },
  { week: 'W5', efficiency: 97,  defects: 1.9, throughput: 124 },
  { week: 'W6', efficiency: 101, defects: 1.2, throughput: 143 },
];

const customerDemand = [
  { product: 'Oak Desk',     current: 48, predicted: 62,  growth: 29 },
  { product: 'Lounge Chair', current: 12, predicted: 28,  growth: 133 },
  { product: 'Shelf System', current: 85, predicted: 91,  growth: 7 },
  { product: 'Velvet Sofa',  current: 6,  predicted: 18,  growth: 200 },
];

const supplierRadar = [
  { metric: 'On-Time',    'Oak Timber': 85, 'Premium Fabrics': 72, 'Steel Frame': 91, 'Hardware Direct': 98 },
  { metric: 'Quality',    'Oak Timber': 92, 'Premium Fabrics': 88, 'Steel Frame': 79, 'Hardware Direct': 95 },
  { metric: 'Price',      'Oak Timber': 76, 'Premium Fabrics': 81, 'Steel Frame': 87, 'Hardware Direct': 93 },
  { metric: 'Lead Time',  'Oak Timber': 70, 'Premium Fabrics': 65, 'Steel Frame': 82, 'Hardware Direct': 97 },
  { metric: 'Reliability','Oak Timber': 88, 'Premium Fabrics': 74, 'Steel Frame': 85, 'Hardware Direct': 96 },
];

const healthHistory = [
  { week: 'W1', score: 72 }, { week: 'W2', score: 75 }, { week: 'W3', score: 71 },
  { week: 'W4', score: 79 }, { week: 'W5', score: 83 }, { week: 'W6', score: 80 },
  { week: 'W7', score: 85 }, { week: 'Now', score: null },
];

const CHART_CARD = 'bg-white rounded-2xl border border-slate-100 p-5';
const CARD_SHADOW = { boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)' };

// ── Custom tooltip ────────────────────────────────────────────────────────────
function Tip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-3 py-2.5 rounded-xl shadow-xl text-[11.5px]">
      <p className="text-white/60 mb-1 font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.value > 999 ? `$${(p.value / 1000).toFixed(0)}k` : p.value}
        </p>
      ))}
    </div>
  );
}

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, color, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${color}`}>
        <Icon size={16} className="text-white" />
      </div>
      <div>
        <h3 className="text-[15px] font-bold text-slate-800 leading-none" style={{ fontFamily: 'Manrope, sans-serif' }}>{title}</h3>
        <p className="text-[11.5px] text-slate-400 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

// ── AI Recommendations Timeline ───────────────────────────────────────────────
function AITimeline({ predictions, data }) {
  const items = useMemo(() => {
    const list = [];
    predictions.filter((p) => ['critical', 'high'].includes(p.riskLevel)).forEach((p) => {
      list.push({ type: 'critical', icon: AlertTriangle, color: 'bg-red-500', text: `Reorder ${p.product.name} — stock-out in ${p.daysUntilStockOut} days`, time: `${p.daysUntilStockOut}d`, detail: `Order ${p.recommendedQty} units by ${p.reorderDate}` });
    });
    data.manufacturingOrders.filter((o) => o.status === 'In Progress').forEach((o) => {
      const pct = o.quantity > 0 ? Math.round((o.completed / o.quantity) * 100) : 0;
      list.push({ type: 'info', icon: Factory, color: 'bg-indigo-500', text: `${o.product} production ${pct}% complete`, time: o.dueDate, detail: `${o.line} — due ${o.dueDate}` });
    });
    data.purchaseOrders.filter((o) => o.status !== 'Received').forEach((o) => {
      list.push({ type: 'warning', icon: Clock, color: 'bg-amber-500', text: `${o.id} pending receipt from ${o.vendor}`, time: o.dueDate, detail: `${o.orderedQty - (o.receivedQty || 0)} units remaining` });
    });
    list.push({ type: 'opportunity', icon: TrendingUp, color: 'bg-emerald-500', text: 'Revenue forecast: +14% next month', time: 'Sep', detail: 'Based on current order velocity' });
    return list.slice(0, 8);
  }, [predictions, data]);

  const colors = { critical: 'text-red-600', warning: 'text-amber-600', info: 'text-indigo-600', opportunity: 'text-emerald-600' };

  return (
    <div className="space-y-0">
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
            className="flex gap-3 relative pb-4 last:pb-0">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className={`w-7 h-7 rounded-full ${item.color} flex items-center justify-center z-10`}>
                <Icon size={12} className="text-white" />
              </div>
              {i < items.length - 1 && <div className="w-px flex-1 bg-slate-200 mt-1" />}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className={`text-[12.5px] font-semibold ${colors[item.type]}`}>{item.text}</p>
                <span className="text-[10.5px] text-slate-400 font-mono flex-shrink-0">{item.time}</span>
              </div>
              <p className="text-[11.5px] text-slate-400 mt-0.5">{item.detail}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function BusinessIntelligencePage() {
  const { data } = useData();
  const navigate = useNavigate();
  const { score, breakdown } = computeHealthScore(data);
  const predictions = predictInventory(data);

  const currentWeekHealth = [...healthHistory.slice(0, -1), { week: 'Now', score }];
  const totalRevenue = data.salesOrders.reduce((s, o) => s + o.total, 0);
  const highRiskCount = predictions.filter((p) => ['critical', 'high'].includes(p.riskLevel)).length;
  const supplierColors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

  const summaryC={() => navigate('/purchase')} />
          </div>

          <div className={CHART_CARD} style={{ ...CARD_SHADOW, minHeight: 560 }}>
            <SectionHeader icon={Brain} color="bg-gradient-to-br from-indigo-500 to-violet-600" title="AI Recommendations Timeline" subtitle="Prioritised actions based on live data analysis" />
            <AITimeline predictions={predictions} data={data} />
          </div>
        </div>

      </section>
    </>
  );
}
   </div>
                      <span className="text-[11px] font-bold text-slate-600 w-6 text-right">{b.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Row 4: Inventory Prediction + AI Timeline ─────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div style={{ height: 560 }}>
            <InventoryPredictionWidget data={data} onNavigateToPurchase   {breakdown.map((b) => (
                  <div key={b.label} className="flex items-center justify-between text-[11.5px] py-1">
                    <span className="text-slate-500 truncate mr-2">{b.label}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-indigo-500" style={{ width: `${b.value}%` }} />
                   lor}`} />
                    <span className="text-[12.5px] font-medium text-slate-700">{item.label}</span>
                  </div>
                  <span className={`text-[18px] font-black ${item.text}`} style={{ fontFamily: 'Manrope, sans-serif' }}>{item.count}</span>
                </div>
              ))}
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-[11px] text-slate-400 mb-2 font-medium uppercase tracking-wide">Score Breakdown</p>
             g-amber-500', text: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'Info Logs',        count: data.auditLogs.filter((l) => l.severity === 'info').length,    color: 'bg-indigo-500',text: 'text-indigo-600',bg: 'bg-indigo-50'},
              ].map((item) => (
                <div key={item.label} className={`flex items-center justify-between p-3 rounded-xl ${item.bg}`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${item.coyle={CARD_SHADOW}>
            <SectionHeader icon={Shield} color="bg-red-500" title="Audit Risk Monitor" subtitle="Activity severity breakdown" />
            <div className="space-y-3 mt-1">
              {[
                { label: 'Critical Events', count: data.auditLogs.filter((l) => l.severity === 'error').length,   color: 'bg-red-500',   text: 'text-red-600',   bg: 'bg-red-50'   },
                { label: 'Warnings',         count: data.auditLogs.filter((l) => l.severity === 'warning').length, color: 'babrics', 'Steel Frame', 'Hardware Direct'].map((vendor, i) => (
                  <Radar key={vendor} name={vendor} dataKey={vendor} stroke={supplierColors[i]}
                    fill={supplierColors[i]} fillOpacity={0.08} strokeWidth={1.5} dot={{ r: 2, fill: supplierColors[i] }} />
                ))}
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className={CHART_CARD} stnce Score" subtitle="5-dimension analysis across all vendors" />
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={supplierRadar} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748b' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                {['Oak Timber', 'Premium Famber-500' : 'text-emerald-600'}`}>+{d.growth}%</p>
                  <p className="text-[10px] text-slate-400">demand</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Row 3: Supplier Performance + Audit Risk ──────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className={`lg:col-span-2 ${CHART_CARD}`} style={CARD_SHADOW}>
            <SectionHeader icon={Target} color="bg-emerald-500" title="Supplier Performa"current"   name="Current Stock" fill="#e0e7ff" radius={[3, 3, 0, 0]} />
                <Bar dataKey="predicted" name="Predicted Need" fill="#6366f1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {customerDemand.map((d) => (
                <div key={d.product} className="text-center">
                  <p className={`text-[12px] font-bold ${d.growth > 50 ? 'text-red-500' : d.growth > 20 ? 'text-hart data={customerDemand} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                <XAxis dataKey="product" tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey=isId="left"  type="monotone" dataKey="defects"     name="Defect Rate %" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="4 2" dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className={CHART_CARD} style={CARD_SHADOW}>
            <SectionHeader icon={Users} color="bg-cyan-500" title="Customer Demand Prediction" subtitle="Current vs AI-predicted demand next month" />
            <ResponsiveContainer width="100%" height={220}>
              <BarCtion="right" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left"  type="monotone" dataKey="efficiency"  name="Efficiency %" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="throughput"  name="Throughput"   stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxughput" />
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={mfgTrend} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                <XAxis dataKey="week" tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left"  tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orienta="url(#gradHealth)" dot={{ r: 4, fill: '#8b5cf6' }} connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Row 2: Manufacturing Trend + Customer Demand ───── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={CHART_CARD} style={CARD_SHADOW}>
            <SectionHeader icon={Factory} color="bg-orange-500" title="Manufacturing Trend Analysis" subtitle="6-week efficiency, defect rate and throtaKey="week" tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tip />} />
                <ReferenceLine y={80} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'Healthy', fontSize: 10, fill: '#10b981' }} />
                <Area type="monotone" dataKey="score" name="Health Score" stroke="#8b5cf6" strokeWidth={2.5} fill        <AreaChart data={currentWeekHealth} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradHealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                <XAxis da="monotone" dataKey="forecast" name="Forecast" stroke="#10b981" strokeWidth={2}   fill="url(#gradForecast)" dot={{ r: 3, fill: '#10b981' }} strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className={CHART_CARD} style={CARD_SHADOW}>
            <SectionHeader icon={Activity} color="bg-violet-500" title="ERP Health History" subtitle="Rolling 7-week business performance score" />
            <ResponsiveContainer width="100%" height={220}>
      , fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<Tip />} />
                <ReferenceLine x="Aug" stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Today', fontSize: 10, fill: '#94a3b8' }} />
                <Area connectNulls type="monotone" dataKey="actual"   name="Actual"   stroke="#6366f1" strokeWidth={2.5} fill="url(#gradActual)"   dot={{ r: 3, fill: '#6366f1' }} />
                <Area connectNulls typearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" />
                <XAxis dataKey="month" tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11.5l vs AI projection — next 4 months" />
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueForecast} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <line       <span className="text-[10.5px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-lg whitespace-nowrap">{c.trend}</span>
              </motion.div>
            );
          })}
        </div>

        {/* ── Row 1: Revenue Forecast + ERP Health History ──── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={CHART_CARD} style={CARD_SHADOW}>
            <SectionHeader icon={TrendingUp} color="bg-indigo-500" title="Revenue Forecast" subtitle="Actua0 ${c.color}`}>
                  <Icon size={18} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{c.label}</p>
                  <p className="text-[24px] font-black text-slate-800 leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>{c.value}</p>
                  <p className="text-[11.5px] text-slate-500 mt-0.5">{c.sub}</p>
                </div>
         ───── */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {summaryCards.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4" style={CARD_SHADOW}>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', trend: 'Requires action' },
    { label: 'Mfg Efficiency',   value: '97%', sub: 'Last 6 weeks avg', icon: Factory, color: 'bg-violet-500', trend: '+3% vs prior' },
  ];

  return (
    <>
      <TopNavbar title="Business Intelligence" subtitle="AI-Powered Analytics Center" />
      <section className="p-6 space-y-6 max-w-[1600px] mx-auto">
        <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Business Intelligence' }]} />

        {/* ── Summary KPIs ───────────────────────────────ards = [
    { label: 'ERP Health Score', value: `${score}/100`, sub: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Work', icon: Activity, color: 'bg-indigo-500', trend: '+5 this week' },
    { label: 'Revenue Forecast', value: '$318k', sub: '+14% next month', icon: TrendingUp, color: 'bg-emerald-500', trend: 'Dec projection' },
    { label: 'Stock-Out Risks',  value: highRiskCount, sub: `${highRiskCount} product${highRiskCount !== 1 ? 's' : ''} at risk`, icon: AlertTriangle, color: 'bg-orange-50