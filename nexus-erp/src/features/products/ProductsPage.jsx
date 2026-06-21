import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Package, AlertTriangle, DollarSign, Tag, Image, X } from 'lucide-react';
import TopNavbar from '../../components/layout/TopNavbar';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Toast from '../../components/ui/Toast';
import { useData } from '../../store/dataStore';
import { useAuth } from '../../store/authStore';
import { useTheme } from '../../store/themeStore';
import { canDelete, canEditRestricted } from '../../lib/permissions';
import { downloadCSV, formatCurrency, generateId } from '../../lib/csv';

const CATEGORIES = ['Desks', 'Chairs', 'Storage', 'Sofas', 'Tables', 'Lighting', 'Accessories', 'Other'];

const emptyForm = {
  name: '', sku: '', category: 'Desks', brand: '', supplier: '',
  warehouse: '', costPrice: 0, salePrice: 0, stock: 0, minStock: 10,
  description: '', image: '',
};

const emptyErrors = {};

function validate(form, canEditCost) {
  const err = {};
  if (!form.name.trim())       err.name      = 'Product name is required';
  if (!form.sku.trim())        err.sku       = 'SKU is required';
  if (!form.category)          err.category  = 'Category is required';
  if (form.salePrice <= 0)     err.salePrice = 'Sale price must be greater than 0';
  if (form.stock < 0)          err.stock     = 'Stock cannot be negative';
  if (form.minStock < 0)       err.minStock  = 'Min stock cannot be negative';
  if (canEditCost && form.costPrice < 0) err.costPrice = 'Cost price cannot be negative';
  return err;
}

// ── FormField helper ─────────────────────────────────────────────────────────
function FormField({ label, error, required, children, span2 = false }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', gridColumn: span2 ? 'span 2' : undefined }}>
      <label style={{ fontSize: '15px', fontWeight: 600, color: 'inherit' }}>
        {label}{required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>
      {children}
      {error && <p style={{ fontSize: '13px', color: '#ef4444', marginTop: 2 }}>{error}</p>}
    </div>
  );
}

function fieldStyle(isDark, hasError) {
  return {
    width: '100%',
    height: 44,
    padding: '0 14px',
    fontSize: 14,
    borderRadius: 10,
    outline: 'none',
    border: `1.5px solid ${hasError ? '#ef4444' : isDark ? 'rgba(99,102,241,0.25)' : '#e2e8f0'}`,
    background: isDark ? 'rgba(19,18,42,0.8)' : '#f8fafc',
    color: isDark ? '#e8e6ff' : '#0f172a',
  };
}

export default function ProductsPage() {
  const { data, updateProducts, addAuditLog } = useData();
  const { role, user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [errors, setErrors]       = useState(emptyErrors);
  const [deleteId, setDeleteId]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [saving, setSaving]       = useState(false);

  const canCost = canEditRestricted(role);

  const filtered = useMemo(() => data.products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = !search || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q);
    const matchFilter = filter === 'all' || p.status === filter || p.category === filter;
    return matchSearch && matchFilter;
  }), [data.products, search, filter]);

  const openCreate = () => { setEditItem(null); setForm(emptyForm); setErrors({}); setModalOpen(true); };
  const openEdit   = (p) => { setEditItem(p); setForm({ ...emptyForm, ...p }); setErrors({}); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setErrors({}); };

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => { const n = { ...e }; delete n[key]; return n; });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setField('image', ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const errs = validate(form, canCost);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      const stockStatus = form.stock === 0 ? 'Out of Stock' : form.stock <= form.minStock ? 'Low Stock' : 'In Stock';
      if (editItem) {
        updateProducts((prev) => prev.map((p) => p.id === editItem.id ? { ...p, ...form, status: stockStatus } : p));
        addAuditLog({ user: user.name, action: 'Updated', module: 'Products', details: `Updated ${form.name}`, severity: 'info' });
        setToast({ message: 'Product updated successfully.', type: 'success' });
      } else {
        updateProducts((prev) => [...prev, { ...form, id: generateId('PRD'), status: stockStatus }]);
        addAuditLog({ user: user.name, action: 'Created', module: 'Products', details: `Created ${form.name}`, severity: 'info' });
        setToast({ message: 'Product added successfully.', type: 'success' });
      }
      closeModal();
    } catch {
      setToast({ message: 'Unable to add product. Please check the details.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    updateProducts((prev) => prev.filter((p) => p.id !== id));
    addAuditLog({ user: user.name, action: 'Deleted', module: 'Products', details: `Deleted ${id}`, severity: 'warning' });
    setToast({ message: 'Product deleted.', type: 'success' });
  };

  const handleExport = () => {
    downloadCSV('products.csv', ['SKU','Name','Category','Brand','Stock','Cost','Sale Price','Status'],
      filtered.map((p) => [p.sku, p.name, p.category, p.brand||'', p.stock, p.costPrice, p.salePrice, p.status]));
  };

  const totalValue = data.products.reduce((s, p) => s + p.costPrice * p.stock, 0);
  const lowStockCount = data.products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
  const outOfStockCount = data.products.filter((p) => p.stock === 0).length;

  // dark-mode helpers
  const surface = isDark ? '#0d0c1d' : '#ffffff';
  const border  = isDark ? 'rgba(99,102,241,0.18)' : '#e2e8f0';
  const hoverBg = isDark ? 'rgba(99,102,241,0.08)' : '#f5f3ff';
  const thBg    = isDark ? '#13122a' : '#f8fafc';
  const textMain = isDark ? '#e8e6ff' : '#0f172a';
  const textMuted= isDark ? 'rgba(232,230,255,0.5)' : '#64748b';

  const FILTERS = ['all', 'In Stock', 'Low Stock', 'Out of Stock', ...CATEGORIES];

  return (
    <>
      <TopNavbar title="Products" searchValue={search} onSearch={setSearch} searchPlaceholder="Search products, SKU…" />

      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="p-6 space-y-6 max-w-[1600px] mx-auto">

        {/* ── Page header ───────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-page-title heading-gradient heading-glow">Products Management</h1>
            <p className="text-body mt-1" style={{ color: textMuted }}>Manage your manufacturing catalog, stock levels, and pricing.</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter */}
            <div className="relative">
              <button onClick={() => setFilterOpen(!filterOpen)}
                className="btn-secondary flex items-center gap-2 text-[14px]">
                <Filter size={15} /> Filter {filter !== 'all' ? `· ${filter}` : ''}
              </button>
              <AnimatePresence>
                {filterOpen && (
                  <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:6 }}
                    className="absolute right-0 top-full mt-1 rounded-xl shadow-xl z-20 py-1.5 min-w-[180px] overflow-hidden"
                    style={{ background: surface, border: `1px solid ${border}` }}>
                    {FILTERS.map((f) => (
                      <button key={f} onClick={() => { setFilter(f); setFilterOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-[14px] font-medium transition-colors"
                        style={{ color: filter===f ? '#6366f1' : textMain, background: filter===f ? (isDark?'rgba(99,102,241,0.12)':'#eef2ff') : 'transparent' }}>
                        {f === 'all' ? 'All Products' : f}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-[14px]">
              <Download size={15} /> Export CSV
            </button>
            <button onClick={openCreate} className="btn-primary flex items-center gap-2">
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>

        {/* ── KPI cards ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Total Products',   value: data.products.length,       icon: Package,      color: '#6366f1', sub: 'In catalog' },
            { label: 'Inventory Value',  value: formatCurrency(totalValue), icon: DollarSign,   color: '#10b981', sub: 'Stock × cost' },
            { label: 'Low Stock Alerts', value: lowStockCount,              icon: AlertTriangle,color: '#f59e0b', sub: 'Below minimum' },
            { label: 'Out of Stock',     value: outOfStockCount,            icon: Tag,          color: '#ef4444', sub: 'Needs reorder' },
          ].map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div key={i} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}
                className="kpi-card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${c.color}1a` }}>
                  <Icon size={22} style={{ color: c.color }} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold" style={{ color: textMuted }}>{c.label}</p>
                  <p className="text-[26px] font-black leading-tight" style={{ fontFamily:'Manrope,sans-serif', color: textMain }}>{c.value}</p>
                  <p className="text-[12px]" style={{ color: textMuted }}>{c.sub}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── Product table ─────────────────────────────────── */}
        <div className="rounded-2xl overflow-hidden" style={{ background: surface, border: `1px solid ${border}`, boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.05),0 4px 16px rgba(0,0,0,0.04)' }}>
          <table className="w-full text-left">
            <thead>
              <tr style={{ background: thBg, borderBottom: `2px solid ${border}` }}>
                {['SKU','Product','Category','Stock','Cost','Sale Price','Status','Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 text-[12.5px] font-700 uppercase tracking-wider" style={{ color: textMuted }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-16 text-center text-[15px]" style={{ color: textMuted }}>No products found</td></tr>
                ) : filtered.map((p, i) => (
                  <motion.tr key={p.id}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                    transition={{ delay: i * 0.03 }}
                    className="group transition-colors" style={{ borderBottom: `1px solid ${border}` }}
                    onMouseEnter={(e) => e.currentTarget.style.background = hoverBg}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td className="px-6 py-4 font-mono text-[14px] font-semibold" style={{ color: '#6366f1' }}>{p.sku}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {p.image
                          ? <img src={p.image} alt="" className="w-11 h-11 rounded-xl object-cover flex-shrink-0" style={{ border:`1px solid ${border}` }} />
                          : <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: isDark?'rgba(99,102,241,0.15)':'#eef2ff' }}>
                              <Package size={18} style={{ color:'#6366f1' }} />
                            </div>
                        }
                        <div>
                          <p className="text-[15px] font-semibold" style={{ color: textMain }}>{p.name}</p>
                          {p.brand && <p className="text-[12.5px]" style={{ color: textMuted }}>{p.brand}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[14.5px]" style={{ color: textMuted }}>{p.category}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-[15px] font-bold font-mono" style={{ color: p.stock === 0 ? '#ef4444' : p.stock <= p.minStock ? '#f59e0b' : textMain }}>{p.stock}</span>
                      <p className="text-[11px]" style={{ color: textMuted }}>min {p.minStock}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-[14.5px]" style={{ color: textMain }}>{formatCurrency(p.costPrice)}</td>
                    <td className="px-6 py-4 font-mono text-[14.5px] font-semibold" style={{ color: '#6366f1' }}>{formatCurrency(p.salePrice)}</td>
                    <td className="px-6 py-4"><StatusBadge status={p.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => navigate(`/products/${p.id}`)} title="View"
                          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:bg-indigo-100"
                          style={{ color: '#6366f1' }}>
                          <Eye size={16} />
                        </button>
                        <button onClick={() => openEdit(p)} title="Edit"
                          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:bg-slate-100"
                          style={{ color: textMuted }}>
                          <Edit2 size={16} />
                        </button>
                        {canDelete(role) && (
                          <button onClick={() => setDeleteId(p.id)} title="Delete"
                            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:bg-red-50"
                            style={{ color: '#ef4444' }}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* ── Add / Edit Modal ───────────────────────────────── */}
      <Modal open={modalOpen} onClose={closeModal} title={editItem ? '✏️  Edit Product' : '➕  Add New Product'} size="lg"
        footer={
          <div style={{ display:'flex', alignItems:'center', gap:12, width:'100%' }}>
            <button onClick={closeModal} className="btn-secondary" style={{ minWidth: 100 }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ marginLeft:'auto', minWidth: 140 }}>
              {saving ? 'Saving…' : editItem ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        }>

        {/* ── Image upload row (full width) ─────────────────── */}
        <div style={{ marginBottom: 28 }}>
          <FormField label="Product Image">
            <div style={{ display:'flex', alignItems:'flex-start', gap:16 }}>
              {/* Preview */}
              <div style={{
                width:88, height:88, borderRadius:16, flexShrink:0, overflow:'hidden',
                display:'flex', alignItems:'center', justifyContent:'center',
                background: isDark?'rgba(99,102,241,0.12)':'#eef2ff',
                border: `2px dashed ${isDark?'rgba(99,102,241,0.4)':'#c7d2fe'}`,
              }}>
                {form.image
                  ? <img src={form.image} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  : <Image size={28} style={{ color:'#6366f1', opacity:0.4 }} />
                }
              </div>
              {/* Controls */}
              <div style={{ display:'flex', flexDirection:'column', gap:8, flex:1 }}>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <button onClick={() => fileRef.current?.click()} className="btn-secondary"
                    style={{ fontSize:13, padding:'8px 16px' }}>
                    <Image size={14} /> {form.image ? 'Change Image' : 'Upload File'}
                  </button>
                  {form.image && (
                    <button onClick={() => setField('image','')}
                      style={{ fontSize:13, color:'#ef4444', background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                      <X size={12}/> Remove
                    </button>
                  )}
                </div>
                <p style={{ fontSize:12.5, color: isDark?'rgba(232,230,255,0.4)':'#94a3b8' }}>
                  PNG or JPG up to 5 MB — or paste an image URL:
                </p>
                <input type="text" value={form.image} onChange={(e) => setField('image', e.target.value)}
                  placeholder="https://example.com/image.png"
                  style={{
                    height:44, padding:'0 14px', fontSize:14, borderRadius:10, outline:'none',
                    border:`1.5px solid ${isDark?'rgba(99,102,241,0.25)':'#e2e8f0'}`,
                    background: isDark?'rgba(19,18,42,0.8)':'#f8fafc',
                    color: isDark?'#e8e6ff':'#0f172a',
                  }}
                />
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleImageUpload} />
            </div>
          </FormField>
        </div>

        {/* ── 2-column grid form ────────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '22px 28px',
        }}>

          {/* Col 1 */}
          <FormField label="Product Name" error={errors.name} required span2>
            <input type="text" value={form.name} onChange={(e) => setField('name', e.target.value)}
              placeholder="e.g. Mid-Century Oak Desk"
              style={fieldStyle(isDark, !!errors.name)} />
          </FormField>

          <FormField label="SKU / Product Code" error={errors.sku} required>
            <input type="text" value={form.sku} onChange={(e) => setField('sku', e.target.value.toUpperCase())}
              placeholder="FC-DESK-001"
              style={{ ...fieldStyle(isDark, !!errors.sku), fontFamily:'monospace', letterSpacing:'0.04em' }} />
          </FormField>

          <FormField label="Category" error={errors.category} required>
            <select value={form.category} onChange={(e) => setField('category', e.target.value)}
              style={fieldStyle(isDark, !!errors.category)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>

          <FormField label="Brand" error={errors.brand}>
            <input type="text" value={form.brand} onChange={(e) => setField('brand', e.target.value)}
              placeholder="e.g. FurniCore"
              style={fieldStyle(isDark, false)} />
          </FormField>

          <FormField label="Unit / Sale Price ($)" error={errors.salePrice} required>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#6366f1', fontWeight:700, fontSize:15, pointerEvents:'none' }}>$</span>
              <input type="number" min="0" step="0.01" value={form.salePrice}
                onChange={(e) => setField('salePrice', parseFloat(e.target.value)||0)}
                style={{ ...fieldStyle(isDark, !!errors.salePrice), paddingLeft:28 }} />
            </div>
          </FormField>

          <FormField label={`Cost Price ($)${!canCost?' — Admin only':''}`} error={errors.costPrice}>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#10b981', fontWeight:700, fontSize:15, pointerEvents:'none' }}>$</span>
              <input type="number" min="0" step="0.01" value={form.costPrice} disabled={!canCost}
                onChange={(e) => setField('costPrice', parseFloat(e.target.value)||0)}
                style={{ ...fieldStyle(isDark, !!errors.costPrice), paddingLeft:28, opacity: canCost?1:0.55, cursor: canCost?'auto':'not-allowed' }} />
            </div>
          </FormField>

          {/* Col 2 */}
          <FormField label="Stock Quantity" error={errors.stock} required>
            <input type="number" min="0" value={form.stock}
              onChange={(e) => setField('stock', parseInt(e.target.value)||0)}
              style={fieldStyle(isDark, !!errors.stock)} />
          </FormField>

          <FormField label="Minimum Stock Level" error={errors.minStock}>
            <input type="number" min="0" value={form.minStock}
              onChange={(e) => setField('minStock', parseInt(e.target.value)||0)}
              style={fieldStyle(isDark, false)} />
          </FormField>

          <FormField label="Supplier Name" error={errors.supplier}>
            <input type="text" value={form.supplier} onChange={(e) => setField('supplier', e.target.value)}
              placeholder="e.g. Oak Timber Supply Co."
              style={fieldStyle(isDark, false)} />
          </FormField>

          <FormField label="Warehouse Location" error={errors.warehouse}>
            <input type="text" value={form.warehouse} onChange={(e) => setField('warehouse', e.target.value)}
              placeholder="e.g. Warehouse A, Rack 3"
              style={fieldStyle(isDark, false)} />
          </FormField>

          {/* Description — full width */}
          <FormField label="Description" error={errors.description} span2>
            <textarea rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)}
              placeholder="Brief product description…"
              style={{ ...fieldStyle(isDark, false), height:'auto', resize:'vertical', paddingTop:12, paddingBottom:12 }} />
          </FormField>

        </div>
      </Modal>

      {/* ── Confirm Delete ─────────────────────────────────── */}
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => { handleDelete(deleteId); setDeleteId(null); }}
        title="Delete Product" message="This will permanently remove the product from the catalog. This action cannot be undone." />

      {/* ── Toast ─────────────────────────────────────────── */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}
