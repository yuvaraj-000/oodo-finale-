const db = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    const [[{ totalProducts }]] = await db.query('SELECT COUNT(*) AS totalProducts FROM products WHERE status != "ARCHIVED"');
    const [[{ lowStockItems }]] = await db.query("SELECT COUNT(*) AS lowStockItems FROM products WHERE status = 'LOW_STOCK'");
    const [[{ pendingDeliveries }]] = await db.query(
      "SELECT COUNT(*) AS pendingDeliveries FROM sales_orders WHERE status IN ('CONFIRMED','PARTIALLY_DELIVERED')"
    );

    const [salesRows] = await db.query('SELECT status, COUNT(*) AS cnt FROM sales_orders GROUP BY status');
    const [purchaseRows] = await db.query('SELECT status, COUNT(*) AS cnt FROM purchase_orders GROUP BY status');
    const [mfgRows] = await db.query('SELECT status, COUNT(*) AS cnt FROM manufacturing_orders GROUP BY status');

    const toCounts = (rows) => rows.reduce((acc, r) => { acc[r.status] = r.cnt; return acc; }, {});

    const [[{ inventoryValue }]] = await db.query(
      'SELECT COALESCE(SUM(on_hand_qty * cost_price), 0) AS inventoryValue FROM products WHERE status != "ARCHIVED"'
    );

    const [recentAuditLogs] = await db.query(
      `SELECT al.*, u.name AS user_name FROM audit_logs al
       LEFT JOIN users u ON u.id = al.user_id ORDER BY al.created_at DESC LIMIT 10`
    );

    const totalOrders = salesRows.reduce((s, r) => s + r.cnt, 0);
    const delivered = salesRows.find((r) => r.status === 'DELIVERED')?.cnt || 0;
    const completedMfg = mfgRows.find((r) => r.status === 'COMPLETED')?.cnt || 0;
    const totalMfg = mfgRows.reduce((s, r) => s + r.cnt, 0);
    const stockHealth = totalProducts > 0 ? Math.round(((totalProducts - lowStockItems) / totalProducts) * 100) : 100;
    const deliveryRate = totalOrders > 0 ? Math.round((delivered / totalOrders) * 100) : 100;
    const mfgRate = totalMfg > 0 ? Math.round((completedMfg / totalMfg) * 100) : 100;
    const erpHealthScore = Math.round((stockHealth + deliveryRate + mfgRate) / 3);

    res.json({
      totalProducts,
      lowStockItems,
      pendingDeliveries,
      salesOrderCounts: toCounts(salesRows),
      purchaseOrderCounts: toCounts(purchaseRows),
      manufacturingOrderCounts: toCounts(mfgRows),
      inventoryValue: Number(inventoryValue),
      recentAuditLogs,
      erpHealthScore,
    });
  } catch (err) {
    console.error('getDashboard:', err);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
};

module.exports = { getDashboard };
