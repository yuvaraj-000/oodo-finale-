const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');
const generateNumber = require('../utils/generateNumber');
const { recordStockMovement, updateProductStatus } = require('../utils/stockHelpers');

async function fetchOrderWithDetails(id) {
  const [orders] = await db.query('SELECT * FROM manufacturing_orders WHERE id = ?', [id]);
  if (!orders[0]) return null;
  const [components] = await db.query('SELECT * FROM manufacturing_components WHERE manufacturing_order_id = ?', [id]);
  const [operations] = await db.query('SELECT * FROM manufacturing_operations WHERE manufacturing_order_id = ? ORDER BY id', [id]);
  return { ...orders[0], components, operations };
}

async function fetchAllWithDetails() {
  const [orders] = await db.query('SELECT * FROM manufacturing_orders ORDER BY created_at DESC');
  const result = [];
  for (const o of orders) {
    const [components] = await db.query('SELECT * FROM manufacturing_components WHERE manufacturing_order_id = ?', [o.id]);
    const [operations] = await db.query('SELECT * FROM manufacturing_operations WHERE manufacturing_order_id = ?', [o.id]);
    result.push({ ...o, components, operations });
  }
  return result;
}

const getManufacturingOrders = async (req, res) => {
  try {
    res.json(await fetchAllWithDetails());
  } catch (err) {
    console.error('getManufacturingOrders:', err);
    res.status(500).json({ message: 'Failed to fetch manufacturing orders' });
  }
};

const getManufacturingOrderById = async (req, res) => {
  try {
    const order = await fetchOrderWithDetails(req.params.id);
    if (!order) return res.status(404).json({ message: 'Manufacturing order not found' });
    res.json(order);
  } catch (err) {
    console.error('getManufacturingOrderById:', err);
    res.status(500).json({ message: 'Failed to fetch manufacturing order' });
  }
};

const createManufacturingOrder = async (req, res) => {
  try {
    const { product_id, quantity, bom_id, responsible_person = '', production_line = '', due_date } = req.body;
    if (!product_id || !quantity) {
      return res.status(400).json({ message: 'Product and quantity are required' });
    }

    const [prods] = await db.query('SELECT * FROM products WHERE id = ?', [product_id]);
    if (!prods[0]) return res.status(404).json({ message: 'Product not found' });

    const id = `MO-${Date.now().toString(36).toUpperCase()}`;
    const mo_number = await generateNumber(db, 'manufacturing_orders', 'mo_number', 'MO');

    await db.query(
      `INSERT INTO manufacturing_orders (id, mo_number, product_id, product_name, quantity, finished_qty, bom_id, responsible_person, production_line, due_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 'DRAFT', ?)`,
      [id, mo_number, product_id, prods[0].product_name, quantity, bom_id || prods[0].bom_id,
        responsible_person, production_line, due_date || null, req.user.id]
    );

    await createAuditLog({ userId: req.user.id, moduleName: 'manufacturing', action: 'Created',
      details: `Created manufacturing order ${mo_number}`, referenceId: id });

    res.status(201).json(await fetchOrderWithDetails(id));
  } catch (err) {
    console.error('createManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to create manufacturing order' });
  }
};

const updateManufacturingOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithDetails(req.params.id);
    if (!order) return res.status(404).json({ message: 'Manufacturing order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be edited' });

    const { quantity, bom_id, responsible_person, production_line, due_date } = req.body;
    await db.query(
      `UPDATE manufacturing_orders SET quantity=COALESCE(?, quantity), bom_id=COALESCE(?, bom_id),
       responsible_person=COALESCE(?, responsible_person), production_line=COALESCE(?, production_line),
       due_date=COALESCE(?, due_date) WHERE id=?`,
      [quantity, bom_id, responsible_person, production_line, due_date, req.params.id]
    );

    res.json(await fetchOrderWithDetails(req.params.id));
  } catch (err) {
    console.error('updateManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to update manufacturing order' });
  }
};

const deleteManufacturingOrder = async (req, res) => {
  try {
    const order = await fetchOrderWithDetails(req.params.id);
    if (!order) return res.status(404).json({ message: 'Manufacturing order not found' });
    if (order.status !== 'DRAFT') return res.status(400).json({ message: 'Only draft orders can be deleted' });

    await db.query('DELETE FROM manufacturing_orders WHERE id = ?', [req.params.id]);
    res.json({ message: 'Manufacturing order deleted' });
  } catch (err) {
    console.error('deleteManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to delete manufacturing order' });
  }
};

const confirmManufacturingOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM manufacturing_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Manufacturing order not found' }); }
    if (order.status !== 'DRAFT') { await conn.rollback(); return res.status(400).json({ message: 'Only draft orders can be confirmed' }); }
    if (!order.bom_id) { await conn.rollback(); return res.status(400).json({ message: 'BoM is required to confirm' }); }

    await conn.query('DELETE FROM manufacturing_components WHERE manufacturing_order_id = ?', [orderId]);
    await conn.query('DELETE FROM manufacturing_operations WHERE manufacturing_order_id = ?', [orderId]);

    const [bomComponents] = await conn.query('SELECT * FROM bom_components WHERE bom_id = ?', [order.bom_id]);
    for (const bc of bomComponents) {
      const reqQty = Number(bc.quantity) * order.quantity;
      await conn.query(
        `INSERT INTO manufacturing_components (manufacturing_order_id, component_product_id, component_name, required_qty, reserved_qty, consumed_qty)
         VALUES (?, ?, ?, ?, 0, 0)`,
        [orderId, bc.component_product_id, bc.component_name || bc.component_sku, reqQty]
      );
    }

    const [bomOps] = await conn.query('SELECT * FROM bom_operations WHERE bom_id = ? ORDER BY sequence_no', [order.bom_id]);
    for (const op of bomOps) {
      await conn.query(
        `INSERT INTO manufacturing_operations (manufacturing_order_id, operation_name, work_center, duration, status)
         VALUES (?, ?, ?, ?, 'PENDING')`,
        [orderId, op.operation_name, op.work_center, op.duration]
      );
    }

    await conn.query("UPDATE manufacturing_orders SET status = 'CONFIRMED' WHERE id = ?", [orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'manufacturing', action: 'Confirmed',
      details: `Manufacturing order ${order.mo_number} confirmed`, referenceId: orderId });

    res.json(await fetchOrderWithDetails(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('confirmManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to confirm manufacturing order' });
  } finally {
    conn.release();
  }
};

const startManufacturingOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM manufacturing_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Manufacturing order not found' }); }
    if (order.status !== 'CONFIRMED') { await conn.rollback(); return res.status(400).json({ message: 'Order must be confirmed to start' }); }

    const [components] = await conn.query('SELECT * FROM manufacturing_components WHERE manufacturing_order_id = ?', [orderId]);
    for (const comp of components) {
      if (!comp.component_product_id) continue;
      const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [comp.component_product_id]);
      const product = prods[0];
      if (!product) continue;

      const freeQty = product.on_hand_qty - product.reserved_qty;
      if (freeQty < comp.required_qty) {
        await conn.rollback();
        return res.status(400).json({ message: `Insufficient stock for ${comp.component_name || product.product_name}` });
      }

      const newReserved = product.reserved_qty + Number(comp.required_qty);
      await conn.query('UPDATE products SET reserved_qty = ? WHERE id = ?', [newReserved, product.id]);
      await conn.query('UPDATE manufacturing_components SET reserved_qty = required_qty WHERE id = ?', [comp.id]);
      await recordStockMovement(conn, {
        productId: product.id, movementType: 'RESERVED', quantity: comp.required_qty,
        referenceType: 'manufacturing_order', referenceId: orderId,
        beforeQty: product.on_hand_qty, afterQty: product.on_hand_qty, createdBy: req.user.id,
      });
    }

    await conn.query("UPDATE manufacturing_orders SET status = 'IN_PROGRESS' WHERE id = ?", [orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'manufacturing', action: 'Started',
      details: `Manufacturing order ${order.mo_number} started`, referenceId: orderId });

    res.json(await fetchOrderWithDetails(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('startManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to start manufacturing order' });
  } finally {
    conn.release();
  }
};

const produceManufacturingOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const produceQty = Number(req.body?.quantity) || null;

    const [orders] = await conn.query('SELECT * FROM manufacturing_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Manufacturing order not found' }); }
    if (order.status !== 'IN_PROGRESS') { await conn.rollback(); return res.status(400).json({ message: 'Order must be in progress to produce' }); }

    const remaining = order.quantity - order.finished_qty;
    const qty = produceQty || remaining;
    if (qty <= 0 || qty > remaining) {
      await conn.rollback();
      return res.status(400).json({ message: 'Invalid production quantity' });
    }

    const ratio = qty / order.quantity;
    const [components] = await conn.query('SELECT * FROM manufacturing_components WHERE manufacturing_order_id = ?', [orderId]);

    for (const comp of components) {
      if (!comp.component_product_id) continue;
      const consumeQty = Number(comp.required_qty) * ratio;
      const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [comp.component_product_id]);
      const product = prods[0];
      if (product) {
        const before = product.on_hand_qty;
        const newOnHand = Math.max(0, before - consumeQty);
        const newReserved = Math.max(0, product.reserved_qty - consumeQty);
        await conn.query('UPDATE products SET on_hand_qty = ?, reserved_qty = ? WHERE id = ?',
          [newOnHand, newReserved, product.id]);
        await updateProductStatus(conn, product.id);
        await recordStockMovement(conn, {
          productId: product.id, movementType: 'CONSUMED', quantity: consumeQty,
          referenceType: 'manufacturing_order', referenceId: orderId,
          beforeQty: before, afterQty: newOnHand, createdBy: req.user.id,
        });
      }
      await conn.query('UPDATE manufacturing_components SET consumed_qty = consumed_qty + ? WHERE id = ?',
        [consumeQty, comp.id]);
    }

    if (order.product_id) {
      const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [order.product_id]);
      const product = prods[0];
      if (product) {
        const before = product.on_hand_qty;
        const newOnHand = before + qty;
        await conn.query('UPDATE products SET on_hand_qty = ? WHERE id = ?', [newOnHand, product.id]);
        await updateProductStatus(conn, product.id);
        await recordStockMovement(conn, {
          productId: product.id, movementType: 'PRODUCED', quantity: qty,
          referenceType: 'manufacturing_order', referenceId: orderId,
          beforeQty: before, afterQty: newOnHand, createdBy: req.user.id,
        });
      }
    }

    const newFinished = order.finished_qty + qty;
    const newStatus = newFinished >= order.quantity ? 'COMPLETED' : 'IN_PROGRESS';
    await conn.query('UPDATE manufacturing_orders SET finished_qty = ?, status = ? WHERE id = ?',
      [newFinished, newStatus, orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'manufacturing', action: 'Produced',
      details: `Produced ${qty} units on ${order.mo_number}`, referenceId: orderId });

    res.json(await fetchOrderWithDetails(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('produceManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to produce manufacturing order' });
  } finally {
    conn.release();
  }
};

const cancelManufacturingOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const orderId = req.params.id;
    const [orders] = await conn.query('SELECT * FROM manufacturing_orders WHERE id = ? FOR UPDATE', [orderId]);
    const order = orders[0];
    if (!order) { await conn.rollback(); return res.status(404).json({ message: 'Manufacturing order not found' }); }
    if (order.status === 'COMPLETED') { await conn.rollback(); return res.status(400).json({ message: 'Completed orders cannot be cancelled' }); }

    if (order.status === 'IN_PROGRESS') {
      const [components] = await conn.query('SELECT * FROM manufacturing_components WHERE manufacturing_order_id = ?', [orderId]);
      for (const comp of components) {
        if (!comp.component_product_id || comp.reserved_qty <= 0) continue;
        const [prods] = await conn.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [comp.component_product_id]);
        const product = prods[0];
        if (product) {
          const releaseQty = Number(comp.reserved_qty) - Number(comp.consumed_qty);
          if (releaseQty > 0) {
            const newReserved = Math.max(0, product.reserved_qty - releaseQty);
            await conn.query('UPDATE products SET reserved_qty = ? WHERE id = ?', [newReserved, product.id]);
            await recordStockMovement(conn, {
              productId: product.id, movementType: 'RELEASED', quantity: releaseQty,
              referenceType: 'manufacturing_order', referenceId: orderId,
              beforeQty: product.on_hand_qty, afterQty: product.on_hand_qty, createdBy: req.user.id,
            });
          }
        }
      }
    }

    await conn.query("UPDATE manufacturing_orders SET status = 'CANCELLED' WHERE id = ?", [orderId]);
    await conn.commit();

    await createAuditLog({ userId: req.user.id, moduleName: 'manufacturing', action: 'Cancelled',
      details: `Manufacturing order ${order.mo_number} cancelled`, referenceId: orderId });

    res.json(await fetchOrderWithDetails(orderId));
  } catch (err) {
    await conn.rollback();
    console.error('cancelManufacturingOrder:', err);
    res.status(500).json({ message: 'Failed to cancel manufacturing order' });
  } finally {
    conn.release();
  }
};

module.exports = {
  getManufacturingOrders, getManufacturingOrderById, createManufacturingOrder, updateManufacturingOrder,
  deleteManufacturingOrder, confirmManufacturingOrder, startManufacturingOrder,
  produceManufacturingOrder, cancelManufacturingOrder,
};
