// ── Inventory Prediction Engine ───────────────────────────────────────────────
// Derives daily consumption from sales orders and manufacturing orders,
// then projects stock-out dates, reorder quantities, and risk levels.

const LEAD_TIME_DAYS = 7;   // assumed supplier lead time
const SAFETY_STOCK_MULT = 1.5; // safety buffer multiplier

export function predictInventory(data) {
  const { products, salesOrders, manufacturingOrders, purchaseOrders } = data;

  return products.map((product) => {
    // ── Demand from sales orders ──────────────────────────────
    const salesDemand = salesOrders
      .filter((o) => o.productId === product.id && ['Confirmed', 'Partially Delivered', 'Draft'].includes(o.status))
      .reduce((s, o) => s + (o.orderedQty - (o.deliveredQty || 0)), 0);

    // ── Demand from manufacturing (as a component consumer) ───
    const mfgDemand = manufacturingOrders
      .filter((o) => o.productId === product.id && ['In Progress', 'Confirmed'].includes(o.status))
      .reduce((s, o) => s + (o.quantity - o.completed), 0);

    const totalDemand = salesDemand + mfgDemand;

    // ── Daily consumption rate (assume 30-day horizon) ────────
    const dailyUsage = Math.max(1, Math.round(totalDemand / 30));

    // ── Days until stock-out ──────────────────────────────────
    const daysUntilStockOut = product.stock > 0
      ? Math.floor(product.stock / dailyUsage)
      : 0;

    // ── Risk level ────────────────────────────────────────────
    let riskLevel;
    if (daysUntilStockOut <= 0)          riskLevel = 'critical';
    else if (daysUntilStockOut <= 7)     riskLevel = 'high';
    else if (daysUntilStockOut <= 14)    riskLevel = 'medium';
    else                                  riskLevel = 'low';

    // ── Recommended order quantity ────────────────────────────
    const reorderPoint = dailyUsage * (LEAD_TIME_DAYS + 3);
    const recommendedQty = product.stock <= reorderPoint
      ? Math.ceil(dailyUsage * 30 * SAFETY_STOCK_MULT)
      : 0;

    // ── Reorder date ──────────────────────────────────────────
    const reorderDate = new Date();
    reorderDate.setDate(reorderDate.getDate() + Math.max(0, daysUntilStockOut - LEAD_TIME_DAYS));

    // ── Forecast series (30 days) ─────────────────────────────
    const forecast = Array.from({ length: 30 }, (_, i) => ({
      day: i + 1,
      stock: Math.max(0, product.stock - dailyUsage * (i + 1)),
      reorderPoint,
    }));

    // ── Pending PO qty ────────────────────────────────────────
    const pendingPO = purchaseOrders
      .filter((o) => o.status !== 'Received')
      .reduce((s, o) => s + (o.orderedQty - (o.receivedQty || 0)), 0);

    return {
      product,
      dailyUsage,
      daysUntilStockOut,
      riskLevel,
      recommendedQty,
      reorderDate: reorderDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      forecast,
      reorderPoint,
      pendingPO,
      salesDemand,
      mfgDemand,
    };
  });
}

export function getRiskColor(risk) {
  return {
    critical: { text: 'text-red-600',     bg: 'bg-red-50',     border: 'border-red-200',    badge: 'bg-red-100 text-red-700',     bar: '#ef4444' },
    high:     { text: 'text-orange-600',  bg: 'bg-orange-50',  border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700',bar: '#f97316' },
    medium:   { text: 'text-amber-600',   bg: 'bg-amber-50',   border: 'border-amber-200',  badge: 'bg-amber-100 text-amber-700',  bar: '#f59e0b' },
    low:      { text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200',badge: 'bg-emerald-100 text-emerald-700',bar: '#10b981' },
  }[risk] || {};
}
