const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') return next();
  res.status(403).json({ message: 'Admin access required' });
};

const checkPermission = (module, action = 'view') => (req, res, next) => {
  if (req.user.role === 'ADMIN' || req.user.permissions?.['*']) return next();

  const perms = req.user.permissions?.[module];
  if (!perms) return res.status(403).json({ message: 'Access denied' });

  if (action === 'view' && !perms.view) {
    return res.status(403).json({ message: 'Access denied' });
  }
  if (action !== 'view' && perms[action] !== true) {
    return res.status(403).json({ message: `Permission denied: ${module}.${action}` });
  }
  next();
};

module.exports = { adminOnly, checkPermission };
