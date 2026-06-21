const db = require('../config/db');

const getAuditLogs = async (req, res) => {
  try {
    const { module, limit = 50 } = req.query;
    let sql = `SELECT al.*, u.name AS user_name FROM audit_logs al
               LEFT JOIN users u ON u.id = al.user_id WHERE 1=1`;
    const params = [];
    if (module) { sql += ' AND al.module_name = ?'; params.push(module); }
    sql += ' ORDER BY al.created_at DESC LIMIT ?';
    params.push(Number(limit));

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('getAuditLogs:', err);
    res.status(500).json({ message: 'Failed to fetch audit logs' });
  }
};

module.exports = { getAuditLogs };
