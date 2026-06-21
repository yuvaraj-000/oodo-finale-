const bcrypt = require('bcryptjs');
const db = require('../config/db');
const generateToken = require('../utils/generateToken');

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const row = rows[0];
    if (!row) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, row.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    if (row.status === 'INACTIVE')
      return res.status(403).json({ message: 'Account is inactive. Contact your administrator.' });

    // Load permissions for non-admin
    let permissions = {};
    if (row.role !== 'ADMIN') {
      const [perms] = await db.query(
        'SELECT * FROM user_permissions WHERE user_id = ?', [row.id]
      );
      perms.forEach((p) => {
        permissions[p.module_name] = {
          view:    !!p.can_view,
          create:  !!p.can_create,
          edit:    !!p.can_edit,
          delete:  !!p.can_delete,
          confirm: !!p.can_confirm,
          approve: !!p.can_approve,
          receive: !!p.can_receive,
          produce: !!p.can_produce,
        };
      });
    } else {
      // Admin has full access to everything
      permissions = { '*': true };
    }

    const initials = row.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

    res.json({
      token: generateToken(row.id),
      user: {
        id:          row.id,
        name:        row.name,
        email:       row.email,
        role:        row.role,
        department:  row.department,
        position:    row.position,
        status:      row.status,
        initials,
        permissions,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, department, position } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email, and password are required' });

    const [exist] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exist.length) return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const id = `USR-${Date.now().toString(36).toUpperCase()}`;

    await db.query(
      `INSERT INTO users (id, name, email, password, role, department, position, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
      [id, name, email, hashed, (role || 'USER').toUpperCase(), department || '', position || '']
    );

    res.status(201).json({ token: generateToken(id), message: 'User registered successfully' });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  const { loadUser } = require('../middleware/authMiddleware');
  const user = await loadUser(req.user.id);
  res.json(user);
};

module.exports = { login, register, getMe };
