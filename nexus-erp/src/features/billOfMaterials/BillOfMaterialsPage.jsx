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
import { formatCurrency, generateId } from '../../lib/csv';

export default function BillOfMaterialsPage() {
  const { data, updateBomRecipes, addAuditLog } = useData();
  const { role, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ productName: '', version: 'v1.0', status: 'Active', components: [] });
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => data.bomRecipes.filter((b) =>
    !search || b.productName.toLowerCase().includes(search.toLowerCase()) || b.id.toLowerCase().includes(search.toLowerCase())
  ), [data.bomRecipes, search]);

  const openCreate = () => { setEditItem(null); setForm({ productName: '', version: 'v1.0', status: 'Active', components: [{ id: 'c1', name: '', sku: '', qty: 1, unit: 'pcs', cost: 0 }] }); setModalOpen(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...item, components: [...item.components] }); setModalOpen(true); };

  const handleSave = () => {
    const totalCost = form.components.reduce((s, c) => s + c.cost * c.qty, 0);
    if (editItem) {
      updateBomRecipes((prev) => prev.map((b) => b.id === editItem.id ? { ...b, ...form, totalCost } : b));
      addAuditLog({ user: user.name, action: 'Updated', module: 'BoM', details: `Updated BoM for ${form.productName}`, severity: 'info' });
    } else {
      updateBomRecipes((prev) => [...prev, { ...form, id: generateId('BOM'), productId: generateId('PRD'), totalCost }]);
      addAuditLog({ user: user.name, action: 'Created', module: 'BoM', details: `Created BoM for ${form.productName}`, severity: 'info' });
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    updateBomRecipes((prev) => prev.filter((b) => b.id !== id));
    addAuditLog({ user: user.name, action: 'Deleted', module: 'BoM', details: `Deleted BoM ${id}`, severity: 'warning' });
  };

  return (
    <main className="min-h-screen">
      <TopNavbar title="Bill of Materials" searchValue={search} onSearch={setSearch} searchPlaceholder="Search BOMs..." />
      <section className="p-lg max-w-[1440px] mx-auto">
        <div className="flex justify-between items-center mb-lg">
          <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'Bill of Materials' }]} />
          <button onClick={openCreate} className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md shadow-sm">
            <Icon name="add" /> New BoM Recipe
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
          {filtered.map((bom) => (
            <div key={bom.id} className="glass-card rounded-xl border border-outline-variant overflow-hidden hover:border-primary/30 transition-colors">
              <div className="p-lg border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
                <div>
                  <h3 className="font-headline-sm text-headline-sm">{bom.productName}</h3>
                  <p className="font-data-mono text-primary text-sm">{bom.id} · {bom.version}</p>
                </div>
                <StatusBadge status={bom.status} />
              </div>
              <div className="p-lg">
                <p className="text-label-md text-on-surface-variant mb-3">{bom.components.length} components · Total: {formatCurrency(bom.totalCost)}</p>
                <div className="space-y-2 mb-4">
                  {bom.components.slice(0, 3).map((c) => (
                    <div key={c.id} className="flex justify-between text-body-md">
                      <span>{c.name}</span>
                      <span className="font-data-mono text-sm">{c.qty} {c.unit}</span>
                    </div>
                  ))}
                  {bom.components.length > 3 && <p className="text-on-surface-variant text-sm">+{bom.components.length - 3} more</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => navigate(`/bom/${bom.id}`)} className="flex-1 py-2 bg-primary-container/10 text-primary rounded-lg font-label-md text-label-md hover:bg-primary-container/20 transition-colors">
                    View Details
                  </button>
                  <button onClick={() => openEdit(bom)} className="p-2 hover:bg-surface-container-low rounded-lg"><Icon name="edit" /></button>
                  {canDelete(role) && <button onClick={() => setDeleteId(bom.id)} className="p-2 hover:bg-error-container rounded-lg text-error"><Icon name="delete" /></button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit BoM Recipe' : 'New BoM Recipe'} size="lg" footer={
        <><button onClick={() => setModalOpen(false)} className="px-4 py-2 border border-outline-variant rounded-lg font-label-md">Cancel</button>
        <button onClick={handleSave} className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md">Save</button></>
      }>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block font-label-md mb-1">Product Name</label><input value={form.productName} onChange={(e) => setForm({ ...form, productName: e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg" /></div>
            <div><label className="block font-label-md mb-1">Version</label><input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="w-full px-3 py-2 border border-outline-variant rounded-lg" /></div>
          </div>
          <div>
            <div className="flex justify-between mb-2"><label className="font-label-md">Components</label>
              <button type="button" onClick={() => setForm({ ...form, components: [...form.components, { id: generateId('c'), name: '', sku: '', qty: 1, unit: 'pcs', cost: 0 }] })} className="text-primary text-sm font-label-md">+ Add Component</button>
            </div>
            {form.components.map((c, i) => (
              <div key={c.id} className="grid grid-cols-5 gap-2 mb-2">
                <input placeholder="Name" value={c.name} onChange={(e) => { const comps = [...form.components]; comps[i] = { ...c, name: e.target.value }; setForm({ ...form, components: comps }); }} className="px-2 py-1 border border-outline-variant rounded text-sm" />
                <input placeholder="SKU" value={c.sku} onChange={(e) => { const comps = [...form.components]; comps[i] = { ...c, sku: e.target.value }; setForm({ ...form, components: comps }); }} className="px-2 py-1 border border-outline-variant rounded text-sm" />
                <input type="number" placeholder="Qty" value={c.qty} onChange={(e) => { const comps = [...form.components]; comps[i] = { ...c, qty: Number(e.target.value) }; setForm({ ...form, components: comps }); }} className="px-2 py-1 border border-outline-variant rounded text-sm" />
                <input placeholder="Unit" value={c.unit} onChange={(e) => { const comps = [...form.components]; comps[i] = { ...c, unit: e.target.value }; setForm({ ...form, components: comps }); }} className="px-2 py-1 border border-outline-variant rounded text-sm" />
                <input type="number" placeholder="Cost" value={c.cost} onChange={(e) => { const comps = [...form.components]; comps[i] = { ...c, cost: Number(e.target.value) }; setForm({ ...form, components: comps }); }} className="px-2 py-1 border border-outline-variant rounded text-sm" />
              </div>
            ))}
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="Delete BoM" message="Remove this bill of materials recipe?" />
    </main>
  );
}
