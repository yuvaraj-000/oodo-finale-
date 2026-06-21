const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');

function calcStatus(on_hand_qty, reorder_level, currentStatus) {
  if (currentStatus === 'ARCHIVED') return 'ARCHIVED';
  if (on_hand_qty === 0) return 'LOW_STOCK';
  if (on_hand_qty <= reorder_level) return 'LOW_STOCK';
  return 'ACTIVE';
}

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { search, status, category } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    if (search) {
      sql += ' AND (product_name LIKE ? OR sku LIKE ? OR category LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (status)   { sql += ' AND status = ?';   params.push(status); }
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    // Compute free_to_use_qty
    const products = rows.map((p) => ({
      ...p,
      free_to_use_qty: Math.max(0, p.on_hand_qty - p.reserved_qty),
    }));
    res.json(products);
  } catch (err) {
    console.error('getProducts:', err);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found' });
    const p = rows[0];
    res.json({ ...p, free_to_use_qty: Math.max(0, p.on_hand_qty - p.reserved_qty) });
  } catch (err) {
    console.error('getProductById:', err);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
};

// POST /api/products
const createProduct = async (req, res) => {
  try {
    const {
      sku, product_name, category = '', description = '',
      cost_price = 0, sales_price = 0, on_hand_qty = 0,
      reorder_level = 10, procurement_method = 'PURCHASE',
      procure_on_demand = false, vendor = '', brand = '',
      warehouse = '', image = '',
    } = req.body;

    if (!sku || !product_name) return res.status(400).json({ message: 'SKU and product name are required' });

    const id = `PRD-${Date.now().toString(36).toUpperCase()}`;
    const status = calcStatus(on_hand_qty, reorder_level, 'ACTIVE');

    await db.query(
      `INSERT INTO products (id, sku, product_name, category, description, cost_price, sales_price,
        on_hand_qty, reserved_qty, reorder_level, procurement_method, procure_on_demand,
        vendor, status, brand, warehouse, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, sku.toUpperCase(), product_name, category, description, cost_price, sales_price,
        on_hand_qty, reorder_level, procurement_method, procure_on_demand ? 1 : 0,
        vendor, status, brand, warehouse, image]
    );

    await createAuditLog({ userId: req.user.id, moduleName: 'products', action: 'Created',
      details: `Created product ${product_name} (${sku})`, referenceId: id });

    const [created] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    res.status(201).json({ ...created[0], free_to_use_qty: created[0].on_hand_qty });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'SKU already exists' });
    console.error('createProduct:', err);
    res.status(500).json({ message: 'Failed to create product' });
  }
};

// PUT /api/products/:id
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [exist] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!exist[0]) return res.status(404).json({ message: 'Product not found' });

    const merged = { ...exist[0], ...req.body };
    const status = calcStatus(merged.on_hand_qty, merged.reorder_level, merged.status);

    await db.query(
      `UPDATE products SET sku=?, product_name=?, category=?, description=?, cost_price=?,
        sales_price=?, on_hand_qty=?, reorder_level=?, procurement_method=?, procure_on_demand=?,
        vendor=?, status=?, brand=?, warehouse=?, image=? WHERE id=?`,
      [merged.sku, merged.product_name, merged.category, merged.description, merged.cost_price,
        merged.sales_price, merged.on_hand_qty, merged.reorder_level, merged.procurement_method,
        merged.procure_on_demand ? 1 : 0, merged.vendor, status, merged.brand, merged.warehouse,
        merged.image, id]
    );

    await createAuditLog({ userId: req.user.id, moduleName: 'products', action: 'Updated',
      details: `Updated product ${merged.product_name}`, referenceId: id });

    const [updated] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    const p = updated[0];
    res.json({ ...p, free_to_use_qty: Math.max(0, p.on_hand_qty - p.reserved_qty) });
  } catch (err) {
    console.error('updateProduct:', err);
    res.status(500).json({ message: 'Failed to update product' });
  }
};

// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found' });

    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);

    await createAuditLog({ userId: req.user.id, moduleName: 'products', action: 'Deleted',
      details: `Deleted product ${rows[0].product_name}`, referenceId: req.params.id });

    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error('deleteProduct:', err);
    res.status(500).json({ message: 'Failed to delete product' });
  }
};

// PATCH /api/products/:id/archive
const archiveProduct = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found' });

    await db.query("UPDATE products SET status = 'ARCHIVED' WHERE id = ?", [req.params.id]);
    res.json({ message: 'Product archived' });
  } catch (err) {
    console.error('archiveProduct:', err);
    res.status(500).json({ message: 'Failed to archive product' });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, archiveProduct };
