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
import { downloadCSV, generateId } from '../../lib/csv';

const emptyMO = { product: '', productId: '', quantity: 1, completed: 0, status: 'Draft', line: '', dueDate: '' };

export default function ManufacturingPage() {
  const { data, updateManufacturingOrders, addAuditLog } = useData();
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyMO);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => data.manufacturingOrders.filter((o) => {
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.product.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || o.status === filter;
    return matchSearch && matchFilter;
  }), [data.manufacturingOrders, search, filter]);

  const openCreate = () => { setEditItem(null); setForm(emptyMO); setModalOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item }); setModalOpen(true); };

  const handleSave = () => {
    if (editItem) {
      updateManufacturingOrders((prev) => prev.map((o) => o.id === editItem.id ? { ...o, ...form } : o));
      addAuditLog({ user: user.name, action: 'Updated', module: 'Manufacturing', details: `Updated ${editItem.id}`, severity: 'info' });
    } else {
      updateManufacturingOrders((prev) => [...prev, { ...form, id: generateId('MO') }]);
      addAuditLog({ user: user.name, action: 'Created', module: 'Manufacturing', details: `Created MO for ${form.product}`, severity: 'info' });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    updateManufacturingOrders((prev) => prev.filter((o) => o.id !== id));
    addAuditLog({ user: user.name, action: 'Deleted', module: 'Manufacturing', details: `Deleted ${id}`, severity: 'warning' });
  };

  const handleExport = () => {
    downloadCSV('manufacturing-orders.csv', ['ID', 'Product', 'Quantity', 'Completed', 'Status', 'Line', 'Due Date'],
      filtered.map((o) => [o.id, o.product, o.quantity, o.completed, o.status, o.line, o.dueDate]));
  };

  return (
    <main className="min-h-screen">
      <TopNavbar title="Manufacturing Orders" searchValue={search} onSearch={setSearch} />
      <section className="p-lg max-w-[1440px] mx-auto">
        <div className="flex justify-between items-center mb-lg">
          <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Manufacturing' }]} />
          <div className="flex gap-3">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">
              <option value="all">All Status</option>
              {['Draft', 'Confirmed', 'In Progress', 'Completed'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low"><Icon name="download" /> Export</button>
            <button onClick={openCreate} className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md shadow-sm"><Icon name="add" /> New MO</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-lg mb-lg">
          {['Draft', 'Confirmed', 'In Progress', 'Completed'].map((status) => (
            <div key={status} className="glass-card p-lg rounded-xl border border-outline-variant">
              <p className="text-label-md text-on-surface-variant mb-1">{status}</p>
              <p className="text-headline-md font-bold">{data.manufacturingOrders.filter((o) => o.status === status).length}</p>
            </div>
          ))}
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                {['MO Number', 'Product', 'Quantity', 'Completed', 'Status', 'Line', 'Due Date', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 font-label-md text-on-surface-variant">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-surface-container transition-colors">
                  <td className="px-6 py-4 font-data-mono text-primary">{o.id}</td>
                  <td className="px-6 py-4 font-body-md">{o.product}</td>
                  <td className="px-6 py-4 text-center font-data-mono">{o.quantity}</td>
                  <td className="px-6 py-4 text-center font-data-mono">{o.completed}</td>
                  <td className="px-6 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-6 py-4 font-data-mono text-sm">{o.line}</td>
                  <td className="px-6 py-4 font-data-mono text-sm">{o.dueDate}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/manufacturing/${o.id}`)} className="p-1.5 hover:bg-surface-variant rounded-md text-primary"><Icon name="visibility" className="text-[20px]" /></button>
                      <button onClick={() => openEdit(o)} className="p-1.5 hover:bg-surface-variant rounded-md"><Icon name="edit" className="text-[20px]" /></button>
                      {canDelete(role) && <button onClick={() => setDeleteId(o.id)} className="p-1.5 hover:bg-error-container rounded-md text-error"><Icon name="delete" className="text-[20px]" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Manufacturing Order' : 'New Manufacturing Order'} footer={
        <><button onClick={() => setModalOpen(false)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">Cancel</button>
        <button onClick={handleSave} className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md">Save</button></>
      }>
        <div className="space-y-4">
          {[{ key: 'product', label: 'Product' }, { key: 'quantity', label: 'Quantity', type: 'number' }, { key: 'completed', label: 'Completed', type: 'number' }, { key: 'line', label: 'Production Line' }, { key: 'dueDate', label: 'Due Date', type: 'date' }].map((f) => (
            <div key={f.key}>
              <label className="block font-label-md mb-1">{f.label}</label>
              <input type={f.type || 'text'} value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary" />
            </div>
          ))}
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg">
            {['Draft', 'Confirmed', 'In Progress', 'Completed'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="Delete Manufacturing Order" message="Remove this manufacturing order?" />
    </main>
  );
}
