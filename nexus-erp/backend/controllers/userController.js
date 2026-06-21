const bcrypt = require('bcryptjs');
const db = require('../config/db');
const createAuditLog = require('../utils/createAuditLog');
const { loadUser } = require('../middleware/authMiddleware');

async function fetchUserWithPermissions(userId) {
  return loadUser(userId);
}

const getUsers = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, department, position, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('getUsers:', err);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await fetchUserWithPermissions(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('getUserById:', err);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, position, status, permissions } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });

    const [exist] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exist.length) return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password || 'user123', 10);
    const id = `USR-${Date.now().toString(36).toUpperCase()}`;

    await db.query(
      `INSERT INTO users (id, name, email, password, role, department, position, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, email, hashed, (role || 'USER').toUpperCase(), department || '', position || '', status || 'ACTIVE']
    );

    if (permissions && typeof permissions === 'object') {
      for (const [moduleName, perms] of Object.entries(permissions)) {
        await db.query(
          `INSERT INTO user_permissions (user_id, module_name, can_view, can_create, can_edit, can_delete, can_confirm, can_approve, can_receive, can_produce)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, moduleName,
            perms.view ? 1 : 0, perms.create ? 1 : 0, perms.edit ? 1 : 0, perms.delete ? 1 : 0,
            perms.confirm ? 1 : 0, perms.approve ? 1 : 0, perms.receive ? 1 : 0, perms.produce ? 1 : 0]
        );
      }
    }

    await createAuditLog({ userId: req.user.id, moduleName: 'users', action: 'Created',
      details: `Created user ${email}`, referenceId: id });

    res.status(201).json(await fetchUserWithPermissions(id));
  } catch (err) {
    console.error('createUser:', err);
    res.status(500).json({ message: 'Failed to create user' });
  }
};

const updateUser = async (req, res) => {
  try {
    const [exist] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!exist[0]) return res.status(404).json({ message: 'User not found' });

    const { name, email, password, role, department, position, status } = req.body;
    let hashedPassword = exist[0].password;
    if (password) hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      `UPDATE users SET name=COALESCE(?, name), email=COALESCE(?, email), password=?,
       role=COALESCE(?, role), department=COALESCE(?, department), position=COALESCE(?, position),
       status=COALESCE(?, status) WHERE id=?`,
      [name, email, hashedPassword, role?.toUpperCase(), department, position, status, req.params.id]
    );

    await createAuditLog({ userId: req.user.id, moduleName: 'users', action: 'Updated',
      details: `Updated user ${email || exist[0].email}`, referenceId: req.params.id });

    res.json(await fetchUserWithPermissions(req.params.id));
  } catch (err) {
    console.error('updateUser:', err);
    res.status(500).json({ message: 'Failed to update user' });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const [exist] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!exist[0]) return res.status(404).json({ message: 'User not found' });

    const newStatus = exist[0].status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await db.query('UPDATE users SET status = ? WHERE id = ?', [newStatus, req.params.id]);

    await createAuditLog({ userId: req.user.id, moduleName: 'users', action: 'Status Changed',
      details: `User ${exist[0].email} set to ${newStatus}`, referenceId: req.params.id });

    res.json(await fetchUserWithPermissions(req.params.id));
  } catch (err) {
    console.error('updateUserStatus:', err);
    res.status(500).json({ message: 'Failed to update user status' });
  }
};

const updateUserPermissions = async (req, res) => {
  try {
    const [exist] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (!exist[0]) return res.status(404).json({ message: 'User not found' });

    const { permissions } = req.body;
    if (!permissions) return res.status(400).json({ message: 'Permissions object required' });

    await db.query('DELETE FROM user_permissions WHERE user_id = ?', [req.params.id]);

    for (const [moduleName, perms] of Object.entries(permissions)) {
      await db.query(
        `INSERT INTO user_permissions (user_id, module_name, can_view, can_create, can_edit, can_delete, can_confirm, can_approve, can_receive, can_produce)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.params.id, moduleName,
          perms.view ? 1 : 0, perms.create ? 1 : 0, perms.edit ? 1 : 0, perms.delete ? 1 : 0,
          perms.confirm ? 1 : 0, perms.approve ? 1 : 0, perms.receive ? 1 : 0, perms.produce ? 1 : 0]
      );
    }

    await createAuditLog({ userId: req.user.id, moduleName: 'users', action: 'Permissions Updated',
      details: `Updated permissions for user ${req.params.id}`, referenceId: req.params.id });

    res.json(await fetchUserWithPermissions(req.params.id));
  } catch (err) {
    console.error('updateUserPermissions:', err);
    res.status(500).json({ message: 'Failed to update permissions' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const [exist] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!exist[0]) return res.status(404).json({ message: 'User not found' });
    if (exist[0].role === 'ADMIN') return res.status(400).json({ message: 'Cannot delete admin user' });

    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    await createAuditLog({ userId: req.user.id, moduleName: 'users', action: 'Deleted',
      details: `Deleted user ${exist[0].email}`, referenceId: req.params.id });

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('deleteUser:', err);
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

module.exports = {
  getUsers, getUserById, createUser, updateUser, updateUserStatus, updateUserPermissions, deleteUser,
};
