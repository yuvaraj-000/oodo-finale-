import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, Truck, Factory, GitBranch,
  Users, ScrollText, Settings, ChevronLeft, ChevronRight,
  Zap, LogOut,
} from 'lucide-react';
import { useAuth } from '../../store/authStore';
import { canAccessUsers, canAccessAuditLogs } from '../../lib/permissions';

const NAV_ITEMS = [
  { path: '/dashboard',    label: 'Dashboard',      icon: LayoutDashboard, section: 'main' },
  { path: '/products',     label: 'Products',        icon: Package,         section: 'main' },
  { path: '/sales',        label: 'Sales',           icon: ShoppingCart,    section: 'main' },
  { path: '/purchase',     label: 'Purchase',        icon: Truck,           section: 'main' },
  { path: '/manufacturing',label: 'Manufacturing',   icon: Factory,         section: 'operations' },
  { path: '/bom',          label: 'Bill of Materials',icon: GitBranch,      section: 'operations' },
  { path: '/users',        label: 'Users',           icon: Users,           section: 'admin', adminOnly: true },
  { path: '/audit-logs',   label: 'Audit Logs',      icon: ScrollText,      section: 'admin', adminOnly: true },
  { path: '/design-system',label: 'Settings',        icon: Settings,        section: 'admin', adminOnly: true },
];

const SECTION_LABELS = { main: 'Main Menu', operations: 'Operations', admin: 'Administration' };

export default function Sidebar({ mobileOpen, onClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { role, user, logout } = useAuth();

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly) {
      if (item.path === '/users') return canAccessUsers(role);
      if (item.path === '/audit-logs') return canAccessAuditLogs(role);
      return role === 'admin';
    }
    return true;
  });

  const sections = [...new Set(visibleItems.map((i) => i.section))];
  const sidebarW = collapsed ? 68 : 268;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/8">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-md flex-shrink-0">
                <Zap size={16} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold text-[15px] leading-none tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>KUDOO</p>
                <p className="text-white/40 text-[10px] font-medium tracking-widest uppercase mt-0.5">Enterprise ERP</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {collapsed && (
          <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center shadow-md mx-auto">
            <Zap size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all ml-auto"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 custom-scrollbar">
        {sections.map((section) => {
          const sectionItems = visibleItems.filter((i) => i.section === section);
          return (
            <div key={section} className="mb-1">
              {!collapsed && (
                <p className="px-4 mb-1 mt-3 text-[10px] font-semibold uppercase tracking-widest text-white/25">
                  {SECTION_LABELS[section]}
                </p>
              )}
              {sectionItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    title={collapsed ? item.label : undefined}
                    className={`nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center px-0 mx-2' : ''}`}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {active && !collapsed && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User profile */}
      <div className={`border-t border-white/8 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <img src={user?.avatar} alt={user?.name} className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/40" />
            <div className="flex-1 min-w-0">
              <p className="text-white text-[13px] font-semibold truncate leading-none">{user?.name}</p>
              <p className="text-white/40 text-[11px] truncate mt-0.5">{user?.title}</p>
            </div>
            <button
              onClick={logout}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button onClick={logout} title="Sign out" className="w-8 h-8 flex items-center justify-center rounded-lg text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut size={15} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={onClose} />
      )}

      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: sidebarW }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:flex fixed left-0 top-0 h-full flex-col z-50 overflow-hidden"
        style={{ background: '#0f0e17' }}
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden fixed left-0 top-0 h-full w-[268px] flex flex-col z-50"
            style={{ background: '#0f0e17' }}
          >
            {sidebarContent}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
