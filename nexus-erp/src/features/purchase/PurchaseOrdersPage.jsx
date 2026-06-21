import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useData } from '../../store/dataStore';
import { useAuth } from '../../store/authStore';
import { canDelete } from '../../lib/permissions';
import { downloadCSV, formatCurrency, generateId } from '../../lib/csv';

const emptyPO = { vendor: '', vendorInitials: '', items: '', orderedQty: 1, receivedQty: 0, status: 'Draft', total: 0, dueDate: '' };

export default function PurchaseOrdersPage() {
  const { data, updatePurchaseOrders, addAuditLog, resetData } = useData();
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyPO);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => data.purchaseOrders.filter((o) => {
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.vendor.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || o.status === filter;
    return matchSearch && matchFilter;
  }), [data.purchaseOrders, search, filter]);

  const openCreate = () => { setEditItem(null); setForm(emptyPO); setModalOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item }); setModalOpen(true); };

  const handleSave = () => {
    const initials = form.vendor.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    if (editItem) {
      updatePurchaseOrders((prev) => prev.map((o) => o.id === editItem.id ? { ...o, ...form, vendorInitials: initials } : o));
      addAuditLog({ user: user.name, action: 'Updated', module: 'Purchase Orders', details: `Updated ${editItem.id}`, severity: 'info' });
    } else {
      updatePurchaseOrders((prev) => [...prev, { ...form, id: generateId('PO'), vendorInitials: initials }]);
      addAuditLog({ user: user.name, action: 'Created', module: 'Purchase Orders', details: `Created PO for ${form.vendor}`, severity: 'info' });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    updatePurchaseOrders((prev) => prev.filter((o) => o.id !== id));
    addAuditLog({ user: user.name, action: 'Deleted', module: 'Purchase Orders', details: `Deleted ${id}`, severity: 'warning' });
  };

  const handleExport = () => {
    downloadCSV('purchase-orders.csv', ['ID', 'Vendor', 'Items', 'Ordered', 'Received', 'Status', 'Total', 'Due Date'],
      filtered.map((o) => [o.id, o.vendor, o.items, o.orderedQty, o.receivedQty, o.status, o.total, o.dueDate]));
  };

  return (
    <main className="min-h-screen">
      <TopNavbar title="Purchase Orders" searchValue={search} onSearch={setSearch} searchPlaceholder="Global Search (Ctrl + K)" />
      <div className="p-lg space-y-lg max-w-[1440px] mx-auto">
        <div className="flex justify-between items-center">
          <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Purchase Orders' }]} />
          <div className="flex gap-md">
            <button onClick={resetData} className="flex items-center gap-2 px-4 py-2.5 bg-surface-container-highest text-primary font-bold rounded-lg hover:bg-surface-container transition-all">
              <Icon name="refresh" /> Refresh
            </button>
            <button onClick={openCreate} className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all">
              <Icon name="add" /> New PO
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {[
            { label: 'Total Active POs', value: data.purchaseOrders.length, icon: 'inventory_2', color: 'primary' },
            { label: 'Awaiting Receipt', value: data.purchaseOrders.filter((o) => o.status !== 'Received').length, icon: 'local_shipping', color: 'tertiary' },
            { label: 'Pending Approvals', value: data.purchaseOrders.filter((o) => o.status === 'Draft').length, icon: 'rule', color: 'error' },
          ].map((m) => (
            <div key={m.label} className="glass-card p-lg rounded-xl flex items-center gap-lg">
              <div className={`w-14 h-14 rounded-xl bg-${m.color}/10 text-${m.color} flex items-center justify-center`}>
                <Icon name={m.icon} className="text-[32px]" />
              </div>
              <div>
                <p className="text-on-surface-variant font-label-md">{m.label}</p>
                <h3 className="text-display-lg font-display-lg">{m.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="px-lg py-md bg-surface-container-low border-b border-outline-variant flex justify-between items-center">
            <h2 className="font-headline-sm text-headline-sm">Purchase Order Registry</h2>
            <div className="flex gap-sm items-center">
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-3 py-1 border border-outline-variant rounded-lg text-label-md">
                <option value="all">All</option>
                {['Draft', 'Confirmed', 'Partially Received', 'Received'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={handleExport} className="p-2 hover:bg-surface-container-high rounded transition-colors"><Icon name="download" className="text-outline" /></button>
            </div>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                {['PO Number', 'Vendor', 'Items', 'Ordered', 'Received', 'Status', 'Total', 'Due Date', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 font-label-md text-label-md text-on-surface-variant">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-6 py-4 font-data-mono text-primary">{o.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-[10px] font-bold">{o.vendorInitials}</div>
                      {o.vendor}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant">{o.items}</td>
                  <td className="px-6 py-4 text-center font-data-mono">{o.orderedQty}</td>
                  <td className="px-6 py-4 text-center font-data-mono">{o.receivedQty}</td>
                  <td className="px-6 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-6 py-4 font-data-mono font-bold">{formatCurrency(o.total)}</td>
                  <td className="px-6 py-4 font-data-mono text-sm">{o.dueDate}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/purchase/${o.id}`)} className="p-1.5 hover:bg-surface-variant rounded-md text-primary"><Icon name="visibility" className="text-[20px]" /></button>
                      <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-surface-variant rounded-md"><Icon name="edit" className="text-[20px]" /></button>
                      {canDelete(role) && <button onClick={() => setDeleteId(o.id)} className="p-1.5 hover:bg-error-container rounded-md text-error"><Icon name="delete" className="text-[20px]" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Purchase Order' : 'New Purchase Order'} footer={
        <><button onClick={() => setModalOpen(false)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">Cancel</button>
        <button onClick={handleSave} className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md">Save</button></>
      }>
        <div className="space-y-4">
          {[{ key: 'vendor', label: 'Vendor' }, { key: 'items', label: 'Items' }, { key: 'orderedQty', label: 'Ordered Qty', type: 'number' }, { key: 'receivedQty', label: 'Received Qty', type: 'number' }, { key: 'total', label: 'Total ($)', type: 'number' }, { key: 'dueDate', label: 'Due Date', type: 'date' }].map((f) => (
            <div key={f.key}>
              <label className="block font-label-md mb-1">{f.label}</label>
              <input type={f.type || 'text'} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary" />
            </div>
          ))}
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg">
            {['Draft', 'Confirmed', 'Partially Received', 'Received'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="Delete Purchase Order" message="Remove this purchase order?" />
    </main>
  );
}
