import { useTheme } from '../../store/themeStore';

export default function Card({ children, className = '', title, subtitle, actions, noPadding = false, glass = false }) {
  const { isDark } = useTheme();

  const bg     = isDark ? '#0d0c1d' : '#ffffff';
  const border = isDark ? 'rgba(99,102,241,0.18)' : '#e8ecf4';
  const shadow = isDark
    ? '0 0 0 1px rgba(99,102,241,0.1), 0 4px 24px rgba(0,0,0,0.4)'
    : '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)';
  const hdrBdr = isDark ? 'rgba(99,102,241,0.14)' : '#f1f5f9';
  const ttl    = isDark ? '#e8e6ff' : '#1e293b';
  const sub    = isDark ? 'rgba(232,230,255,0.45)' : '#64748b';

  const baseClass = glass
    ? `glass-card rounded-2xl overflow-hidden ${className}`
    : `rounded-2xl overflow-hidden ${className}`;

  return (
    <div className={baseClass} style={!glass ? { background: bg, border: `1px solid ${border}`, boxShadow: shadow } : {}}>
      {(title || actions) && (
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${hdrBdr}` }}>
          <div>
            {title && <h3 className="font-bold text-[18px]" style={{ fontFamily: 'Manrope, sans-serif', color: ttl }}>{title}</h3>}
            {subtitle && <p className="text-[13.5px] mt-0.5" style={{ color: sub }}>{subtitle}</p>}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </div>
  );
}
