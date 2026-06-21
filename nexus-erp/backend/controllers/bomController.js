const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');
const generateNumber = require('../utils/generateNumber');

async function fetchBOMWithDetails(id) {
  const [boms] = await db.query(
    `SELECT b.*, p.product_name AS finished_product_name, p.sku AS finished_product_sku
     FROM boms b LEFT JOIN products p ON p.id = b.finished_product_id WHERE b.id = ?`,
    [id]
  );
  if (!boms[0]) return null;
  const [components] = await db.query(
    `SELECT bc.*, p.product_name, p.sku FROM bom_components bc
     LEFT JOIN products p ON p.id = bc.component_product_id WHERE bc.bom_id = ?`,
    [id]
  );
  const [operations] = await db.query('SELECT * FROM bom_operations WHERE bom_id = ? ORDER BY sequence_no', [id]);
  return { ...boms[0], components, operations };
}

const getBOMs = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.*, p.product_name AS finished_product_name, p.sku AS finished_product_sku
       FROM boms b LEFT JOIN products p ON p.id = b.finished_product_id ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('getBOMs:', err);
    res.status(500).json({ message: 'Failed to fetch BOMs' });
  }
};

const getBOMById = async (req, res) => {
  try {
    const bom = await fetchBOMWithDetails(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });
    res.json(bom);
  } catch (err) {
    console.error('getBOMById:', err);
    res.status(500).json({ message: 'Failed to fetch BOM' });
  }
};

const createBOM = async (req, res) => {
  try {
    const { finished_product_id, version = 'v1.0', components = [], operations = [] } = req.body;
    const id = `BOM-${Date.now().toString(36).toUpperCase()}`;
    const bom_number = await generateNumber(db, 'boms', 'bom_number', 'BOM');

    await db.query(
      'INSERT INTO boms (id, bom_number, finished_product_id, version, status) VALUES (?, ?, ?, ?, ?)',
      [id, bom_number, finished_product_id || null, version, 'DRAFT']
    );

    for (const c of components) {
      await db.query(
        `INSERT INTO bom_components (bom_id, component_product_id, component_name, component_sku, quantity, unit)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, c.component_product_id, c.component_name || '', c.component_sku || '', c.quantity || 1, c.unit || 'pcs']
      );
    }

    for (const op of operations) {
      await db.query(
        'INSERT INTO bom_operations (bom_id, operation_name, work_center, duration, sequence_no) VALUES (?, ?, ?, ?, ?)',
        [id, op.operation_name, op.work_center || '', op.duration || 0, op.sequence_no || 1]
      );
    }

    if (finished_product_id) {
      await db.query('UPDATE products SET bom_id = ? WHERE id = ?', [id, finished_product_id]);
    }

    await createAuditLog({ userId: req.user.id, moduleName: 'boms', action: 'Created',
      details: `Created BOM ${bom_number}`, referenceId: id });

    res.status(201).json(await fetchBOMWithDetails(id));
  } catch (err) {
    console.error('createBOM:', err);
    res.status(500).json({ message: 'Failed to create BOM' });
  }
};

const updateBOM = async (req, res) => {
  try {
    const bom = await fetchBOMWithDetails(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });

    const { finished_product_id, version, components, operations } = req.body;
    await db.query(
      'UPDATE boms SET finished_product_id=COALESCE(?, finished_product_id), version=COALESCE(?, version) WHERE id=?',
      [finished_product_id, version, req.params.id]
    );

    if (components) {
      await db.query('DELETE FROM bom_components WHERE bom_id = ?', [req.params.id]);
      for (const c of components) {
        await db.query(
          `INSERT INTO bom_components (bom_id, component_product_id, component_name, component_sku, quantity, unit)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [req.params.id, c.component_product_id, c.component_name || '', c.component_sku || '', c.quantity, c.unit || 'pcs']
        );
      }
    }

    if (operations) {
      await db.query('DELETE FROM bom_operations WHERE bom_id = ?', [req.params.id]);
      for (const op of operations) {
        await db.query(
          'INSERT INTO bom_operations (bom_id, operation_name, work_center, duration, sequence_no) VALUES (?, ?, ?, ?, ?)',
          [req.params.id, op.operation_name, op.work_center || '', op.duration || 0, op.sequence_no || 1]
        );
      }
    }

    res.json(await fetchBOMWithDetails(req.params.id));
  } catch (err) {
    console.error('updateBOM:', err);
    res.status(500).json({ message: 'Failed to update BOM' });
  }
};

const deleteBOM = async (req, res) => {
  try {
    const bom = await fetchBOMWithDetails(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });

    await db.query('DELETE FROM boms WHERE id = ?', [req.params.id]);
    res.json({ message: 'BOM deleted' });
  } catch (err) {
    console.error('deleteBOM:', err);
    res.status(500).json({ message: 'Failed to delete BOM' });
  }
};

const activateBOM = async (req, res) => {
  try {
    const bom = await fetchBOMWithDetails(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });

    await db.query("UPDATE boms SET status = 'ACTIVE' WHERE id = ?", [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'boms', action: 'Activated',
      details: `BOM ${bom.bom_number} activated`, referenceId: req.params.id });

    res.json(await fetchBOMWithDetails(req.params.id));
  } catch (err) {
    console.error('activateBOM:', err);
    res.status(500).json({ message: 'Failed to activate BOM' });
  }
};

const archiveBOM = async (req, res) => {
  try {
    const bom = await fetchBOMWithDetails(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });

    await db.query("UPDATE boms SET status = 'ARCHIVED' WHERE id = ?", [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'boms', action: 'Archived',
      details: `BOM ${bom.bom_number} archived`, referenceId: req.params.id });

    res.json(await fetchBOMWithDetails(req.params.id));
  } catch (err) {
    console.error('archiveBOM:', err);
    res.status(500).json({ message: 'Failed to archive BOM' });
  }
};

module.exports = {
  getBOMs, getBOMById, createBOM, updateBOM, deleteBOM, activateBOM, archiveBOM,
};
