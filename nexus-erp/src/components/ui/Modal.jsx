import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTheme } from '../../store/themeStore';

// Size → concrete pixel widths — no Tailwind width classes on the panel itself
const SIZE_STYLES = {
  sm:  { width: '90%', maxWidth: '480px',  minWidth: '320px' },
  md:  { width: '90%', maxWidth: '680px',  minWidth: '350px' },
  lg:  { width: '92%', maxWidth: '1000px', minWidth: '350px' },
  xl:  { width: '95%', maxWidth: '1200px', minWidth: '350px' },
};

export default function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const { isDark } = useTheme();

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else      document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const bg     = isDark ? '#0d0c1d'                 : '#ffffff';
  const border = isDark ? 'rgba(99,102,241,0.28)'   : '#e2e8f0';
  const hdBdr  = isDark ? 'rgba(99,102,241,0.15)'   : '#f1f5f9';
  const titleC = isDark ? '#e8e6ff'                 : '#1e293b';
  const ftBg   = isDark ? 'rgba(19,18,42,0.85)'     : '#f8fafc';
  const shadow = isDark
    ? '0 0 0 1px rgba(99,102,241,0.22), 0 24px 64px rgba(0,0,0,0.75), 0 0 40px rgba(99,102,241,0.1)'
    : '0 24px 64px rgba(0,0,0,0.16), 0 4px 20px rgba(0,0,0,0.08)';

  const sizeStyle = SIZE_STYLES[size] || SIZE_STYLES.lg;

  return (
    <AnimatePresence>
      {open && (
        /* Full-screen centring shell */
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px',
          }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute', inset: 0,
              background: isDark ? 'rgba(0,0,0,0.72)' : 'rgba(15,14,23,0.48)',
              backdropFilter: 'blur(6px)',
            }}
            onClick={onClose}
          />

          {/* Panel — explicit pixel dimensions, no Tailwind width classes */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1,    y: 0  }}
            exit={{   opacity: 0, scale: 0.95, y: 24 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            style={{
              position: 'relative',
              width:     sizeStyle.width,
              maxWidth:  sizeStyle.maxWidth,
              minWidth:  sizeStyle.minWidth,
              maxHeight: '92vh',
              display:   'flex',
              flexDirection: 'column',
              borderRadius: '20px',
              overflow: 'hidden',
              background: bg,
              border: `1px solid ${border}`,
              boxShadow: shadow,
            }}
          >
            {/* ── Header ──────────────────────────────────────── */}
            <div
              style={{
                flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '22px 28px 20px',
                borderBottom: `1px solid ${hdBdr}`,
              }}
            >
              <h3
                style={{
                  fontFamily: 'Manrope, Poppins, sans-serif',
                  fontSize: '22px', fontWeight: 800, color: titleC,
                  margin: 0, lineHeight: 1.2,
                }}
              >
                {title}
              </h3>
              <button
                onClick={onClose}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'transparent',
                  color: isDark ? '#6366f1' : '#94a3b8',
                  transition: 'background 0.15s',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = isDark ? 'rgba(99,102,241,0.18)' : '#f1f5f9'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Body (scrollable) ───────────────────────────── */}
            <div
              style={{
                flex: 1, overflowY: 'auto', overflowX: 'hidden',
                padding: '28px',
              }}
              className="custom-scrollbar"
            >
              {children}
            </div>

            {/* ── Footer ──────────────────────────────────────── */}
            {footer && (
              <div
                style={{
                  flexShrink: 0,
                  padding: '16px 28px',
                  borderTop: `1px solid ${hdBdr}`,
                  background: ftBg,
                  display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px',
                }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
