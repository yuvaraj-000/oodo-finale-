import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ShoppingCart, Package, Truck, Factory, BarChart2, Sparkles } from 'lucide-react';
import { useTheme } from '../../store/themeStore';

const ACTIONS = [
  { label: 'Create Sales Order',       icon: ShoppingCart, route: '/sales',        color: 'bg-indigo-500 hover:bg-indigo-600', shadow: 'shadow-indigo-500/30' },
  { label: 'Add Product',              icon: Package,      route: '/products',     color: 'bg-violet-500 hover:bg-violet-600', shadow: 'shadow-violet-500/30' },
  { label: 'Create Purchase Order',    icon: Truck,        route: '/purchase',     color: 'bg-amber-500  hover:bg-amber-600',  shadow: 'shadow-amber-500/30'  },
  { label: 'Start Manufacturing Order',icon: Factory,      route: '/manufacturing',color: 'bg-emerald-500 hover:bg-emerald-600',shadow: 'shadow-emerald-500/30'},
  { label: 'Business Intelligence',    icon: BarChart2,    route: '/intelligence', color: 'bg-cyan-500   hover:bg-cyan-600',   shadow: 'shadow-cyan-500/30'   },
  { label: 'Ask AI Assistant',         icon: Sparkles,     route: '/dashboard',    color: 'bg-rose-500   hover:bg-rose-600',   shadow: 'shadow-rose-500/30'   },
];

export default function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const handleAction = (route) => {
    navigate(route);
    setOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

      {/* Action items */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 -z-10"
              onClick={() => setOpen(false)}
            />

            {/* Items — stagger from bottom */}
            {[...ACTIONS].reverse().map((action, i) => {
              const Icon = action.icon;
              const idx  = ACTIONS.length - 1 - i;
              return (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, x: 20, scale: 0.85 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.85 }}
                  transition={{ duration: 0.2, delay: i * 0.04 }}
                  className="flex items-center gap-3"
                >
                  {/* Label */}
                  <motion.span
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 + 0.06 }}
                    className={`text-[12.5px] font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-lg ${
                      isDark ? 'bg-[#1a1928] text-slate-200 border border-white/10' : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {action.label}
                  </motion.span>

                  {/* Icon button */}
                  <button
                    onClick={() => handleAction(action.route)}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg ${action.color} ${action.shadow} transition-all active:scale-95`}
                  >
                    <Icon size={18} />
                  </button>
                </motion.div>
              );
            })}
          </>
        )}
      </AnimatePresence>

      {/* Main FAB */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/40 transition-all"
        style={{
          background: open
            ? isDark ? '#1a1928' : '#f1f5f9'
            : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        }}
      >
        <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.2 }}>
          {open
            ? <X size={22} className={isDark ? 'text-slate-300' : 'text-slate-600'} />
            : <Plus size={24} className="text-white" />
          }
        </motion.div>
      </motion.button>
    </div>
  );
}
