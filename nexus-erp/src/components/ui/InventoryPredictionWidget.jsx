import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
} from 'recharts';
import {
  AlertTriangle, TrendingDown, Package, ShoppingCart,
  Calendar, ChevronDown, ChevronUp, Zap, ArrowRight,
} from 'lucide-react';
import { predictInventory, getRiskColor } from '../../lib/inventoryPrediction';

// ── Risk meter ────────────────────────────────────────────────────────────────
function RiskMeter({ risk }) {
  const levels = ['low', 'medium', 'high', 'critical'];
  const idx = levels.indexOf(risk);
  const c = getRiskColor(risk);
  return (
    <div className="flex items-center gap-1.5">
      {levels.map((l, i) => (
        <div
          key={l}
          className="h-2 flex-1 rounded-full transition-all"
          style={{
            background: i <= idx ? getRiskColor(l).bar : '#e2e8f0',
            opacity: i <= idx ? 1 : 0.4,
          }}
        />
      ))}
      <span className={`ml-1 text-[11px] font-bold uppercase tracking-wide ${c.text}`}>{risk}</span>
    </div>
  );
}

// ── Forecast tooltip ──────────────────────────────────────────────────────────
function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white px-2.5 py-2 rounded-lg text-[11px] shadow-xl">
      <p className="text-white/60 mb-0.5">Day {label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

// ── Single product prediction card ───────────────────────────────────────────
function PredictionCard({ prediction, onCreatePO }) {
  const [expanded, setExpanded] = useState(false);
  const { product, dailyUsage, daysUntilStockOut, riskLevel, recommendedQty,
    reorderDate, forecast, reorderPoint, pendingPO } = prediction;
  const c = getRiskColor(riskLevel);

  const stockPct = Math.min(100, product.stock > 0 ? Math.round((product.stock / (product.minStock * 3)) * 100) : 0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border overflow-hidden ${c.bg} ${c.border}`}
      style={{ boxShadow: `0 2px 8px ${getRiskColor(riskLevel).bar}22` }}
    >
      {/* Header */}
      <div className="p-3.5">
        <div className="flex items-start gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${c.bg} border ${c.border}`}>
            <Package size={14} className={c.text} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-[13px] font-semibold text-slate-800 truncate">{product.name}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${c.badge}`}>
                {riskLevel === 'critical' ? '⚠ CRITICAL' : riskLevel === 'high' ? '↑ HIGH' : riskLevel === 'medium' ? '~ MEDIUM' : '✓ LOW'} RISK
              </span>
            </div>
            <p className="text-[11.5px] text-slate-500 font-mono">{product.sku}</p>
          </div>
        </div>

        {/* Key metrics row */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="text-center">
            <p className={`text-[18px] font-black leading-none ${daysUntilStockOut <= 7 ? c.text : 'text-slate-700'}`} style={{ fontFamily: 'Manrope, sans-serif' }}>
              {daysUntilStockOut === 0 ? 'Now' : `${daysUntilStockOut}d`}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Stock-Out In</p>
          </div>
          <div className="text-center">
            <p className="text-[18px] font-black text-slate-700 leading-none" style={{ fontFamily: 'Manrope, sans-serif' }}>{product.stock}</p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Units Left</p>
          </div>
          <div className="text-center">
            <p className="text-[18px] font-black text-slate-700 leading-none" style={{ fontFamily: 'Manrope, sans-serif' }}>{dailyUsage}</p>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Daily Usage</p>
          </div>
        </div>

        {/* Stock level bar */}
        <div className="mt-3">
          <div className="flex justify-between text-[10.5px] text-slate-400 mb-1">
            <span>Stock Level</span>
            <span>{product.stock} / {product.minStock * 3} units</span>
          </div>
          <div className="h-2 bg-white/60 rounded-full overflow-hidden border border-slate-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stockPct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: getRiskColor(riskLevel).bar }}
            />
          </div>
        </div>

        {/* Risk meter */}
        <div className="mt-3">
          <RiskMeter risk={riskLevel} />
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2 mt-3">
          {recommendedQty > 0 && (
            <button
              onClick={() => onCreatePO(prediction)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: getRiskColor(riskLevel).bar }}
            >
              <ShoppingCart size={12} /> Order {recommendedQty} units
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-medium text-slate-500 bg-white/60 border border-slate-200 hover:bg-white transition-all"
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {expanded ? 'Less' : 'Forecast'}
          </button>
        </div>
      </div>

      {/* Expanded forecast chart */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-white/40"
          >
            <div className="p-3.5 bg-white/50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11.5px] font-semibold text-slate-600">30-Day Stock Forecast</p>
                <div className="flex items-center gap-3 text-[10.5px] text-slate-400">
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-indigo-500 inline-block rounded" /> Stock</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-red-400 inline-block rounded border-dashed border" /> Reorder pt.</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={130}>
                <AreaChart data={forecast} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id={`fg-${product.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="2 2" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={4} />
                  <YAxis tick={{ fontSize: 9.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ForecastTooltip />} />
                  <ReferenceLine y={reorderPoint} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="stock" name="Stock" stroke="#6366f1" strokeWidth={2}
                    fill={`url(#fg-${product.id})`} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
                <span className="flex items-center gap-1"><Calendar size={11} /> Reorder by: <strong className={c.text}>{reorderDate}</strong></span>
                {pendingPO > 0 && <span className="flex items-center gap-1 text-indigo-500"><ArrowRight size={11} /> {pendingPO} units on order</span>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Main widget ───────────────────────────────────────────────────────────────
export default function InventoryPredictionWidget({ data, compact = false, onNavigateToPurchase }) {
  const [sortBy, setSortBy] = useState('risk');
  const predictions = predictInventory(data);

  const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sorted = [...predictions].sort((a, b) => {
    if (sortBy === 'risk') return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
    if (sortBy === 'days') return a.daysUntilStockOut - b.daysUntilStockOut;
    return b.product.stock - a.product.stock;
  });

  const critical = predictions.filter((p) => p.riskLevel === 'critical').length;
  const high     = predictions.filter((p) => p.riskLevel === 'high').length;
  const at_risk  = critical + high;

  const handleCreatePO = (prediction) => {
    if (onNavigateToPurchase) onNavigateToPurchase(prediction);
  };

  const display = compact ? sorted.filter((p) => ['critical', 'high'].includes(p.riskLevel)).slice(0, 3) : sorted;

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-100 overflow-hidden"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 24px rgba(0,0,0,0.06)' }}>

      {/* Header */}
      <div className="flex-shrink-0 px-4 pt-4 pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-200">
              <TrendingDown size={14} className="text-white" />
            </div>
            <div>
              <p className="text-[13.5px] font-bold text-slate-800 leading-none" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Inventory Prediction
              </p>
              <p className="text-[10.5px] text-slate-400 mt-0.5">AI stock-out forecast</p>
            </div>
          </div>
          {at_risk > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200">
              <AlertTriangle size={10} /> {at_risk} at risk
            </span>
          )}
        </div>

        {/* Summary pills */}
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          {[
            { label: 'Critical', count: critical, color: 'bg-red-50 text-red-600 border-red-200' },
            { label: 'High',     count: high,     color: 'bg-orange-50 text-orange-600 border-orange-200' },
            { label: 'Medium',   count: predictions.filter((p) => p.riskLevel === 'medium').length, color: 'bg-amber-50 text-amber-600 border-amber-200' },
            { label: 'Low',      count: predictions.filter((p) => p.riskLevel === 'low').length,    color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
          ].map(({ label, count, color }) => count > 0 && (
            <span key={label} className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-lg border ${color}`}>
              {count} {label}
            </span>
          ))}
        </div>

        {/* Sort control */}
        {!compact && (
          <div className="flex gap-1">
            {[['risk', 'By Risk'], ['days', 'By Days'], ['stock', 'By Stock']].map(([val, lbl]) => (
              <button key={val} onClick={() => setSortBy(val)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all ${sortBy === val ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                {lbl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cards list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2.5">
        {display.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
            <Zap size={24} className="text-emerald-400" />
            <p className="text-[13px] font-medium text-emerald-600">All stock levels healthy</p>
          </div>
        ) : (
          display.map((pred, i) => (
            <PredictionCard key={pred.product.id} prediction={pred} onCreatePO={handleCreatePO} />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[10.5px] text-slate-400">Based on current demand velocity</span>
        <span className="flex items-center gap-1 text-[10.5px] text-indigo-500 font-semibold">
          <Zap size={9} /> AI Powered
        </span>
      </div>
    </div>
  );
}
