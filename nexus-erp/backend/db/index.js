const db = require('../config/db');
const {
  rowToProduct, productToRow, rowToSalesOrder, rowToPurchaseOrder,
  rowToManufacturingOrder, rowToBOM, rowToUser, rowToAuditLog, rowToNotification,
} = require('./mappers');

// ── Users ────────────────────────────────────────────────────────────────────
const users = {
  async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rowToUser(rows[0]);
  },
  async findAll() {
    const [rows] = await db.query('SELECT * FROM users ORDER BY created_at DESC');
    return rows.map(rowToUser);
  },
  async create(data) {
    const id = data.id || `USR-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO users (id, name, email, password, role, department, position, status, permissions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.name,
        data.email,
        data.password,
        data.role || 'user',
        data.department || '',
        data.position || '',
        data.status || 'Active',
        JSON.stringify(data.permissions || {}),
      ]
    );
    return users.findById(id);
  },
  async update(id, data) {
    const fields = [];
    const vals = [];
    for (const [k, col] of [
      ['name', 'name'], ['email', 'email'], ['role', 'role'],
      ['department', 'department'], ['position', 'position'], ['status', 'status'],
    ]) {
      if (data[k] !== undefined) { fields.push(`${col} = ?`); vals.push(data[k]); }
    }
    if (data.permissions !== undefined) {
      fields.push('permissions = ?');
      vals.push(JSON.stringify(data.permissions));
    }
    if (data.password) { fields.push('password = ?'); vals.push(data.password); }
    if (!fields.length) return users.findById(id);
    vals.push(id);
    await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, vals);
    return users.findById(id);
  },
  async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result;
  },
};

// ── Products ─────────────────────────────────────────────────────────────────
const products = {
  async findAll({ search, status, category } = {}) {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    if (search) {
      sql += ' AND (name LIKE ? OR sku LIKE ? OR category LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (status) { sql += ' AND status = ?'; params.push(status); }
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    return rows.map(rowToProduct);
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    return rowToProduct(rows[0]);
  },
  async create(data) {
    const row = productToRow(data);
    const id = row.id || `PRD-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO products (id, sku, name, category, brand, supplier, warehouse, description, image, cost_price, sale_price, stock, min_stock, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, row.sku, row.name, row.category, row.brand, row.supplier, row.warehouse,
        row.description, row.image, row.cost_price, row.sale_price, row.stock, row.min_stock, row.status]
    );
    return products.findById(id);
  },
  async update(id, data) {
    const existing = await products.findById(id);
    if (!existing) return null;
    const row = productToRow({ ...existing, ...data, id });
    await db.query(
      `UPDATE products SET sku=?, name=?, category=?, brand=?, supplier=?, warehouse=?,
       description=?, image=?, cost_price=?, sale_price=?, stock=?, min_stock=?, status=? WHERE id=?`,
      [row.sku, row.name, row.category, row.brand, row.supplier, row.warehouse,
        row.description, row.image, row.cost_price, row.sale_price, row.stock, row.min_stock, row.status, id]
    );
    return products.findById(id);
  },
  async delete(id) {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    return result;
  },
};

// ── Sales Orders ─────────────────────────────────────────────────────────────
const salesOrders = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM sales_orders ORDER BY created_at DESC');
    return rows.map(rowToSalesOrder);
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM sales_orders WHERE id = ?', [id]);
    return rowToSalesOrder(rows[0]);
  },
  async create(data) {
    const id = data.id || `SO-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO sales_orders (id, customer, customer_initials, product, product_id, ordered_qty, delivered_qty, status, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, data.customer, data.customerInitials || '', data.product || '',
        data.productId || null, data.orderedQty || 0, data.deliveredQty || 0,
        data.status || 'Draft', data.total || 0]
    );
    return salesOrders.findById(id);
  },
  async update(id, data) {
    const e = await salesOrders.findById(id);
    if (!e) return null;
    const m = { ...e, ...data };
    await db.query(
      `UPDATE sales_orders SET customer=?, customer_initials=?, product=?, product_id=?,
       ordered_qty=?, delivered_qty=?, status=?, total=? WHERE id=?`,
      [m.customer, m.customerInitials, m.product, m.productId,
        m.orderedQty, m.deliveredQty, m.status, m.total, id]
    );
    return salesOrders.findById(id);
  },
  async delete(id) {
    const [result] = await db.query('DELETE FROM sales_orders WHERE id = ?', [id]);
    return result;
  },
  async replaceAll(items) {
    await db.query('DELETE FROM sales_orders');
    for (const item of items) await salesOrders.create(item);
    return salesOrders.findAll();
  },
};

// ── Purchase Orders ──────────────────────────────────────────────────────────
const purchaseOrders = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM purchase_orders ORDER BY created_at DESC');
    return rows.map(rowToPurchaseOrder);
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM purchase_orders WHERE id = ?', [id]);
    return rowToPurchaseOrder(rows[0]);
  },
  async create(data) {
    const id = data.id || `PO-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO purchase_orders (id, vendor, vendor_initials, items, ordered_qty, received_qty, status, total, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, data.vendor, data.vendorInitials || '', data.items || '',
        data.orderedQty || 0, data.receivedQty || 0, data.status || 'Draft',
        data.total || 0, data.dueDate || null]
    );
    return purchaseOrders.findById(id);
  },
  async update(id, data) {
    const e = await purchaseOrders.findById(id);
    if (!e) return null;
    const m = { ...e, ...data };
    await db.query(
      `UPDATE purchase_orders SET vendor=?, vendor_initials=?, items=?, ordered_qty=?,
       received_qty=?, status=?, total=?, due_date=? WHERE id=?`,
      [m.vendor, m.vendorInitials, m.items, m.orderedQty,
        m.receivedQty, m.status, m.total, m.dueDate, id]
    );
    return purchaseOrders.findById(id);
  },
  async delete(id) {
    const [result] = await db.query('DELETE FROM purchase_orders WHERE id = ?', [id]);
    return result;
  },
  async replaceAll(items) {
    await db.query('DELETE FROM purchase_orders');
    for (const item of items) await purchaseOrders.create(item);
    return purchaseOrders.findAll();
  },
};

// ── Manufacturing Orders ─────────────────────────────────────────────────────
const manufacturingOrders = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM manufacturing_orders ORDER BY created_at DESC');
    return rows.map(rowToManufacturingOrder);
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM manufacturing_orders WHERE id = ?', [id]);
    return rowToManufacturingOrder(rows[0]);
  },
  async create(data) {
    const id = data.id || `MO-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO manufacturing_orders (id, product, product_id, quantity, completed, status, line, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, data.product || '', data.productId || null, data.quantity || 0,
        data.completed || 0, data.status || 'Draft', data.line || '', data.dueDate || null]
    );
    return manufacturingOrders.findById(id);
  },
  async update(id, data) {
    const e = await manufacturingOrders.findById(id);
    if (!e) return null;
    const m = { ...e, ...data };
    await db.query(
      `UPDATE manufacturing_orders SET product=?, product_id=?, quantity=?, completed=?,
       status=?, line=?, due_date=? WHERE id=?`,
      [m.product, m.productId, m.quantity, m.completed, m.status, m.line, m.dueDate, id]
    );
    return manufacturingOrders.findById(id);
  },
  async delete(id) {
    const [result] = await db.query('DELETE FROM manufacturing_orders WHERE id = ?', [id]);
    return result;
  },
  async replaceAll(items) {
    await db.query('DELETE FROM manufacturing_orders');
    for (const item of items) await manufacturingOrders.create(item);
    return manufacturingOrders.findAll();
  },
};

// ── BOMs ─────────────────────────────────────────────────────────────────────
const boms = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM bom_recipes ORDER BY created_at DESC');
    const result = [];
    for (const row of rows) {
      const [comps] = await db.query('SELECT * FROM bom_components WHERE bom_id = ?', [row.id]);
      result.push(rowToBOM(row, comps));
    }
    return result;
  },
  async findById(id) {
    const [rows] = await db.query('SELECT * FROM bom_recipes WHERE id = ?', [id]);
    if (!rows[0]) return null;
    const [comps] = await db.query('SELECT * FROM bom_components WHERE bom_id = ?', [id]);
    return rowToBOM(rows[0], comps);
  },
  async findByProductId(productId) {
    const [rows] = await db.query('SELECT * FROM bom_recipes WHERE product_id = ?', [productId]);
    if (!rows[0]) return null;
    const [comps] = await db.query('SELECT * FROM bom_components WHERE bom_id = ?', [rows[0].id]);
    return rowToBOM(rows[0], comps);
  },
};

// ── Audit Logs ───────────────────────────────────────────────────────────────
const auditLogs = {
  async findAll({ limit = 100 } = {}) {
    const [rows] = await db.query(
      'SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?', [limit]
    );
    return rows.map(rowToAuditLog);
  },
  async create({ userId, userName, action, module, details, severity = 'info' }) {
    const id = `LOG-${Date.now().toString(36).toUpperCase()}`;
    await db.query(
      `INSERT INTO audit_logs (id, user_id, user_name, action, module, details, severity)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId || null, userName || 'System', action, module, details || '', severity]
    );
    const [rows] = await db.query('SELECT * FROM audit_logs WHERE id = ?', [id]);
    return rowToAuditLog(rows[0]);
  },
  async replaceAll(items) {
    await db.query('DELETE FROM audit_logs');
    for (const l of items) {
      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_name, action, module, details, severity)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [l.id, l.timestamp, l.user, l.action, l.module, l.details, l.severity || 'info']
      );
    }
    return auditLogs.findAll();
  },
};

// ── Notifications ────────────────────────────────────────────────────────────
const notifications = {
  async findAll() {
    const [rows] = await db.query('SELECT * FROM notifications ORDER BY created_at DESC');
    return rows.map(rowToNotification);
  },
  async replaceAll(items) {
    await db.query('DELETE FROM notifications');
    for (const n of items) {
      await db.query(
        `INSERT INTO notifications (id, title, message, time, \`read\`) VALUES (?, ?, ?, ?, ?)`,
        [n.id, n.title, n.message, n.time || null, n.read ? 1 : 0]
      );
    }
    return notifications.findAll();
  },
};

// ── Full sync ────────────────────────────────────────────────────────────────
async function getFullData() {
  return {
    products: await products.findAll(),
    salesOrders: await salesOrders.findAll(),
    purchaseOrders: await purchaseOrders.findAll(),
    manufacturingOrders: await manufacturingOrders.findAll(),
    bomRecipes: await boms.findAll(),
    users: await users.findAll(),
    auditLogs: await auditLogs.findAll(),
    notifications: await notifications.findAll(),
  };
}

async function saveFullData(data) {
  if (data.products) {
    await db.query('DELETE FROM products');
    for (const p of data.products) await products.create(p);
  }
  if (data.salesOrders) await salesOrders.replaceAll(data.salesOrders);
  if (data.purchaseOrders) await purchaseOrders.replaceAll(data.purchaseOrders);
  if (data.manufacturingOrders) await manufacturingOrders.replaceAll(data.manufacturingOrders);
  if (data.auditLogs) await auditLogs.replaceAll(data.auditLogs);
  if (data.notifications) await notifications.replaceAll(data.notifications);
  return getFullData();
}

module.exports = {
  users, products, salesOrders, purchaseOrders, manufacturingOrders,
  boms, auditLogs, notifications, getFullData, saveFullData,
};
