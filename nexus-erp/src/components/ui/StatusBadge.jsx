const STATUS_MAP = {
  Draft:                { cls: 'badge-neutral',  dot: '#94a3b8' },
  Confirmed:            { cls: 'badge-info',     dot: '#3b82f6' },
  'In Progress':        { cls: 'badge-purple',   dot: '#9333ea' },
  'In Stock':           { cls: 'badge-success',  dot: '#10b981' },
  'Low Stock':          { cls: 'badge-warning',  dot: '#f59e0b' },
  'Out of Stock':       { cls: 'badge-error',    dot: '#ef4444' },
  Delivered:            { cls: 'badge-success',  dot: '#10b981' },
  Received:             { cls: 'badge-success',  dot: '#10b981' },
  'Partially Delivered':{ cls: 'badge-warning',  dot: '#f59e0b' },
  'Partially Received': { cls: 'badge-warning',  dot: '#f59e0b' },
  Completed:            { cls: 'badge-success',  dot: '#10b981' },
  Active:               { cls: 'badge-success',  dot: '#10b981' },
  Inactive:             { cls: 'badge-neutral',  dot: '#94a3b8' },
  Cancelled:            { cls: 'badge-error',    dot: '#ef4444' },
  info:                 { cls: 'badge-info',     dot: '#3b82f6' },
  warning:              { cls: 'badge-warning',  dot: '#f59e0b' },
  error:                { cls: 'badge-error',    dot: '#ef4444' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || { cls: 'badge-neutral', dot: '#94a3b8' };
  return (
    <span className={`badge ${config.cls}`}>
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: config.dot }} />
      {status}
    </span>
  );
}
