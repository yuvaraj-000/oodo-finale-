import { useState, useEffect, useMemo } from 'react';
import TopNavbar from '../../components/layout/TopNavbar';
import Breadcrumb from '../../components/layout/Breadcrumb';
import Icon from '../../components/common/Icon';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useAuth } from '../../store/authStore';
import { api } from '../../lib/api';
import { downloadCSV } from '../../lib/csv';

const PERMISSIONS = ['dashboard', 'products', 'sales', 'purchase', 'manufacturing', 'users', 'audit'];

const emptyUser = {
  name: '',
  email: '',
  password: '',
  role: 'Sales Rep',
  department: 'Sales',
  position: '',
  status: 'Active',
  permissions: {
    dashboard: true, products: true, sales: true,
    purchase: false, manufacturing: false, users: false, audit: false,
  },
};

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyUser);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Load users from backend
  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(() =>
    users.filter((u) =>
      !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    ),
    [users, search]
  );

  const openCreate = () => {
    setEditItem(null);
    setForm(emptyUser);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      ...emptyUser,
      ...item,
      password: '', // Never pre-fill password
      permissions: { ...emptyUser.permissions, ...(item.permissions || {}) },
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    setFormError('');
    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Name and email are required.');
      return;
    }
    if (!editItem && !form.password.trim()) {
      setFormError('Password is required for new users.');
      return;
    }

    try {
      setSaving(true);
      if (editItem) {
        const payload = { ...form };
        if (!payload.password) delete payload.password; // Only send if changing
        await api.updateUser(editItem.id, payload);
      } else {
        await api.createUser(form);
      }
      await loadUsers();
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
    setDeleteId(null);
  };

  const handleToggleStatus = async (id) => {
    try {
      const updated = await api.toggleUserStatus(id);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    } catch (err) {
      console.error('Status toggle failed:', err);
    }
  };

  const handleExport = () => {
    downloadCSV(
      'users.csv',
      ['Name', 'Email', 'Role', 'Department', 'Position', 'Status'],
      filtered.map((u) => [u.name, u.email, u.role, u.department, u.position, u.status])
    );
  };

  const togglePermission = (key) => {
    setForm((f) => ({
      ...f,
      permissions: { ...f.permissions, [key]: !f.permissions[key] },
    }));
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-hidden">
      <TopNavbar title="User Management" searchValue={search} onSearch={setSearch} />
      <section className="p-lg flex-1 overflow-auto">
        <div className="flex justify-between items-center mb-lg">
          <Breadcrumb items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'User Management' }]} />
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-md hover:bg-surface-container-low"
            >
              <Icon name="download" /> Export
            </button>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md"
            >
              <Icon name="person_add" /> Add User
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden mb-lg">
          {loading ? (
            <div className="p-8 text-center text-on-surface-variant">Loading users…</div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  {['User', 'Email', 'Role', 'Department', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-4 font-label-md text-on-surface-variant">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-on-surface-variant">
                      No users found
                    </td>
                  </tr>
                ) : filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-container transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                          {u.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-body-md font-bold">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-body-md text-on-surface-variant">{u.email}</td>
                    <td className="px-6 py-4 font-body-md">{u.role}</td>
                    <td className="px-6 py-4 font-body-md text-on-surface-variant">{u.department}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleStatus(u.id)}
                        title="Click to toggle status"
                      >
                        <StatusBadge status={u.status} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-1.5 hover:bg-surface-variant rounded-md text-primary"
                          title="Edit user"
                        >
                          <Icon name="edit" className="text-[20px]" />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => setDeleteId(u.id)}
                            className="p-1.5 hover:bg-error-container rounded-md text-error"
                            title="Delete user"
                          >
                            <Icon name="delete" className="text-[20px]" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Permissions Matrix */}
        <div className="glass-card rounded-xl p-lg border border-outline-variant">
          <h3 className="font-headline-sm text-headline-sm mb-4">Permissions Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="py-3 font-label-md text-on-surface-variant">User</th>
                  {PERMISSIONS.map((p) => (
                    <th key={p} className="py-3 font-label-md text-on-surface-variant text-center capitalize">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-outline-variant/30">
                    <td className="py-3 font-body-md">{u.name}</td>
                    {PERMISSIONS.map((p) => (
                      <td key={p} className="py-3 text-center">
                        <span className={`inline-block w-5 h-5 rounded ${u.permissions?.[p] ? 'bg-green-500' : 'bg-outline-variant/30'}`} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Add / Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit User' : 'Add User'}
        size="lg"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-outline-variant rounded-lg font-label-md"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save User'}
            </button>
          </>
        }
      >
        {formError && (
          <div className="mb-4 p-3 bg-error-container text-on-error-container rounded-lg text-body-md text-sm">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block font-label-md mb-1">Full Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
              placeholder="Jane Smith"
            />
          </div>
          <div>
            <label className="block font-label-md mb-1">Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
              placeholder="jane@company.com"
            />
          </div>
          <div>
            <label className="block font-label-md mb-1">
              {editItem ? 'New Password (leave blank to keep)' : 'Password *'}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
              placeholder={editItem ? '••••••••' : 'Minimum 6 characters'}
            />
          </div>
          <div>
            <label className="block font-label-md mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
            >
              {['admin', 'manager', 'Sales Rep', 'Warehouse Staff', 'Procurement Officer', 'Production Supervisor', 'user'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-label-md mb-1">Department</label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
              placeholder="e.g. Sales, Operations"
            />
          </div>
          <div>
            <label className="block font-label-md mb-1">Position</label>
            <input
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
              placeholder="e.g. Plant Manager"
            />
          </div>
          <div>
            <label className="block font-label-md mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 border border-outline-variant rounded-lg"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div>
          <p className="font-label-md mb-3">Module Permissions</p>
          <div className="grid grid-cols-2 gap-3">
            {PERMISSIONS.map((key) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.permissions[key]}
                  onChange={() => togglePermission(key)}
                  className="w-4 h-4 text-primary rounded"
                />
                <span className="text-body-md capitalize">{key}</span>
              </label>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete User"
        message="This will permanently remove the user from the system. This cannot be undone."
      />
    </main>
  );
}
