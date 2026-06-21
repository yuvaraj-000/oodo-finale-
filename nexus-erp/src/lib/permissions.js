export const ADMIN_CREDENTIALS = { email: 'admin@nexus.com', password: 'admin123', role: 'admin' };
export const USER_CREDENTIALS = { email: 'user@nexus.com', password: 'user123', role: 'user' };

export const ADMIN_ONLY_ROUTES = ['/users', '/audit-logs', '/design-system'];

export const ROUTE_PERMISSIONS = {
  admin: ['*'],
  user: [
    '/',
    '/dashboard',
    '/products',
    '/products/:id',
    '/bom',
    '/bom/:id',
    '/manufacturing',
    '/manufacturing/:id',
    '/sales',
    '/sales/:id',
    '/purchase',
    '/purchase/:id',
  ],
};

export function canAccessRoute(role, path) {
  if (role === 'admin') return true;
  const allowed = ROUTE_PERMISSIONS.user;
  return allowed.some((route) => {
    if (route.includes(':')) {
      const pattern = route.replace(/:[^/]+/g, '[^/]+');
      return new RegExp(`^${pattern}$`).test(path);
    }
    return route === path;
  });
}

export function canDelete(role) {
  return role === 'admin';
}

export function canEditRestricted(role) {
  return role === 'admin';
}

export function canAccessUsers(role) {
  return role === 'admin';
}

export function canAccessAuditLogs(role) {
  return role === 'admin';
}
