import { useState, useMemo } from 'react';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import { useData } from '../../store/dataStore';
import { downloadCSV } from '../../lib/csv';

export default function AuditLogsPage() {
  const { data, resetData } = useData();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => data.auditLogs.filter((log) => {
    const matchSearch = !search || log.user.toLowerCase().includes(search.toLowerCase()) || log.details.toLowerCase().includes(search.toLowerCase()) || log.module.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || log.severity === filter || log.module === filter;
    return matchSearch && matchFilter;
  }), [data.auditLogs, search, filter]);

  const handleExport = () => {
    downloadCSV('audit-logs.csv', ['Timestamp', 'User', 'Action', 'Module', 'Details', 'Severity'],
      filtered.map((l) => [l.timestamp, l.user, l.action, l.module, l.details, l.severity]));
  };

  return (
    <main className="min-h-screen">
      <TopNavbar title="Audit Logs & Activity History" searchValue={search} onSearch={setSearch} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <div className="flex justify-between items-center mb-lg">
          <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Audit Logs' }]} />
          <div className="flex gap-3">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">
              <option value="all">All</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              {['Products', 'Sales Orders', 'Purchase Orders', 'Manufacturing', 'Users', 'BoM'].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low"><Icon name="download" /> Export</button>
            <button onClick={resetData} className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest text-primary rounded-lg font-label-md"><Icon name="refresh" /> Refresh Data</button>
          </div>
        </div>

        <div className="glass-card rounded-xl border border-outline-variant overflow-hidden">
          <div className="px-lg py-md bg-surface-container-low border-b border-outline-variant flex items-center gap-3">
            <Icon name="history" className="text-primary" />
            <h2 className="font-headline-sm text-headline-sm">Activity Timeline</h2>
            <span className="ml-auto text-label-md text-on-surface-variant">{filtered.length} entries</span>
          </div>
          <div className="divide-y divide-outline-variant/30">
            {filtered.map((log) => (
              <div key={log.id} className="px-lg py-4 hover:bg-surface-container-low transition-colors flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  log.severity === 'error' ? 'bg-error-container text-error' :
                  log.severity === 'warning' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' :
                  'bg-primary-container/10 text-primary'
                }`}>
                  <Icon name={log.action === 'Deleted' ? 'delete' : log.action === 'Created' ? 'add_circle' : log.action === 'Alert' ? 'warning' : 'edit'} className="text-[20px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="font-label-md text-label-md text-on-surface">{log.user}</span>
                    <StatusBadge status={log.severity} />
                    <span className="text-label-md text-primary">{log.module}</span>
                  </div>
                  <p className="font-body-md text-on-surface mb-1"><strong>{log.action}:</strong> {log.details}</p>
                  <p className="font-data-mono text-[12px] text-on-surface-variant">{new Date(log.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
