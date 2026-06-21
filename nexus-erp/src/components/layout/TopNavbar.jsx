import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, ChevronDown, LogOut, User, Settings, X, CheckCheck,
  Sun, Moon, Package, ShoppingCart, Factory, Truck, Shield,
  AlertTriangle, CheckCircle, Clock, ArrowRight, Trash2,
} from 'lucide-react';
import { useAuth } from '../../store/authStore';
import { useData } from '../../store/dataStore';
import { useTheme } from '../../store/themeStore';

const PRIORITY_CFG = {
  critical: { dot: 'bg-red-500',     badge: 'bg-red-100 text-red-700'         },
  warning:  { dot: 'bg-amber-500',   badge: 'bg-amber-100 text-amber-700'     },
  success:  { dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
  info:     { dot: 'bg-indigo-500',  badge: 'bg-indigo-100 text-indigo-700'   },
};

const MODULE_ICON = {
  Inventory: Package, 'Purchase Orders': Truck,
  Manufacturing: Factory, Sales: ShoppingCart, Audit: Shield,
};

function NotifRow({ n, onAction, onMarkRead, onDelete, isDark }) {
  const cfg = PRIORITY_CFG[n.priority || 'info'];
  const Icon = MODULE_ICON[n.module] || Bell;
  const row = isDark
    ? (!n.read ? 'bg-indigo-950/40 border-white/5' : 'border-white/5 hover:bg-white/5')
    : (!n.read ? 'bg-indigo-50/60 border-slate-100' : 'border-slate-50 hover:bg-slate-50');
  return (
    <motion.div layout initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
      className={`group px-4 py-3 border-b last:border-0 transition-colors cursor-pointer ${row}`}
      onClick={() => onMarkRead(n.id)}>
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0 mt-0.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-white/8' : 'bg-slate-100'}`}>
            <Icon size={14} className={isDark ? 'text-slate-300' : 'text-slate-500'} />
          </div>
          {!n.read && <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${cfg.dot} ring-2 ${isDark ? 'ring-[#12111e]' : 'ring-white'}`} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${cfg.badge}`}>{n.module || 'System'}</span>
            <span className={`text-[10.5px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{n.time}</span>
          </div>
          <p className={`text-[12.5px] font-semibold leading-snug ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{n.title}</p>
          <p className={`text-[11.5px] mt-0.5 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{n.message}</p>
          {n.action && (
            <button onClick={(e) => { e.stopPropagation(); onAction(n); }}
              className="mt-2 flex items-center gap-1 text-[11.5px] font-semibold text-indigo-500 hover:text-indigo-400 transition-colors">
              {n.action} <ArrowRight size={10} />
            </button>
          )}
        </div>
        <button onClick={(e) => { e.stopPropagation(); onDelete(n.id); }}
          className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md ${isDark ? 'hover:bg-white/10 text-slate-500' : 'hover:bg-slate-200 text-slate-400'}`}>
          <Trash2 size={11} />
        </button>
      </div>
    </motion.div>
  );
}

export default function TopNavbar({ title, searchPlaceholder = 'Search… (Ctrl + K)', onSearch, searchValue = '' }) {
  const [notifOpen, setNotifOpen]   = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('all');
  const { user, logout }            = useAuth();
  const { data, updateNotifications } = useData();
  const { toggle, isDark }          = useTheme();
  const navigate                    = useNavigate();
  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.key === 'k') { e.preventDefault(); document.getElementById('global-search')?.focus(); }
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('keydown', handler);
    document.addEventListener('mousedown', handler);
    return () => { document.removeEventListener('keydown', handler); document.removeEventListener('mousedown', handler); };
  }, []);

  // Enrich notifications with live AI-detected alerts
  const enrichedNotifs = [
    ...data.notifications,
    ...data.products.filter((p) => p.stock <= p.minStock).map((p) => ({
      id: `auto-stock-${p.id}`, title: p.stock === 0 ? 'Out of Stock' : 'Low Stock Alert',
      message: `${p.name} — ${p.stock} units left (min: ${p.minStock}).`,
      time: 'Now', read: false, priority: p.stock === 0 ? 'critical' : 'warning',
      module: 'Inventory', action: 'Create Purchase Order', actionRoute: '/purchase',
    })),
    ...data.purchaseOrders.filter((o) => o.status !== 'Received' && o.dueDate && new Date(o.dueDate) < new Date()).map((o) => ({
      id: `auto-po-${o.id}`, title: 'Purchase Order Overdue',
      message: `${o.id} from ${o.vendor} — past due ${o.dueDate}.`,
      time: o.dueDate, read: false, priority: 'critical',
      module: 'Purchase Orders', action: 'Review PO', actionRoute: '/purchase',
    })),
    ...data.manufacturingOrders.filter((o) => o.status === 'Completed').map((o) => ({
      id: `auto-mfg-${o.id}`, title: 'Manufacturing Complete',
      message: `${o.product} finished on ${o.line}.`,
      time: o.dueDate, read: true, priority: 'success', module: 'Manufacturing', action: null,
    })),
    ...data.auditLogs.filter((l) => l.severity === 'error').slice(0, 2).map((l) => ({
      id: `auto-audit-${l.id}`, title: 'Audit Risk Detected',
      message: l.details, time: new Date(l.timestamp).toLocaleDateString(),
      read: false, priority: 'critical', module: 'Audit', action: 'View Audit', actionRoute: '/audit-logs',
    })),
  ];

  const filtered = notifFilter === 'all' ? enrichedNotifs
    : notifFilter === 'unread' ? enrichedNotifs.filter((n) => !n.read)
    : enrichedNotifs.filter((n) => n.priority === notifFilter);

  const unread   = enrichedNotifs.filter((n) => !n.read).length;
  const critical = enrichedNotifs.filter((n) => n.priority === 'critical').length;

  const markAllRead = () => updateNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead    = (id) => { if (!id.startsWith('auto-')) updateNotifications((p) => p.map((n) => n.id === id ? { ...n, read: true } : n)); };
  const deleteNotif = (id) => { if (!id.startsWith('auto-')) updateNotifications((p) => p.filter((n) => n.id !== id)); };
  const handleAction = (n) => { if (n.actionRoute) { navigate(n.actionRoute); setNotifOpen(false); } };

  // Theme tokens
  const hBg  = isDark ? 'rgba(10,10,18,0.94)'    : 'rgba(255,255,255,0.92)';
  const hBdr = isDark ? 'rgba(255,255,255,0.07)'  : '#e2e8f0';
  const ttl  = isDark ? '#f1f0ff'                 : '#1e293b';
  const sBg  = isDark ? 'rgba(255,255,255,0.06)'  : '#f8fafc';
  const sBdr = isDark ? 'rgba(255,255,255,0.1)'   : '#e2e8f0';
  const sClr = isDark ? '#c7d2fe'                 : '#475569';
  const iBt  = isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-white/8' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100';
  const dBg  = isDark ? '#12111e'                 : '#ffffff';
  const dBdr = isDark ? 'rgba(255,255,255,0.08)'  : '#f1f5f9';
  const dSh  = isDark ? '0 8px 32px rgba(0,0,0,0.6)' : '0 8px 32px rgba(0,0,0,0.12)';
  const sub  = isDark ? 'text-slate-400'          : 'text-slate-500';
  const lbl  = isDark ? 'text-slate-200'          : 'text-slate-700';

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-3.5 border-b"
      style={{ background: hBg, backdropFilter: 'blur(14px)', borderColor: hBdr }}>

      {/* Title */}
      <div className="flex items-center gap-3 pl-8 lg:pl-0">
        <h2 className="font-bold text-[17px] truncate" style={{ fontFamily: 'Manrope, sans-serif', color: ttl }}>{title}</h2>
      </div>

      {/* Search */}
      <div className="hidden md:flex flex-1 max-w-sm mx-8">
        <div className="relative w-full">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none" />
          <input id="global-search" value={searchValue} onChange={(e) => onSearch?.(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-9 py-2 text-[13.5px] rounded-xl outline-none transition-all"
            style={{ background: sBg, border: `1.5px solid ${sBdr}`, color: sClr }}
            onFocus={(e) => { e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.15)'; }}
            onBlur={(e)  => { e.target.style.borderColor=sBdr; e.target.style.boxShadow='none'; }} />
          {searchValue && <button onClick={() => onSearch?.('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={13} /></button>}
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1.5">

        {/* Theme toggle */}
        <motion.button onClick={toggle} whileTap={{ scale: 0.88 }}
          className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${iBt}`}
          title={isDark ? 'Light mode' : 'Dark mode'}>
          <AnimatePresence mode="wait">
            {isDark
              ? <motion.span key="sun"  initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><Sun size={17} /></motion.span>
              : <motion.span key="moon" initial={{ rotate: 90, opacity: 0 }}  animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Moon size={17} /></motion.span>
            }
          </AnimatePresence>
        </motion.button>

        {/* Bell */}
        <div ref={notifRef} className="relative">
          <button onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all ${iBt}`}>
            <Bell size={18} />
            {unread > 0 && (
              <span className={`absolute top-1 right-1 min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center text-[9px] font-bold text-white ${critical > 0 ? 'bg-red-500' : 'bg-indigo-500'} ring-2 ${isDark ? 'ring-[#0a0a12]' : 'ring-white'}`}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }} transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-96 rounded-2xl overflow-hidden z-50"
                style={{ background: dBg, border: `1px solid ${dBdr}`, boxShadow: dSh }}>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${dBdr}` }}>
                  <div className="flex items-center gap-2">
                    <h4 className={`font-bold text-[13.5px] ${lbl}`} style={{ fontFamily: 'Manrope, sans-serif' }}>Notifications</h4>
                    {unread > 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500 text-white">{unread}</span>}
                  </div>
                  {unread > 0 && <button onClick={markAllRead} className="flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-400 font-semibold"><CheckCheck size={12} /> Mark all read</button>}
                </div>

                {/* Filter tabs */}
                <div className="flex gap-1 px-3 py-2" style={{ borderBottom: `1px solid ${dBdr}` }}>
                  {[['all','All'],['unread','Unread'],['critical','Critical'],['warning','Warning']].map(([v,l]) => (
                    <button key={v} onClick={() => setNotifFilter(v)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all ${notifFilter===v ? 'bg-indigo-600 text-white' : isDark ? `${sub} hover:bg-white/8` : `${sub} hover:bg-slate-100`}`}>
                      {l}
                    </button>
                  ))}
                </div>

                {/* List */}
                <div className="max-h-80 overflow-y-auto custom-scrollbar">
                  <AnimatePresence>
                    {filtered.length === 0
                      ? <div className={`py-10 text-center text-[13px] ${sub}`}><Bell size={20} className="mx-auto mb-2 opacity-30" />No notifications</div>
                      : filtered.map((n) => <NotifRow key={n.id} n={n} onAction={handleAction} onMarkRead={markRead} onDelete={deleteNotif} isDark={isDark} />)
                    }
                  </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="px-4 py-2.5 flex items-center justify-between" style={{ borderTop: `1px solid ${dBdr}` }}>
                  <span className={`text-[10.5px] ${sub}`}>{enrichedNotifs.length} total</span>
                  <button onClick={() => { navigate('/audit-logs'); setNotifOpen(false); }}
                    className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1">
                    Audit log <ArrowRight size={10} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl transition-all ${isDark ? 'hover:bg-white/8' : 'hover:bg-slate-100'}`}>
            <img src={user?.avatar} alt={user?.name} className="w-7 h-7 rounded-lg object-cover ring-2 ring-indigo-400/50" />
            <div className="hidden sm:block text-left">
              <p className={`text-[12.5px] font-semibold leading-none ${lbl}`}>{user?.name?.split(' ')[0]}</p>
              <p className={`text-[11px] mt-0.5 capitalize ${sub}`}>{user?.role}</p>
            </div>
            <ChevronDown size={13} className={sub} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }} transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-52 rounded-2xl overflow-hidden z-50"
                style={{ background: dBg, border: `1px solid ${dBdr}`, boxShadow: dSh }}>
                <div className="px-4 py-3" style={{ borderBottom: `1px solid ${dBdr}` }}>
                  <p className={`text-[13px] font-semibold ${lbl}`}>{user?.name}</p>
                  <p className={`text-[12px] ${sub}`}>{user?.email}</p>
                </div>
                <div className="p-1.5">
                  <button className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors ${isDark ? `${lbl} hover:bg-white/8` : 'text-slate-600 hover:bg-slate-50'}`}><User size={14} /> Profile</button>
                  <button onClick={() => { navigate('/design-system'); setProfileOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors ${isDark ? `${lbl} hover:bg-white/8` : 'text-slate-600 hover:bg-slate-50'}`}><Settings size={14} /> Settings</button>
                  <div className="mt-1 pt-1" style={{ borderTop: `1px solid ${dBdr}` }}>
                    <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] text-red-500 hover:bg-red-500/10 font-medium"><LogOut size={14} /> Sign Out</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
