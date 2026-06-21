const jwt = require('jsonwebtoken');
const db = require('../config/db');

async function loadUser(userId) {
  const [rows] = await db.query(
    'SELECT id, name, email, role, department, position, status FROM users WHERE id = ?',
    [userId]
  );
  const row = rows[0];
  if (!row) return null;

  let permissions = {};
  if (row.role === 'ADMIN') {
    permissions = { '*': true };
  } else {
    const [perms] = await db.query('SELECT * FROM user_permissions WHERE user_id = ?', [userId]);
    perms.forEach((p) => {
      permissions[p.module_name] = {
        view: !!p.can_view,
        create: !!p.can_create,
        edit: !!p.can_edit,
        delete: !!p.can_delete,
        confirm: !!p.can_confirm,
        approve: !!p.can_approve,
        receive: !!p.can_receive,
        produce: !!p.can_produce,
      };
    });
  }

  const initials = row.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return { ...row, initials, permissions };
}

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await loadUser(decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.status === 'INACTIVE') return res.status(401).json({ message: 'Account is inactive' });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired, please log in again' });
    }
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

module.exports = { protect, loadUser };
