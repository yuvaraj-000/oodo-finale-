import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items }) {
  return (
    <div className="flex items-center gap-1.5 text-[12.5px] mb-5">
      <Home size={12} className="text-slate-400" />
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight size={12} className="text-slate-300" />
          {item.to ? (
            <Link to={item.to} className="text-slate-500 hover:text-indigo-500 transition-colors font-medium">{item.label}</Link>
          ) : (
            <span className={i === items.length - 1 ? 'text-indigo-500 font-semibold' : 'text-slate-500 font-medium'}>{item.label}</span>
          )}
        </span>
      ))}
    </div>
  );
}
