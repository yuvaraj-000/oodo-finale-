const db = require('../config/db');

/**
 * Write an audit log entry. Never throws — failures are swallowed so they
 * never break the main request.
 */
async function createAuditLog({ userId, moduleName, action, details = '', oldValue = '', newValue = '', referenceId = '' }) {
  try {
    const id = `LOG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    await db.query(
      `INSERT INTO audit_logs (id, user_id, module_name, action, details, old_value, new_value, reference_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId || null, moduleName, action, details, oldValue, newValue, referenceId]
    );
  } catch (err) {
    console.error('[AuditLog] Failed to write:', err.message);
  }
}

module.exports = createAuditLog;
