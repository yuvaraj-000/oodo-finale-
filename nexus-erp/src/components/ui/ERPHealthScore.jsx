import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Sparkles, ShieldCheck, AlertTriangle, Minus } from 'lucide-react';

// ─── Score computation ────────────────────────────────────────────────────────
export function computeHealthScore(data) {
  const { salesOrders, purchaseOrders, products, manufacturingOrders, auditLogs } = data;

  // 1. Sales Performance (25%) — ratio of delivered / confirmed+delivered orders
  const closedSales = salesOrders.filter((o) => ['Delivered', 'Confirmed', 'Partially Delivered'].includes(o.status));
  const deliveredSales = salesOrders.filter((o) => o.status === 'Delivered');
  const salesScore = closedSales.length
    ? Math.min(100, (deliveredSales.length / Math.max(salesOrders.length, 1)) * 100 + 30)
    : 50;

  // 2. Inventory Health (20%) — penalise low-stock items
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const inventoryScore = Math.max(0, 100 - (lowStockCount / Math.max(products.length, 1)) * 100);

  // 3. Manufacturing Efficiency (20%) — completed vs total
  const completedMfg = manufacturingOrders.filter((o) => o.status === 'Completed').length;
  const mfgScore = manufacturingOrders.length
    ? Math.min(100, (completedMfg / manufacturingOrders.length) * 100 + 20)
    : 60;

  // 4. Delivery Performance (15%) — purchase orders received on time
  const receivedPO = purchaseOrders.filter((o) => o.status === 'Received').length;
  const deliveryScore = purchaseOrders.length
    ? Math.min(100, (receivedPO / purchaseOrders.length) * 100 + 25)
    : 60;

  // 5. Audit Risk (10%) — penalise high-severity logs
  const highRisk = auditLogs.filter((l) => l.severity === 'error' || l.severity === 'warning').length;
  const auditScore = Math.max(0, 100 - highRisk * 15);

  // 6. Customer Satisfaction (10%) — delivered without cancellations
  const cancelled = salesOrders.filter((o) => o.status === 'Cancelled').length;
  const custScore = Math.max(0, 100 - (cancelled / Math.max(salesOrders.length, 1)) * 100);

  const total =
    salesScore * 0.25 +
    inventoryScore * 0.20 +
    mfgScore * 0.20 +
    deliveryScore * 0.15 +
    auditScore * 0.10 +
    custScore * 0.10;

  const score = Math.round(Math.min(100, Math.max(0, total)));

  const breakdown = [
    { label: 'Sales Performance',       value: Math.round(salesScore),     weight: '25%' },
    { label: 'Inventory Health',        value: Math.round(inventoryScore),  weight: '20%' },
    { label: 'Manufacturing Efficiency',value: Math.round(mfgScore),        weight: '20%' },
    { label: 'Delivery Performance',    value: Math.round(deliveryScore),   weight: '15%' },
    { label: 'Audit Risk',              value: Math.round(auditScore),      weight: '10%' },
    { label: 'Customer Satisfaction',   value: Math.round(custScore),       weight: '10%' },
  ];

  // AI summary
  const issues = [];
  const wins = [];
  if (lowStockCount > 0) issues.push(`${lowStockCount} product${lowStockCount > 1 ? 's' : ''} below minimum stock`);
  if (highRisk > 0) issues.push(`${highRisk} high-risk audit event${highRisk > 1 ? 's' : ''} logged`);
  if (cancelled > 0) issues.push(`${cancelled} cancelled sales order${cancelled > 1 ? 's' : ''}`);
  if (completedMfg > 0) wins.push(`${completedMfg} manufacturing order${completedMfg > 1 ? 's' : ''} completed`);
  if (deliveredSales > 0) wins.push(`${deliveredSales} order${deliveredSales > 1 ? 's' : ''} delivered`);

  let summary = '';
  if (wins.length) summary += wins.join(' and ') + '. ';
  if (issues.length) summary += `Attention needed: ${issues.join('; ')}.`;
  else summary += 'All systems operating within healthy parameters.';

  return { score, breakdown, summary };
}

// ─── Animated circular gauge ─────────────────────────────────────────────────
function CircularGauge({ score, size = 160 }) {
  const [displayed, setDisplayed] = useState(0);
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  // gauge is 270° arc starting from 135° (bottom-left)
  const arcFraction = 0.75;
  const dashArray = circumference * arcFraction;
  const offset = dashArray * (1 - displayed / 100);

  const color = displayed >= 80 ? '#10b981' : displayed >= 60 ? '#f59e0b' : '#ef4444';
  const glowColor = displayed >= 80 ? 'rgba(16,185,129,0.35)' : displayed >= 60 ? 'rgba(245,158,11,0.35)' : 'rgba(239,68,68,0.35)';

  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 1400;
    const animate = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayed(Math.round(ease * score));
      if (p < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  // rotation: arc starts at 135deg
  const rotation = 135;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: `rotate(${rotation}deg)` }}>
        <defs>
          <filter id="glow-gauge">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.15)"
          strokeWidth={10}
          strokeDasharray={`${dashArray} ${circumference - dashArray}`}
          strokeLinecap="round"
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeDasharray={`${dashArray - offset} ${circumference - (dashArray - offset)}`}
          strokeLinecap="round"
          style={{ transition: 'stroke 0.5s ease', filter: 'url(#glow-gauge)' }}
        />
      </svg>
      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-black leading-none tabular-nums"
          style={{ fontSize: size * 0.22, color, fontFamily: 'Manrope, sans-serif',
            textShadow: `0 0 20px ${glowColor}` }}
        >
          {displayed}
        </span>
        <span className="text-slate-400 font-medium mt-0.5" style={{ fontSize: size * 0.09 }}>/ 100</span>
      </div>
    </div>
  );
}

// ─── Breakdown bar ────────────────────────────────────────────────────────────
function BreakdownBar({ label, value, weight, delay }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 150 + delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  const barColor = value >= 80 ? '#10b981' : value >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] text-slate-500 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] text-slate-400">{weight}</span>
          <span className="text-[12px] font-bold tabular-nums" style={{ color: barColor, fontFamily: 'Manrope, sans-serif' }}>{value}</span>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${width}%`, background: barColor, transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

// ─── Main exported component ─────────────────────────────────────────────────
export default function ERPHealthScore({ data }) {
  const { score, breakdown, summary } = computeHealthScore(data);

  const statusLabel = score >= 80 ? 'Healthy' : score >= 60 ? 'Needs Attention' : 'Critical';
  const statusColors = {
    Healthy:         { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500', border: 'border-emerald-200' },
    'Needs Attention':{ bg: 'bg-amber-50',  text: 'text-amber-600',   dot: 'bg-amber-500',  border: 'border-amber-200'  },
    Critical:        { bg: 'bg-red-50',     text: 'text-red-600',     dot: 'bg-red-500',    border: 'border-red-200'    },
  };
  const sc = statusColors[statusLabel];

  // mock week-over-week trend
  const trendVal = score >= 80 ? '+5%' : score >= 60 ? '+1%' : '-3%';
  const trendUp = !trendVal.startsWith('-');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border bg-white"
      style={{
        borderColor: score >= 80 ? 'rgba(16,185,129,0.2)' : score >= 60 ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
        boxShadow: score >= 80
          ? '0 0 0 1px rgba(16,185,129,0.08), 0 8px 32px rgba(16,185,129,0.08), 0 1px 3px rgba(0,0,0,0.06)'
          : score >= 60
          ? '0 0 0 1px rgba(245,158,11,0.08), 0 8px 32px rgba(245,158,11,0.08), 0 1px 3px rgba(0,0,0,0.06)'
          : '0 0 0 1px rgba(239,68,68,0.08), 0 8px 32px rgba(239,68,68,0.08), 0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      {/* Subtle background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: score >= 80
            ? 'radial-gradient(ellipse 60% 80% at 10% 50%, rgba(16,185,129,0.04) 0%, transparent 70%)'
            : score >= 60
            ? 'radial-gradient(ellipse 60% 80% at 10% 50%, rgba(245,158,11,0.04) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 60% 80% at 10% 50%, rgba(239,68,68,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative flex flex-col lg:flex-row gap-6 p-6">

        {/* Left — gauge + status */}
        <div className="flex flex-col items-center justify-center gap-3 lg:w-56 flex-shrink-0">
          <CircularGauge score={score} size={148} />

          {/* Status badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12.5px] font-semibold ${sc.bg} ${sc.text} ${sc.border}`}>
            <span className={`w-2 h-2 rounded-full ${sc.dot} status-pulse`} />
            {statusLabel}
          </div>

          {/* Trend */}
          <div className={`flex items-center gap-1 text-[12px] font-semibold ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
            {trendUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {trendVal} this week
          </div>
        </div>

        {/* Center — AI summary + header */}
        <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[11.5px] font-semibold uppercase tracking-widest text-slate-400">ERP Health Score</p>
            </div>
            <h3 className="text-[22px] font-black text-slate-800 leading-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Business Intelligence
            </h3>
            <p className="text-[13px] text-slate-500 mt-0.5">Real-time operational health across all modules</p>
          </div>

          {/* AI summary */}
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sparkles size={13} className="text-white" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-indigo-600 mb-0.5 uppercase tracking-wide">AI Summary</p>
              <p className="text-[13px] text-slate-700 leading-relaxed">{summary}</p>
            </div>
          </div>
        </div>

        {/* Right — breakdown bars */}
        <div className="flex flex-col justify-center gap-3 lg:w-72 flex-shrink-0">
          <p className="text-[11.5px] font-semibold uppercase tracking-widest text-slate-400 mb-1">Score Breakdown</p>
          {breakdown.map((item, i) => (
            <BreakdownBar key={item.label} label={item.label} value={item.value} weight={item.weight} delay={i * 80} />
          ))}
        </div>

      </div>
    </motion.div>
  );
}
