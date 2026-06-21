const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');
const generateNumber = require('../utils/generateNumber');
const { recordStockMovement, updateProductStatus } = require('../utils/stockHelpers');

async function fetchOrderWithItems(id) {
  const [orders] = await db.query('SELECT * FROM purchase_orders WHERE id = ?', [id]);
  if (!orders[0]) return null;
  const [items] = await db.query('SELECT * FROM purchase_order_items WHERE purchase_order_id = ?', [id]);
  return { ...orders[0], items };
}

async function fetchAllWithItems() {
  const [orders] = await db.query('SELECT * FROM purchase_orders ORDER BY created_at DESC');
  const result = [];
  for (const o of orders) {
    const [items] = await db.query('SELECT * FROM purchase_order_items WHERE purchase_order_id = ?', [o.id]);
    result.push({ ...o, items });
  }
  return result;
}

const getPurchaseOrders = async (req, res) => {
  try {
    res.json(await fetchAllWithItems());
  } catch (err) {
    console.error('getPurchaseOrders:', err);
    res.status(500).json({ message: 'Failed to fetch purchase orders' });
  }
};

const getPurchaseOrderById = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    res.json(order);
  } catch (err) {
    console.error('getPurchaseOrderById:', err);
    res.status(500).json({ message: 'Failed to fetch purchase order' });
  }
};

const createPurchaseOrder = async (req, res) => {
  try {
    const { vendor, responsible_person = '', due_date, items = [] } = req.body;
    if (!vendor || !items.length) {
      return res.status(400).json({ message: 'Vendor and at least one item are required' });
    }

    const id = `PO-${Date.now().toString(36).toUpperCase()}`;
    const po_number = await generateNumber(db, 'purchase_orders', 'po_number', 'PO');
    const total = items.reduce((s, i) => s + Number(i.subtotal || i.ordered_qty * i.cost_price), 0);

    await db.query(
      `INSERT INTO purchase_orders (id, po_number, vendor, responsible_person, total, due_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, 'DRAFT', ?)`,
      [id, po_number, vendor, responsible_person, total, due_date || null, req.user.id]
    );

    for (const item of items) {
      const subtotal = Number(item.subtotal || item.ordered_qty * item.cost_price);
      await db.query(
        `INSERT INTO purchase_order_items (purchase_order_id, product_id, product_name, ordered_qty, received_qty, cost_price, subtotal)
         VALUES (?, ?, ?, ?, 0, ?, ?)`,
        [id, item.product_id, item.product_name || '', item.ordered_qty, item.cost_price, subtotal]
      );
    }

    await createAuditLog({ userId: req.user.id, moduleName: 'purchase', action: 'Created',
      details: `Created purchase order ${po_number}`, referenceId: id });

    res.status(201).json(await fetchOrderWithItems(id));
  } catch (err) {
    console.error('createPurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to create purchase order' });
  }
};

const updatePurchaseOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be edited' });

    const { vendor, responsible_person, due_date, items } = req.body;
    if (items) {
      const total = items.reduce((s, i) => s + Number(i.subtotal || i.ordered_qty * i.cost_price), 0);
      await db.query(
        'UPDATE purchase_orders SET vendor=COALESCE(?, vendor), responsible_person=COALESCE(?, responsible_person), due_date=COALESCE(?, due_date), total=? WHERE id=?',
        [vendor, responsible_person, due_date, total, req.params.id]
      );
      await db.query('DELETE FROM purchase_order_items WHERE purchase_order_id = ?', [req.params.id]);
      for (const item of items) {
        const subtotal = Number(item.subtotal || item.ordered_qty * item.cost_price);
        await db.query(
          `INSERT INTO purchase_order_items (purchase_order_id, product_id, product_name, ordered_qty, received_qty, cost_price, subtotal)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [req.params.id, item.product_id, item.product_name, item.ordered_qty, item.received_qty || 0, item.cost_price, subtotal]
        );
      }
    } else {
      await db.query(
        'UPDATE purchase_orders SET vendor=COALESCE(?, vendor), responsible_person=COALESCE(?, responsible_person), due_date=COALESCE(?, due_date) WHERE id=?',
        [vendor, responsible_person, due_date, req.params.id]
      );
    }

    res.json(await fetchOrderWithItems(req.params.id));
  } catch (err) {
    console.error('updatePurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to update purchase order' });
  }
};

const deletePurchaseOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be deleted' });

    await db.query('DELETE FROM purchase_orders WHERE id = ?', [req.params.id]);
    res.json({ message: 'Purchase order deleted' });
  } catch (err) {
    console.error('deletePurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to delete purchase order' });
  }
};

const confirmPurchaseOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be confirmed' });

    await db.query("UPDATE purchase_orders SET status = 'CONFIRMED' WHERE id = ?", [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'purchase', action: 'Confirmed',
      details: `Purchase order ${order.po_number} confirmed`, referenceId: req.params.id });

    res.json(await fetchOrderWithItems(req.params.id));
  } catch (err) {
    console.error('confirmPurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to confirm purchase order' });
  }
};

const receivePurchaseOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM purchase_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Purchase order not found' }); }
    if (!['CONFIRMED', 'PARTIALLY_RECEIVED'].includes(order.status)) {
      await conn.rollback();
      return res.status(400).json({ message: 'Order must be confirmed to receive' });
    }

    const [items] = await conn.query('SELECT * FROM purchase_order_items WHERE purchase_order_id = ?', [orderId]);
    let allReceived = true;

    for (const item of items) {
      const remaining = item.ordered_qty - item.received_qty;
      if (remaining <= 0) continue;

      if (item.product_id) {
        const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
        const product = prods[0];
        if (product) {
          const before = product.on_hand_qty;
          const newOnHand = before + remaining;
          await conn.query('UPDATE products SET on_hand_qty = ? WHERE id = ?', [newOnHand, product.id]);
          await updateProductStatus(conn, product.id);
          await recordStockMovement(conn, {
            productId: product.id, movementType: 'IN', quantity: remaining,
            referenceType: 'purchase_order', referenceId: orderId,
            beforeQty: before, afterQty: newOnHand, createdBy: req.user.id,
          });
        }
      }

      await conn.query('UPDATE purchase_order_items SET received_qty = ordered_qty WHERE id = ?', [item.id]);
      if (item.received_qty + remaining < item.ordered_qty) allReceived = false;
    }

    const newStatus = allReceived ? 'RECEIVED' : 'PARTIALLY_RECEIVED';
    await conn.query('UPDATE purchase_orders SET status = ? WHERE id = ?', [newStatus, orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'purchase', action: 'Received',
      details: `Purchase order ${order.po_number} received (${newStatus})`, referenceId: orderId });

    res.json(await fetchOrderWithItems(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('receivePurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to receive purchase order' });
  } finally {
    conn.release();
  }
};

const cancelPurchaseOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Purchase order not found' });
    if (order.status === 'RECEIVED') return res.status(400).json({ message: 'Received orders cannot be cancelled' });

    await db.query("UPDATE purchase_orders SET status = 'CANCELLED' WHERE id = ?", [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'purchase', action: 'Cancelled',
      details: `Purchase order ${order.po_number} cancelled`, referenceId: req.params.id });

    res.json(await fetchOrderWithItems(req.params.id));
  } catch (err) {
    console.error('cancelPurchaseOrder:', err);
    res.status(500).json({ message: 'Failed to cancel purchase order' });
  }
};

module.exports = {
  getPurchaseOrders, getPurchaseOrderById, createPurchaseOrder, updatePurchaseOrder,
  deletePurchaseOrder, confirmPurchaseOrder, receivePurchaseOrder, cancelPurchaseOrder,
};
