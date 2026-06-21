import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:   'gradient-bg text-white shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-200 hover:brightness-105 active:scale-[0.98]',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]',
  outline:   'border border-indigo-200 text-indigo-600 hover:bg-indigo-50 active:scale-[0.98]',
  danger:    'bg-red-500 text-white hover:bg-red-600 shadow-md shadow-red-200 active:scale-[0.98]',
  ghost:     'text-slate-600 hover:bg-slate-100 active:scale-[0.98]',
  success:   'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-200 active:scale-[0.98]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-[12.5px] gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-[13.5px] gap-2 rounded-xl',
  lg: 'px-5 py-2.5 text-[14.5px] gap-2 rounded-xl',
};

export default function Button({ children, variant = 'primary', size = 'md', icon: Icon, onClick, disabled = false, loading = false, className = '' }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 ${VARIANTS[variant]} ${SIZES[size]} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : Icon && <Icon size={size === 'sm' ? 13 : 15} />}
      {children}
    </button>
  );
}
