const db = require('../config/db');
const generateNumber = require('./generateNumber');

async function createNotification({ userId, title, message, type = 'info' }) {
  try {
    const id = `NTF-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      'INSERT INTO notifications (id, user_id, title, message, type, is_read) VALUES (?, ?, ?, ?, ?, 0)',
      [id, userId || null, title, message, type]
    );
  } catch (err) {
    console.error('[Notification] Failed:', err.message);
  }
}

async function recordStockMovement(conn, {
  productId, movementType, quantity, referenceType, referenceId, beforeQty, afterQty, createdBy,
}) {
  const q = conn || db;
  const id = `SM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  await q.query(
    `INSERT INTO stock_movements (id, product_id, movement_type, quantity, reference_type, reference_id, before_qty, after_qty, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, productId, movementType, quantity, referenceType, referenceId, beforeQty, afterQty, createdBy || null]
  );
}

function calcProductStatus(onHand, reorderLevel, currentStatus) {
  if (currentStatus === 'ARCHIVED') return 'ARCHIVED';
  if (onHand <= reorderLevel) return 'LOW_STOCK';
  return 'ACTIVE';
}

async function updateProductStatus(conn, productId) {
  const q = conn || db;
  const [rows] = await q.query('SELECT on_hand_qty, reorder_level, status FROM products WHERE id = ?', [productId]);
  if (!rows[0]) return;
  const status = calcProductStatus(rows[0].on_hand_qty, rows[0].reorder_level, rows[0].status);
  await q.query('UPDATE products SET status = ? WHERE id = ?', [status, productId]);
}

async function autoCreatePurchaseOrder(conn, { product, qty, salesOrderId, userId }) {
  const poNumber = await generateNumber(conn || db, 'purchase_orders', 'po_number', 'PO');
  const poId = `PO-${Date.now().toString(36).toUpperCase()}`;
  const subtotal = qty * Number(product.cost_price);
  await conn.query(
    `INSERT INTO purchase_orders (id, po_number, vendor, responsible_person, total, status, auto_created_from_sales_order, created_by)
     VALUES (?, ?, ?, ?, ?, 'DRAFT', ?, ?)`,
    [poId, poNumber, product.vendor || 'Auto Vendor', userId, subtotal, salesOrderId, userId]
  );
  await conn.query(
    `INSERT INTO purchase_order_items (purchase_order_id, product_id, product_name, ordered_qty, received_qty, cost_price, subtotal)
     VALUES (?, ?, ?, ?, 0, ?, ?)`,
    [poId, product.id, product.product_name, qty, product.cost_price, subtotal]
  );
  return poId;
}

async function autoCreateManufacturingOrder(conn, { product, qty, salesOrderId, userId }) {
  const moNumber = await generateNumber(conn || db, 'manufacturing_orders', 'mo_number', 'MO');
  const moId = `MO-${Date.now().toString(36).toUpperCase()}`;
  await conn.query(
    `INSERT INTO manufacturing_orders (id, mo_number, product_id, product_name, quantity, finished_qty, bom_id, responsible_person, status, auto_created_from_sales_order, created_by)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, 'DRAFT', ?, ?)`,
    [moId, moNumber, product.id, product.product_name, qty, product.bom_id, userId, salesOrderId, userId]
  );
  return moId;
}

module.exports = {
  createNotification,
  recordStockMovement,
  calcProductStatus,
  updateProductStatus,
  autoCreatePurchaseOrder,
  autoCreateManufacturingOrder,
};
