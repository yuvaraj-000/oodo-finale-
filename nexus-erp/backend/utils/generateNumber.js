/**
 * Generate a sequential document number with prefix.
 * Falls back to timestamp if DB query fails.
 */
async function generateNumber(db, table, column, prefix) {
  try {
    const [rows] = await db.query(
      `SELECT ${column} FROM ${table} ORDER BY created_at DESC LIMIT 1`
    );
    if (rows.length === 0) {
      return `${prefix}-${new Date().getFullYear()}-0001`;
    }
    const last = rows[0][column];
    const parts = last.split('-');
    const seq = parseInt(parts[parts.length - 1], 10);
    const next = String(seq + 1).padStart(4, '0');
    return `${prefix}-${new Date().getFullYear()}-${next}`;
  } catch {
    return `${prefix}-${Date.now().toString(36).toUpperCase()}`;
  }
}

module.exports = generateNumber;
