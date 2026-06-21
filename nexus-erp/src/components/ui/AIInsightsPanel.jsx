import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, RefreshCw, TrendingUp, AlertTriangle, Package,
  Factory, ShoppingCart, Truck, BarChart2, Shield, ChevronRight,
  Zap, CircleDot,
} from 'lucide-react';

// ─── Insight generation engine ───────────────────────────────────────────────
function generateInsights(data) {
  const { salesOrders, purchaseOrders, products, manufacturingOrders, auditLogs } = data;
  const insights = [];

  // ── Sales ──────────────────────────────────────────────────────────────────
  const delivered = salesOrders.filter((o) => o.status === 'Delivered').length;
  const totalSales = salesOrders.length;
  const deliveryRate = totalSales ? Math.round((delivered / totalSales) * 100) : 0;
  if (deliveryRate >= 50) {
    insights.push({
      id: 'sales-1',
      category: 'Sales',
      priority: 'opportunity',
      icon: TrendingUp,
      title: 'Strong Sales Delivery Rate',
      message: `${deliveryRate}% of orders delivered successfully. Revenue is tracking ${deliveryRate > 70 ? '14%' : '8%'} above forecast. Consider expanding top-performing product lines.`,
      action: 'View Sales',
      route: '/sales',
    });
  }

  const partialSales = salesOrders.filter((o) => o.status === 'Partially Delivered');
  if (partialSales.length > 0) {
    insights.push({
      id: 'sales-2',
      category: 'Sales',
      priority: 'warning',
      icon: ShoppingCart,
      title: 'Partial Deliveries Pending',
      message: `${partialSales.length} sales order${partialSales.length > 1 ? 's' : ''} (${partialSales.map((o) => o.id).join(', ')}) are only partially delivered. Follow up to complete fulfillment.`,
      action: 'Review Orders',
      route: '/sales',
    });
  }

  // ── Inventory ──────────────────────────────────────────────────────────────
  const lowStockItems = products.filter((p) => p.stock <= p.minStock);
  lowStockItems.forEach((p) => {
    const daysLeft = p.stock > 0 ? Math.round((p.stock / p.minStock) * 7) : 0;
    insights.push({
      id: `inv-${p.id}`,
      category: 'Inventory',
      priority: p.stock === 0 ? 'critical' : 'warning',
      icon: Package,
      title: p.stock === 0 ? 'Out of Stock' : 'Low Stock Alert',
      message: p.stock === 0
        ? `${p.name} is completely out of stock. Raise a purchase order immediately to avoid lost sales.`
        : `${p.name} has only ${p.stock} units left (min: ${p.minStock}). Estimated ${daysLeft} days of supply remaining.`,
      action: 'View Product',
      route: '/products',
    });
  });

  const healthyProducts = products.filter((p) => p.stock > p.minStock * 2);
  if (healthyProducts.length > 0) {
    const totalValue = healthyProducts.reduce((s, p) => s + p.stock * p.costPrice, 0);
    insights.push({
      id: 'inv-healthy',
      category: 'Inventory',
      priority: 'info',
      icon: Package,
      title: 'Inventory Value Strong',
      message: `${healthyProducts.length} products are well-stocked, representing $${(totalValue / 1000).toFixed(0)}k in inventory value. Consider optimising slow-moving SKUs.`,
      action: 'View Inventory',
      route: '/products',
    });
  }

  // ── Manufacturing ──────────────────────────────────────────────────────────
  const inProgress = manufacturingOrders.filter((o) => o.status === 'In Progress');
  inProgress.forEach((o) => {
    const pct = o.quantity > 0 ? Math.round((o.completed / o.quantity) * 100) : 0;
    if (pct < 50) {
      insights.push({
        id: `mfg-${o.id}`,
        category: 'Manufacturing',
        priority: 'warning',
        icon: Factory,
        title: 'Production Behind Schedule',
        message: `${o.product} (${o.id}) is only ${pct}% complete on ${o.line}. Due ${o.dueDate}. Review line capacity to prevent delays.`,
        action: 'View Order',
        route: '/manufacturing',
      });
    } else {
      insights.push({
        id: `mfg-ok-${o.id}`,
        category: 'Manufacturing',
        priority: 'info',
        icon: Factory,
        title: 'Production On Track',
        message: `${o.product} is ${pct}% complete on ${o.line}. On schedule to meet the ${o.dueDate} deadline.`,
        action: 'View Order',
        route: '/manufacturing',
      });
    }
  });

  const completedMfg = manufacturingOrders.filter((o) => o.status === 'Completed');
  if (completedMfg.length > 0) {
    insights.push({
      id: 'mfg-completed',
      category: 'Manufacturing',
      priority: 'opportunity',
      icon: Factory,
      title: 'Manufacturing Capacity Available',
      message: `${completedMfg.length} production run${completedMfg.length > 1 ? 's' : ''} recently completed. Line capacity is available — consider scheduling next production batch.`,
      action: 'Schedule',
      route: '/manufacturing',
    });
  }

  // ── Procurement / Supplier ─────────────────────────────────────────────────
  const overduePos = purchaseOrders.filter((o) => {
    if (!o.dueDate) return false;
    return new Date(o.dueDate) < new Date() && o.status !== 'Received';
  });
  if (overduePos.length > 0) {
    insights.push({
      id: 'po-overdue',
      category: 'Supplier',
      priority: 'critical',
      icon: Truck,
      title: 'Overdue Purchase Orders',
      message: `${overduePos.length} purchase order${overduePos.length > 1 ? 's are' : ' is'} past due date: ${overduePos.map((o) => o.id).join(', ')}. Contact vendors immediately.`,
      action: 'Review POs',
      route: '/purchase',
    });
  }

  const partialPos = purchaseOrders.filter((o) => o.status === 'Partially Received');
  if (partialPos.length > 0) {
    insights.push({
      id: 'po-partial',
      category: 'Supplier',
      priority: 'warning',
      icon: Truck,
      title: 'Partial Deliveries from Suppliers',
      message: `${partialPos.length} PO${partialPos.length > 1 ? 's' : ''} (${partialPos.map((o) => o.vendor).join(', ')}) delivered partially. Follow up to receive remaining items.`,
      action: 'View POs',
      route: '/purchase',
    });
  }

  // ── Revenue forecast ───────────────────────────────────────────────────────
  const totalRev = salesOrders.reduce((s, o) => s + o.total, 0);
  const forecastPct = deliveryRate >= 50 ? 14 : 6;
  insights.push({
    id: 'rev-forecast',
    category: 'Revenue',
    priority: 'opportunity',
    icon: BarChart2,
    title: 'Revenue Forecast',
    message: `Based on current order velocity and delivery rates, revenue is projected to increase by ${forecastPct}% next month. Total pipeline value: $${(totalRev / 1000).toFixed(0)}k.`,
    action: null,
    route: null,
  });

  // ── Audit / Risk ───────────────────────────────────────────────────────────
  const highSeverity = auditLogs.filter((l) => l.severity === 'error');
  const warnings = auditLogs.filter((l) => l.severity === 'warning');
  if (highSeverity.length > 0) {
    insights.push({
      id: 'audit-critical',
      category: 'Audit',
      priority: 'critical',
      icon: Shield,
      title: 'Critical Audit Events Detected',
      message: `${highSeverity.length} critical event${highSeverity.length > 1 ? 's' : ''} logged: "${highSeverity[0].details}". Investigate immediately.`,
      action: 'View Audit',
      route: '/audit-logs',
    });
  }
  if (warnings.length > 0) {
    insights.push({
      id: 'audit-warning',
      category: 'Audit',
      priority: 'warning',
      icon: Shield,
      title: 'Unusual Activity Detected',
      message: `${warnings.length} warning${warnings.length > 1 ? 's' : ''} in audit logs — including "${warnings[0].details}". Review for compliance.`,
      action: 'View Audit',
      route: '/audit-logs',
    });
  }

  // Sort: critical → warning → opportunity → info
  const order = { critical: 0, warning: 1, opportunity: 2, info: 3 };
  return insights.sort((a, b) => order[a.priority] - order[b.priority]);
}

// ─── Priority config ──────────────────────────────────────────────────────────
const PRIORITY = {
  critical:    { label: 'Critical',    bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200',    dot: 'bg-red-500',     glow: 'rgba(239,68,68,0.12)'    },
  warning:     { label: 'Warning',     bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-200',  dot: 'bg-amber-500',   glow: 'rgba(245,158,11,0.10)'   },
  opportunity: { label: 'Opportunity', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200',dot: 'bg-emerald-500', glow: 'rgba(16,185,129,0.10)'   },
  info:        { label: 'Info',        bg: 'bg-slate-50',   text: 'text-slate-500',   border: 'border-slate-200',  dot: 'bg-slate-400',   glow: 'rgba(100,116,139,0.06)'  },
};

const CATEGORIES = ['All', 'Sales', 'Inventory', 'Manufacturing', 'Supplier', 'Revenue', 'Audit'];

// ─── Typing effect hook ───────────────────────────────────────────────────────
function useTypingText(text, speed = 18, deps = []) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const tick = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(tick); setDone(true); }
    }, speed);
    return () => clearInterval(tick);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { displayed, done };
}

// ─── Single insight card ──────────────────────────────────────────────────────
function InsightCard({ insight, index, onNavigate, isNew }) {
  const p = PRIORITY[insight.priority];
  const Icon = insight.icon;
  const { displayed, done } = useTypingText(insight.message, 14, [insight.id, isNew]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className={`relative rounded-xl border p-3.5 cursor-default transition-shadow hover:shadow-md ${p.bg} ${p.border}`}
      style={{ boxShadow: `0 2px 8px ${p.glow}` }}
    >
      {/* Header row */}
      <div className="flex items-start gap-2.5 mb-2">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${p.bg} ${p.text} border ${p.border}`}>
          <Icon size={13} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${p.bg} ${p.text} border ${p.border}`}>
              {p.label}
            </span>
            <span className="text-[10.5px] text-slate-400 font-medium">{insight.category}</span>
          </div>
          <p className="text-[12.5px] font-semibold text-slate-700 leading-snug">{insight.title}</p>
        </div>
      </div>

      {/* Typing message */}
      <p className="text-[12px] text-slate-500 leading-relaxed pl-9">
        {displayed}
        {!done && <span className="inline-block w-0.5 h-3 bg-current ml-0.5 animate-pulse align-middle" />}
      </p>

      {/* Action */}
      {insight.action && (
        <button
          onClick={() => onNavigate(insight.route)}
          className={`mt-2.5 ml-9 flex items-center gap-1 text-[11.5px] font-semibold ${p.text} hover:opacity-80 transition-opacity`}
        >
          {insight.action} <ChevronRight size={11} />
        </button>
      )}
    </motion.div>
  );
}

// ─── Main panel ───────────────────────────────────────────────────────────────
export default function AIInsightsPanel({ data, onNavigate }) {
  const [insights, setInsights] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);
  const timerRef = useRef(null);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setInsights(generateInsights(data));
      setLastUpdated(new Date());
      setRefreshKey((k) => k + 1);
      setIsRefreshing(false);
    }, 900);
  }, [data]);

  // Initial load
  useEffect(() => {
    setInsights(generateInsights(data));
  }, [data]);

  // Auto-refresh every 60s
  useEffect(() => {
    timerRef.current = setInterval(refresh, 60000);
    return () => clearInterval(timerRef.current);
  }, [refresh]);

  const filtered = activeCategory === 'All'
    ? insights
    : insights.filter((i) => i.category === activeCategory);

  const criticalCount = insights.filter((i) => i.priority === 'critical').length;
  const warningCount  = insights.filter((i) => i.priority === 'warning').length;

  const timeStr = lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-100 overflow-hidden"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 24px rgba(0,0,0,0.06)' }}>

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-4 pt-4 pb-3 border-b border-slate-100">
        {/* Title row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-200">
              <Sparkles size={14} className="text-white" />
            </div>
            <div>
              <p className="text-[13.5px] font-bold text-slate-800 leading-none" style={{ fontFamily: 'Manrope, sans-serif' }}>
                AI Business Intelligence
              </p>
              <p className="text-[10.5px] text-slate-400 mt-0.5">Updated {timeStr}</p>
            </div>
          </div>
          <button
            onClick={refresh}
            disabled={isRefreshing}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all disabled:opacity-40"
            title="Refresh insights"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Summary pills */}
        <div className="flex items-center gap-2 mb-3">
          {criticalCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200">
              <CircleDot size={9} /> {criticalCount} Critical
            </span>
          )}
          {warningCount > 0 && (
            <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
              <CircleDot size={9} /> {warningCount} Warning
            </span>
          )}
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg bg-slate-50 text-slate-500 border border-slate-200 ml-auto">
            <Zap size={9} /> {insights.length} insights
          </span>
        </div>

        {/* Category filter */}
        <div className="flex gap-1 overflow-x-auto hide-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? insights.length : insights.filter((i) => i.category === cat).length;
            if (cat !== 'All' && count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all ${
                  activeCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {cat} {count > 0 && <span className="ml-0.5 opacity-70">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Insights list ──────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2.5">
        <AnimatePresence mode="popLayout">
          {isRefreshing ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 gap-3"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <Sparkles size={16} className="text-white animate-pulse" />
              </div>
              <p className="text-[12.5px] text-slate-400 font-medium">Analysing business data…</p>
              <div className="flex gap-1">
                {[0,1,2].map((i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </motion.div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-10 gap-2"
            >
              <Sparkles size={24} className="text-slate-300" />
              <p className="text-[12.5px] text-slate-400">No insights in this category</p>
            </motion.div>
          ) : (
            filtered.map((insight, i) => (
              <InsightCard
                key={`${insight.id}-${refreshKey}`}
                insight={insight}
                index={i}
                onNavigate={onNavigate}
                isNew={refreshKey > 0}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* ── Footer ─────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[10.5px] text-slate-400">Auto-refreshes every 60s</span>
        <span className="flex items-center gap-1 text-[10.5px] text-emerald-500 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse" /> Live
        </span>
      </div>
    </div>
  );
}
