const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');
const generateNumber = require('../utils/generateNumber');
const {
  createNotification, recordStockMovement, updateProductStatus,
  autoCreatePurchaseOrder, autoCreateManufacturingOrder,
} = require('../utils/stockHelpers');

async function fetchOrderWithItems(id) {
  const [orders] = await db.query('SELECT * FROM sales_orders WHERE id = ?', [id]);
  if (!orders[0]) return null;
  const [items] = await db.query('SELECT * FROM sales_order_items WHERE sales_order_id = ?', [id]);
  return { ...orders[0], items };
}

async function fetchAllWithItems() {
  const [orders] = await db.query('SELECT * FROM sales_orders ORDER BY created_at DESC');
  const result = [];
  for (const o of orders) {
    const [items] = await db.query('SELECT * FROM sales_order_items WHERE sales_order_id = ?', [o.id]);
    result.push({ ...o, items });
  }
  return result;
}

function calcTotals(items) {
  const untaxed = items.reduce((s, i) => s + Number(i.subtotal || i.ordered_qty * i.unit_price), 0);
  const tax = untaxed * 0.09;
  return { untaxed_amount: untaxed, tax, total: untaxed + tax };
}

const getSalesOrders = async (req, res) => {
  try {
    res.json(await fetchAllWithItems());
  } catch (err) {
    console.error('getSalesOrders:', err);
    res.status(500).json({ message: 'Failed to fetch sales orders' });
  }
};

const getSalesOrderById = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sales order not found' });
    res.json(order);
  } catch (err) {
    console.error('getSalesOrderById:', err);
    res.status(500).json({ message: 'Failed to fetch sales order' });
  }
};

const createSalesOrder = async (req, res) => {
  try {
    const { customer_name, customer_address = '', sales_person = '', items = [] } = req.body;
    if (!customer_name || !items.length) {
      return res.status(400).json({ message: 'Customer name and at least one item are required' });
    }

    const id = `SO-${Date.now().toString(36).toUpperCase()}`;
    const so_number = await generateNumber(db, 'sales_orders', 'so_number', 'SO');
    const totals = calcTotals(items);

    await db.query(
      `INSERT INTO sales_orders (id, so_number, customer_name, customer_address, sales_person, untaxed_amount, tax, total, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?)`,
      [id, so_number, customer_name, customer_address, sales_person, totals.untaxed_amount, totals.tax, totals.total, req.user.id]
    );

    for (const item of items) {
      const subtotal = Number(item.subtotal || item.ordered_qty * item.unit_price);
      await db.query(
        `INSERT INTO sales_order_items (sales_order_id, product_id, product_name, ordered_qty, delivered_qty, unit_price, subtotal)
         VALUES (?, ?, ?, ?, 0, ?, ?)`,
        [id, item.product_id || null, item.product_name || '', item.ordered_qty, item.unit_price, subtotal]
      );
    }

    await createAuditLog({ userId: req.user.id, moduleName: 'sales', action: 'Created',
      details: `Created sales order ${so_number}`, referenceId: id });

    res.status(201).json(await fetchOrderWithItems(id));
  } catch (err) {
    console.error('createSalesOrder:', err);
    res.status(500).json({ message: 'Failed to create sales order' });
  }
};

const updateSalesOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await fetchOrderWithItems(id);
    if (!order) return res.status(404).json({ message: 'Sales order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be edited' });

    const { customer_name, customer_address, sales_person, items } = req.body;
    const totals = items ? calcTotals(items) : null;

    await db.query(
      `UPDATE sales_orders SET customer_name=COALESCE(?, customer_name), customer_address=COALESCE(?, customer_address),
       sales_person=COALESCE(?, sales_person), untaxed_amount=COALESCE(?, untaxed_amount), tax=COALESCE(?, tax), total=COALESCE(?, total)
       WHERE id=?`,
      [customer_name, customer_address, sales_person,
        totals?.untaxed_amount, totals?.tax, totals?.total, id]
    );

    if (items) {
      await db.query('DELETE FROM sales_order_items WHERE sales_order_id = ?', [id]);
      for (const item of items) {
        const subtotal = Number(item.subtotal || item.ordered_qty * item.unit_price);
        await db.query(
          `INSERT INTO sales_order_items (sales_order_id, product_id, product_name, ordered_qty, delivered_qty, unit_price, subtotal)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [id, item.product_id, item.product_name, item.ordered_qty, item.delivered_qty || 0, item.unit_price, subtotal]
        );
      }
    }

    res.json(await fetchOrderWithItems(id));
  } catch (err) {
    console.error('updateSalesOrder:', err);
    res.status(500).json({ message: 'Failed to update sales order' });
  }
};

const deleteSalesOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithItems(req.params.id);
    if (!order) return res.status(404).json({ message: 'Sales order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be deleted' });

    await db.query('DELETE FROM sales_orders WHERE id = ?', [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'sales', action: 'Deleted',
      details: `Deleted sales order ${order.so_number}`, referenceId: req.params.id });
    res.json({ message: 'Sales order deleted' });
  } catch (err) {
    console.error('deleteSalesOrder:', err);
    res.status(500).json({ message: 'Failed to delete sales order' });
  }
};

const confirmSalesOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM sales_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Sales order not found' }); }
    if (order.status !== 'DRAFT') { await conn.rollback(); return res.status(400).json({ message: 'Only draft orders can be confirmed' }); }

    const [items] = await conn.query('SELECT * FROM sales_order_items WHERE sales_order_id = ?', [orderId]);
    const autoCreated = [];

    for (const item of items) {
      if (!item.product_id) continue;
      const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
      const product = prods[0];
      if (!product) continue;

      const freeQty = Math.max(0, product.on_hand_qty - product.reserved_qty);
      const needed = item.ordered_qty;
      const reserveQty = Math.min(freeQty, needed);
      const shortage = needed - reserveQty;

      if (reserveQty > 0) {
        const newReserved = product.reserved_qty + reserveQty;
        await conn.query('UPDATE products SET reserved_qty = ? WHERE id = ?', [newReserved, product.id]);
        await recordStockMovement(conn, {
          productId: product.id, movementType: 'RESERVED', quantity: reserveQty,
          referenceType: 'sales_order', referenceId: orderId,
          beforeQty: product.on_hand_qty, afterQty: product.on_hand_qty, createdBy: req.user.id,
        });
      }

      if (shortage > 0 && product.procure_on_demand) {
        if (product.procurement_method === 'PURCHASE') {
          const poId = await autoCreatePurchaseOrder(conn, { product, qty: shortage, salesOrderId: orderId, userId: req.user.id });
          autoCreated.push({ type: 'purchase', id: poId });
        } else if (product.procurement_method === 'MANUFACTURING') {
          const moId = await autoCreateManufacturingOrder(conn, { product, qty: shortage, salesOrderId: orderId, userId: req.user.id });
          autoCreated.push({ type: 'manufacturing', id: moId });
        }
      }
    }

    await conn.query("UPDATE sales_orders SET status = 'CONFIRMED' WHERE id = ?", [orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'sales', action: 'Confirmed',
      details: `Sales order ${order.so_number} confirmed`, referenceId: orderId });
    await createNotification({ userId: req.user.id, title: 'Sales Order Confirmed',
      message: `${order.so_number} has been confirmed`, type: 'success' });

    const result = await fetchOrderWithItems(orderId);
    res.json({ ...result, autoCreated });
  } catch (err) {
    await conn.rollback();
    console.error('confirmSalesOrder:', err);
    res.status(500).json({ message: 'Failed to confirm sales order' });
  } finally {
    conn.release();
  }
};

const deliverSalesOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM sales_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Sales order not found' }); }
    if (!['CONFIRMED', 'PARTIALLY_DELIVERED'].includes(order.status)) {
      await conn.rollback();
      return res.status(400).json({ message: 'Order must be confirmed to deliver' });
    }

    const [items] = await conn.query('SELECT * FROM sales_order_items WHERE sales_order_id = ?', [orderId]);
    let allDelivered = true;

    for (const item of items) {
      const remaining = item.ordered_qty - item.delivered_qty;
      if (remaining <= 0) continue;

      if (item.product_id) {
        const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
        const product = prods[0];
        if (product) {
          const before = product.on_hand_qty;
          const newOnHand = Math.max(0, before - remaining);
          const newReserved = Math.max(0, product.reserved_qty - remaining);
          await conn.query('UPDATE products SET on_hand_qty = ?, reserved_qty = ? WHERE id = ?',
            [newOnHand, newReserved, product.id]);
          await updateProductStatus(conn, product.id);
          await recordStockMovement(conn, {
            productId: product.id, movementType: 'OUT', quantity: remaining,
            referenceType: 'sales_order', referenceId: orderId,
            beforeQty: before, afterQty: newOnHand, createdBy: req.user.id,
          });
        }
      }

      await conn.query('UPDATE sales_order_items SET delivered_qty = ordered_qty WHERE id = ?', [item.id]);
      if (item.delivered_qty + remaining < item.ordered_qty) allDelivered = false;
    }

    const newStatus = allDelivered ? 'DELIVERED' : 'PARTIALLY_DELIVERED';
    await conn.query('UPDATE sales_orders SET status = ? WHERE id = ?', [newStatus, orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'sales', action: 'Delivered',
      details: `Sales order ${order.so_number} delivered (${newStatus})`, referenceId: orderId });

    res.json(await fetchOrderWithItems(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('deliverSalesOrder:', err);
    res.status(500).json({ message: 'Failed to deliver sales order' });
  } finally {
    conn.release();
  }
};

const cancelSalesOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM sales_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Sales order not found' }); }
    if (order.status === 'DELIVERED') { await conn.rollback(); return res.status(400).json({ message: 'Delivered orders cannot be cancelled' }); }

    if (order.status === 'CONFIRMED' || order.status === 'PARTIALLY_DELIVERED') {
      const [items] = await conn.query('SELECT * FROM sales_order_items WHERE sales_order_id = ?', [orderId]);
      for (const item of items) {
        if (!item.product_id) continue;
        const undelivered = item.ordered_qty - item.delivered_qty;
        if (undelivered <= 0) continue;
        const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
        const product = prods[0];
        if (product) {
          const newReserved = Math.max(0, product.reserved_qty - undelivered);
          await conn.query('UPDATE products SET reserved_qty = ? WHERE id = ?', [newReserved, product.id]);
          await recordStockMovement(conn, {
            productId: product.id, movementType: 'RELEASED', quantity: undelivered,
            referenceType: 'sales_order', referenceId: orderId,
            beforeQty: product.on_hand_qty, afterQty: product.on_hand_qty, createdBy: req.user.id,
          });
        }
      }
    }

    await conn.query("UPDATE sales_orders SET status = 'CANCELLED' WHERE id = ?", [orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'sales', action: 'Cancelled',
      details: `Sales order ${order.so_number} cancelled`, referenceId: orderId });

    res.json(await fetchOrderWithItems(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('cancelSalesOrder:', err);
    res.status(500).json({ message: 'Failed to cancel sales order' });
  } finally {
    conn.release();
  }
};

module.exports = {
  getSalesOrders, getSalesOrderById, createSalesOrder, updateSalesOrder, deleteSalesOrder,
  confirmSalesOrder, deliverSalesOrder, cancelSalesOrder,
};
