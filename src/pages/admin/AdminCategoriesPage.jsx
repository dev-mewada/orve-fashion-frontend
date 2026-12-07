import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import ConfirmDialog from '../../components/ConfirmDialog';
import './AdminPages.css';

const EMPTY_CAT = {
  name: '',
  description: '',
  heroImageUrl: '',
  displayOrder: 0,
  isActive: true,
};

export default function AdminCategoriesPage() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_CAT);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await adminApi.getCategories();
      setCategories(res.categories || []);
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminApi.updateCategory(editingId, form);
        dispatch(addToast({ message: 'Category updated.', type: 'success' }));
      } else {
        await adminApi.createCategory(form);
        dispatch(addToast({ message: 'Category created.', type: 'success' }));
      }
      setEditingId(null);
      setForm(EMPTY_CAT);
      await load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCategory(deleteTarget.id);
      dispatch(addToast({ message: `Deleted ${deleteTarget.name}.`, type: 'info' }));
      setDeleteTarget(null);
      await load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Categories</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Organize runway collections and storefront navigation pillars.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        <div className="orve-table-wrap">
          <table className="orve-table" style={{ minWidth: '460px' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td><strong>{cat.name}</strong></td>
                  <td>{cat.slug}</td>
                  <td>{cat.product_count ?? 0}</td>
                  <td>{cat.is_active ? 'Active' : 'Hidden'}</td>
                  <td>
                    <div className="orve-table-actions">
                      <button
                        type="button"
                        className="orve-icon-action"
                        onClick={() => {
                          setEditingId(cat.id);
                          setForm({
                            name: cat.name,
                            description: cat.description || '',
                            heroImageUrl: cat.hero_image_url || '',
                            displayOrder: cat.display_order || 0,
                            isActive: Boolean(cat.is_active),
                          });
                        }}
                        aria-label={`Edit ${cat.name}`}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </button>
                      <button
                        type="button"
                        className="orve-icon-action"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleSubmit} className="orve-admin-form-card">
          <h2 style={{ fontSize: '1.6rem', color: 'var(--orve-navy)', marginBottom: '1rem' }}>
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <div className="orve-field">
            <label htmlFor="cat-name" className="orve-label">Category Name</label>
            <input
              id="cat-name"
              required
              className="orve-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="cat-desc" className="orve-label">Description</label>
            <textarea
              id="cat-desc"
              className="orve-textarea"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="cat-img" className="orve-label">Hero Image URL</label>
            <input
              id="cat-img"
              className="orve-input"
              value={form.heroImageUrl}
              onChange={(e) => setForm((f) => ({ ...f, heroImageUrl: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="cat-order" className="orve-label">Display Order</label>
            <input
              id="cat-order"
              type="number"
              className="orve-input"
              value={form.displayOrder}
              onChange={(e) => setForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))}
            />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Active in storefront
          </label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="orve-btn orve-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
            </button>
            {editingId && (
              <button
                type="button"
                className="orve-btn orve-btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_CAT);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories with assigned products cannot be deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
