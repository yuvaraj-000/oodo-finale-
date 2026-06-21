const bcrypt = require('bcryptjs');
const db = require('./db');

function genId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

async function seedDatabase() {
  const [rows] = await db.query('SELECT COUNT(*) AS n FROM users');
  if (rows[0].n > 0) {
    console.log('ℹ️  Database already seeded — skipping');
    return;
  }

  console.log('🌱 Seeding database…');

  // ── Users ─────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('admin123', 10);
  const salesHash = await bcrypt.hash('sales123', 10);
  const purchHash = await bcrypt.hash('purchase123', 10);
  const mfgHash   = await bcrypt.hash('mfg123', 10);

  const adminId = 'USR-ADMIN';
  const salesId = 'USR-SALES';
  const purchId = 'USR-PURCH';
  const mfgId   = 'USR-MFG';

  await db.query(
    `INSERT INTO users (id, name, email, password, role, department, position, status) VALUES
     (?, 'Sam Chen',      'admin@furnicore.com',    ?, 'ADMIN', 'IT',           'System Admin',           'ACTIVE'),
     (?, 'Lena Walker',   'sales@furnicore.com',    ?, 'USER',  'Sales',        'Sales Manager',          'ACTIVE'),
     (?, 'Derek Patel',   'purchase@furnicore.com', ?, 'USER',  'Procurement',  'Procurement Officer',    'ACTIVE'),
     (?, 'Maria Santos',  'mfg@furnicore.com',      ?, 'USER',  'Manufacturing','Production Supervisor',  'ACTIVE')`,
    [adminId, adminHash, salesId, salesHash, purchId, purchHash, mfgId, mfgHash]
  );

  // ── User permissions ──────────────────────────────────────────────────────
  const modules = ['dashboard', 'products', 'sales', 'purchase', 'manufacturing', 'boms', 'users', 'audit'];

  // Sales user: dashboard, products(view), sales(all), purchase(view)
  const salesPerms = [
    ['dashboard',     1,0,0,0,0,0,0,0],
    ['products',      1,0,0,0,0,0,0,0],
    ['sales',         1,1,1,0,1,0,0,0],
    ['purchase',      1,0,0,0,0,0,0,0],
    ['manufacturing', 1,0,0,0,0,0,0,0],
    ['boms',          1,0,0,0,0,0,0,0],
    ['users',         0,0,0,0,0,0,0,0],
    ['audit',         0,0,0,0,0,0,0,0],
  ];
  for (const [mod, ...perms] of salesPerms) {
    await db.query(
      `INSERT INTO user_permissions (user_id, module_name, can_view, can_create, can_edit, can_delete, can_confirm, can_approve, can_receive, can_produce) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [salesId, mod, ...perms]
    );
  }

  // Purchase user: dashboard, products(view), purchase(all), sales(view)
  const purchPerms = [
    ['dashboard',     1,0,0,0,0,0,0,0],
    ['products',      1,0,0,0,0,0,0,0],
    ['sales',         1,0,0,0,0,0,0,0],
    ['purchase',      1,1,1,0,1,1,1,0],
    ['manufacturing', 1,0,0,0,0,0,0,0],
    ['boms',          1,0,0,0,0,0,0,0],
    ['users',         0,0,0,0,0,0,0,0],
    ['audit',         0,0,0,0,0,0,0,0],
  ];
  for (const [mod, ...perms] of purchPerms) {
    await db.query(
      `INSERT INTO user_permissions (user_id, module_name, can_view, can_create, can_edit, can_delete, can_confirm, can_approve, can_receive, can_produce) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [purchId, mod, ...perms]
    );
  }

  // Manufacturing user: dashboard, products(view), manufacturing(all), boms(all)
  const mfgPerms = [
    ['dashboard',     1,0,0,0,0,0,0,0],
    ['products',      1,0,0,0,0,0,0,0],
    ['sales',         1,0,0,0,0,0,0,0],
    ['purchase',      1,0,0,0,0,0,0,0],
    ['manufacturing', 1,1,1,0,1,0,0,1],
    ['boms',          1,1,1,0,0,0,0,0],
    ['users',         0,0,0,0,0,0,0,0],
    ['audit',         0,0,0,0,0,0,0,0],
  ];
  for (const [mod, ...perms] of mfgPerms) {
    await db.query(
      `INSERT INTO user_permissions (user_id, module_name, can_view, can_create, can_edit, can_delete, can_confirm, can_approve, can_receive, can_produce) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [mfgId, mod, ...perms]
    );
  }

  // ── Products ──────────────────────────────────────────────────────────────
  const prd1 = 'PRD-DESK-001';
  const prd2 = 'PRD-CHAIR-001';
  const prd3 = 'PRD-SHELF-001';
  const prd4 = 'PRD-SOFA-001';
  const comp1 = 'PRD-OAK-001';
  const comp2 = 'PRD-FOAM-001';
  const comp3 = 'PRD-STEEL-001';
  const comp4 = 'PRD-FABRIC-001';

  await db.query(
    `INSERT INTO products (id, sku, product_name, category, description, cost_price, sales_price, on_hand_qty, reserved_qty, reorder_level, procurement_method, procure_on_demand, vendor, status, brand, warehouse) VALUES
     (?, 'FC-DESK-402', 'Mid-Century Oak Desk',   'Desks',    'A premium oak desk with mid-century modern design.',  1200, 1800, 48,  0, 20, 'MANUFACTURING', 1, '',                    'ACTIVE',    'FurniCore', 'Warehouse A'),
     (?, 'FC-CHAIR-201','Lounge Chair Pro',        'Chairs',   'Ergonomic lounge chair with premium foam cushioning.',  650, 1100, 32,  0, 15, 'MANUFACTURING', 1, '',                    'ACTIVE',    'FurniCore', 'Warehouse A'),
     (?, 'FC-SHELF-301','Modular Shelf System',    'Storage',  'Flexible modular shelving for home and office.',         480,  850, 12,  0, 10, 'MANUFACTURING', 1, '',                    'LOW_STOCK', 'FurniCore', 'Warehouse B'),
     (?, 'FC-SOFA-501', 'Velvet Sofa',             'Sofas',    'Luxurious 3-seater velvet sofa in slate grey.',        1800, 3200, 8,   0, 5,  'MANUFACTURING', 1, '',                    'ACTIVE',    'FurniCore', 'Warehouse B'),
     (?, 'RM-OAK-001',  'Oak Timber Board',        'Raw Material','Premium oak timber, 2m x 0.5m x 25mm.',            120,  180, 200, 0, 50, 'PURCHASE',      1, 'Oak Timber Supply Co','ACTIVE',    'External',  'Warehouse C'),
     (?, 'RM-FOAM-001', 'High-Density Foam',       'Raw Material','High-density foam cut to 600x600x100mm.',           45,   70,  80,  0, 30, 'PURCHASE',      1, 'FoamPro Ltd',         'ACTIVE',    'External',  'Warehouse C'),
     (?, 'RM-STEEL-001','Steel Frame Kit',         'Raw Material','Pre-cut steel frame components, zinc-coated.',      220,  320, 60,  0, 20, 'PURCHASE',      1, 'MetalWorks Inc',      'ACTIVE',    'External',  'Warehouse C'),
     (?, 'RM-FABR-001', 'Velvet Fabric',           'Raw Material','Premium velvet fabric, 1.5m width.',                85,  130, 150, 0, 40, 'PURCHASE',      1, 'Textile World Co',    'ACTIVE',    'External',  'Warehouse C')`,
    [prd1, prd2, prd3, prd4, comp1, comp2, comp3, comp4]
  );

  // ── BOMs ─────────────────────────────────────────────────────────────────
  const bom1 = 'BOM-DESK-001';
  const bom2 = 'BOM-CHAIR-001';

  await db.query(
    `INSERT INTO boms (id, bom_number, finished_product_id, version, status) VALUES
     (?, 'BOM-2024-001', ?, 'v1.0', 'ACTIVE'),
     (?, 'BOM-2024-002', ?, 'v1.0', 'ACTIVE')`,
    [bom1, prd1, bom2, prd2]
  );

  await db.query(
    `INSERT INTO bom_components (bom_id, component_product_id, component_name, component_sku, quantity, unit) VALUES
     (?, ?, 'Oak Timber Board',   'RM-OAK-001',  4, 'pcs'),
     (?, ?, 'Steel Frame Kit',    'RM-STEEL-001', 1, 'set'),
     (?, ?, 'High-Density Foam',  'RM-FOAM-001',  2, 'pcs'),
     (?, ?, 'Velvet Fabric',      'RM-FABR-001',  3, 'm')`,
    [bom1, comp1, bom1, comp3, bom2, comp2, bom2, comp4]
  );

  await db.query(
    `INSERT INTO bom_operations (bom_id, operation_name, work_center, duration, sequence_no) VALUES
     (?, 'Cut & Shape',    'Woodworking Station', 2.5, 1),
     (?, 'Sand & Finish',  'Finishing Line',      1.5, 2),
     (?, 'Assembly',       'Assembly Line A',     1.0, 3),
     (?, 'Cut Foam',       'Cutting Station',     1.0, 1),
     (?, 'Upholstery',     'Upholstery Line',     2.0, 2)`,
    [bom1, bom1, bom1, bom2, bom2]
  );

  // Update product bom_id
  await db.query(`UPDATE products SET bom_id = ? WHERE id = ?`, [bom1, prd1]);
  await db.query(`UPDATE products SET bom_id = ? WHERE id = ?`, [bom2, prd2]);

  // ── Sales Orders ──────────────────────────────────────────────────────────
  const so1 = 'SO-2024-0001';
  const so2 = 'SO-2024-0002';
  const so3 = 'SO-2024-0003';

  await db.query(
    `INSERT INTO sales_orders (id, so_number, customer_name, customer_address, sales_person, untaxed_amount, tax, total, status, created_by) VALUES
     (?, 'SO-2024-0001', 'Greenfield Interior Co.', '123 Oak Street, NYC', 'Lena Walker', 9000,  810,  9810,  'CONFIRMED',  ?),
     (?, 'SO-2024-0002', 'Azure Design Studio',     '45 Park Ave, Chicago', 'Lena Walker', 5500,  495,  5995,  'DRAFT',     ?),
     (?, 'SO-2024-0003', 'Modern Home Furnishings',  '78 Maple Rd, LA',    'Lena Walker', 19200, 1728, 20928, 'DELIVERED',  ?)`,
    [so1, salesId, so2, salesId, so3, salesId]
  );

  await db.query(
    `INSERT INTO sales_order_items (sales_order_id, product_id, product_name, ordered_qty, delivered_qty, unit_price, subtotal) VALUES
     (?, ?, 'Mid-Century Oak Desk', 5, 5, 1800, 9000),
     (?, ?, 'Lounge Chair Pro',     5, 0, 1100, 5500),
     (?, ?, 'Velvet Sofa',          6, 6, 3200, 19200)`,
    [so1, prd1, so2, prd2, so3, prd4]
  );

  // ── Purchase Orders ───────────────────────────────────────────────────────
  const po1 = 'PO-2024-0001';
  const po2 = 'PO-2024-0002';

  await db.query(
    `INSERT INTO purchase_orders (id, po_number, vendor, responsible_person, total, due_date, status, created_by) VALUES
     (?, 'PO-2024-0001', 'Oak Timber Supply Co', 'Derek Patel', 4800, '2024-12-31', 'CONFIRMED', ?),
     (?, 'PO-2024-0002', 'FoamPro Ltd',           'Derek Patel', 2250, '2024-12-15', 'DRAFT',     ?)`,
    [po1, purchId, po2, purchId]
  );

  await db.query(
    `INSERT INTO purchase_order_items (purchase_order_id, product_id, product_name, ordered_qty, received_qty, cost_price, subtotal) VALUES
     (?, ?, 'Oak Timber Board',  40, 40, 120, 4800),
     (?, ?, 'High-Density Foam', 50, 0,  45,  2250)`,
    [po1, comp1, po2, comp2]
  );

  // ── Manufacturing Orders ──────────────────────────────────────────────────
  const mo1 = 'MO-2024-0001';

  await db.query(
    `INSERT INTO manufacturing_orders (id, mo_number, product_id, product_name, quantity, finished_qty, bom_id, responsible_person, production_line, due_date, status, created_by) VALUES
     (?, 'MO-2024-0001', ?, 'Mid-Century Oak Desk', 10, 0, ?, 'Maria Santos', 'Line A', '2024-12-20', 'CONFIRMED', ?)`,
    [mo1, prd1, bom1, mfgId]
  );

  await db.query(
    `INSERT INTO manufacturing_components (manufacturing_order_id, component_product_id, component_name, required_qty, reserved_qty, consumed_qty) VALUES
     (?, ?, 'Oak Timber Board',  40, 40, 0),
     (?, ?, 'Steel Frame Kit',   10, 10, 0)`,
    [mo1, comp1, mo1, comp3]
  );

  // ── Audit Logs ────────────────────────────────────────────────────────────
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  await db.query(
    `INSERT INTO audit_logs (id, user_id, module_name, action, details, reference_id) VALUES
     (?, ?, 'users',     'Created',   'Admin user created',                '${adminId}'),
     (?, ?, 'sales',     'Confirmed', 'Sales order SO-2024-0001 confirmed','${so1}'),
     (?, ?, 'purchase',  'Created',   'PO-2024-0001 created for Oak Timber','${po1}'),
     (?, ?, 'mfg',       'Confirmed', 'MO-2024-0001 confirmed for Oak Desk','${mo1}')`,
    [
      genId('LOG'), adminId,
      genId('LOG'), salesId,
      genId('LOG'), purchId,
      genId('LOG'), mfgId,
    ]
  );

  console.log('✅ Database seeded with Furnicore ERP sample data');
}

module.exports = { seedDatabase };
