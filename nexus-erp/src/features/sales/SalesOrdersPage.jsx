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

const emptyOrder = { customer: '', customerInitials: '', product: '', productId: '', orderedQty: 1, deliveredQty: 0, status: 'Draft', total: 0 };

export default function SalesOrdersPage() {
  const { data, updateSalesOrders, addAuditLog } = useData();
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyOrder);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => data.salesOrders.filter((o) => {
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || o.status === filter;
    return matchSearch && matchFilter;
  }), [data.salesOrders, search, filter]);

  const openCreate = () => { setEditItem(null); setForm(emptyOrder); setModalOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item }); setModalOpen(true); };

  const handleSave = () => {
    const initials = form.customer.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    if (editItem) {
      updateSalesOrders((prev) => prev.map((o) => o.id === editItem.id ? { ...o, ...form, customerInitials: initials } : o));
      addAuditLog({ user: user.name, action: 'Updated', module: 'Sales Orders', details: `Updated ${editItem.id}`, severity: 'info' });
    } else {
      updateSalesOrders((prev) => [...prev, { ...form, id: generateId('SO'), customerInitials: initials }]);
      addAuditLog({ user: user.name, action: 'Created', module: 'Sales Orders', details: `Created sales order for ${form.customer}`, severity: 'info' });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    updateSalesOrders((prev) => prev.filter((o) => o.id !== id));
    addAuditLog({ user: user.name, action: 'Deleted', module: 'Sales Orders', details: `Deleted ${id}`, severity: 'warning' });
  };

  const handleExport = () => {
    downloadCSV('sales-orders.csv', ['ID', 'Customer', 'Product', 'Ordered', 'Delivered', 'Status', 'Total'],
      filtered.map((o) => [o.id, o.customer, o.product, o.orderedQty, o.deliveredQty, o.status, o.total]));
  };

  return (
    <main className="flex-1 flex flex-col h-full bg-surface overflow-hidden">
      <TopNavbar title="Sales Orders" searchValue={search} onSearch={setSearch} searchPlaceholder="Search orders (Ctrl+K)" />
      <section className="px-lg py-md flex items-center justify-between bg-surface-container-lowest border-b border-outline-variant/50">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-label-md text-label-md transition-all ${view === 'list' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <Icon name="list" className="text-[18px]" /> List
          </button>
          <button onClick={() => setView('kanban')} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-label-md text-label-md transition-all ${view === 'kanban' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}>
            <Icon name="view_kanban" className="text-[18px]" /> Kanban
          </button>
        </div>
        <div className="flex items-center gap-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md bg-surface">
            <option value="all">All Status</option>
            {['Draft', 'Confirmed', 'Partially Delivered', 'Delivered'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 text-on-surface-variant border border-outline-variant rounded-lg hover:bg-surface-container-low font-label-md text-label-md">
            <Icon name="download" className="text-[18px]" /> Export
          </button>
          <button onClick={openCreate} className="flex items-center gap-2 px-6 py-2 bg-primary-container text-on-primary-container hover:brightness-95 rounded-lg font-label-md text-label-md shadow-sm">
            <Icon name="add" className="text-[18px]" /> New Sales Order
          </button>
        </div>
      </section>

      <div className="flex-1 overflow-auto p-lg hide-scrollbar">
        {view === 'list' ? (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  {['SO Number', 'Customer', 'Product', 'Ordered Qty', 'Delivered Qty', 'Status', 'Total', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-4 font-label-md text-label-md text-on-surface-variant">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-6 py-4 font-data-mono text-data-mono text-primary">{o.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed text-[10px] font-bold">{o.customerInitials}</div>
                        <span className="font-body-md">{o.customer}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-body-md text-on-surface-variant">{o.product}</td>
                    <td className="px-6 py-4 text-center font-data-mono">{o.orderedQty}</td>
                    <td className="px-6 py-4 text-center font-data-mono">{o.deliveredQty}</td>
                    <td className="px-6 py-4"><StatusBadge status={o.status} /></td>
                    <td className="px-6 py-4 text-right font-data-mono font-bold">{formatCurrency(o.total)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => navigate(`/sales/${o.id}`)} className="p-1.5 hover:bg-surface-variant rounded-md text-primary"><Icon name="visibility" className="text-[20px]" /></button>
                        <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-surface-variant rounded-md text-on-surface-variant"><Icon name="edit" className="text-[20px]" /></button>
                        {canDelete(role) && <button onClick={() => setDeleteId(o.id)} className="p-1.5 hover:bg-error-container rounded-md text-error"><Icon name="delete" className="text-[20px]" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex gap-6 h-full overflow-x-auto pb-4 hide-scrollbar">
            {['Draft', 'Confirmed', 'Partially Delivered', 'Delivered'].map((status) => (
              <div key={status} className="kanban-column flex flex-col gap-4">
                <h3 className="font-headline-sm text-headline-sm flex items-center gap-2 px-2">
                  {status} <span className="bg-surface-container text-on-surface-variant text-[12px] px-2 py-0.5 rounded-full">{filtered.filter((o) => o.status === status).length}</span>
                </h3>
                {filtered.filter((o) => o.status === status).map((o) => (
                  <div key={o.id} onClick={() => navigate(`/sales/${o.id}`)} className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <span className="font-data-mono text-[12px] text-primary">{o.id}</span>
                    <h4 className="font-label-md text-label-md text-on-surface my-1">{o.customer}</h4>
                    <p className="text-body-md text-on-surface-variant mb-3">{o.product}</p>
                    <div className="flex justify-between border-t border-outline-variant pt-3">
                      <span className="font-data-mono font-bold">{formatCurrency(o.total)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Sales Order' : 'New Sales Order'} footer={
        <><button onClick={() => setModalOpen(false)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">Cancel</button>
        <button onClick={handleSave} className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md">Save</button></>
      }>
        <div className="space-y-4">
          {[{ key: 'customer', label: 'Customer' }, { key: 'product', label: 'Product' }, { key: 'orderedQty', label: 'Ordered Qty', type: 'number' }, { key: 'deliveredQty', label: 'Delivered Qty', type: 'number' }, { key: 'total', label: 'Total ($)', type: 'number' }].map((f) => (
            <div key={f.key}>
              <label className="block font-label-md text-label-md mb-1">{f.label}</label>
              <input type={f.type || 'text'} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary" />
            </div>
          ))}
          <div>
            <label className="block font-label-md text-label-md mb-1">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg">
              {['Draft', 'Confirmed', 'Partially Delivered', 'Delivered'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="Delete Sales Order" message="Remove this sales order from the system?" />
    </main>
  );
}
