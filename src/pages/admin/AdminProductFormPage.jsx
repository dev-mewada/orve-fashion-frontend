import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import './AdminPages.css';

const EMPTY_PRODUCT = {
  name: '',
  categoryId: '',
  sku: '',
  subtitle: '',
  description: '',
  editorialNote: '',
  price: '',
  compareAtPrice: '',
  stock: 10,
  sizesText: 'XS, S, M, L',
  colorsText: 'Deep Navy:#102C50, Vivid Orange:#EF713C',
  status: 'active',
  isFeatured: false,
  isTrending: false,
  isNewArrival: true,
  images: [{ imageUrl: '/images/hero-runway.jpg', altText: '', isPrimary: true }],
};

function parseColorsText(text) {
  return text
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [name, hex] = entry.split(':').map((s) => s.trim());
      return { name, hex: hex || '#242424' };
    });
}

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const catRes = await adminApi.getCategories();
        if (!active) return;
        const cats = catRes.categories || [];
        setCategories(cats);

        if (isEdit) {
          const prodRes = await adminApi.getProduct(id);
          if (!active) return;
          const p = prodRes.product;
          setForm({
            name: p.name,
            categoryId: String(p.categoryId),
            sku: p.sku,
            subtitle: p.subtitle || '',
            description: p.description,
            editorialNote: p.editorialNote || '',
            price: String(p.price),
            compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
            stock: p.stock,
            sizesText: (p.sizes || []).join(', '),
            colorsText: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
            status: p.status,
            isFeatured: p.isFeatured,
            isTrending: p.isTrending,
            isNewArrival: p.isNewArrival,
            images: p.images?.length
              ? p.images.slice(0, 4).map((img) => ({
                  imageUrl: img.imageUrl,
                  altText: img.altText || '',
                  isPrimary: img.isPrimary,
                }))
              : [{ imageUrl: '', altText: '', isPrimary: true }],
          });
        } else if (cats.length) {
          setForm((f) => ({ ...f, categoryId: String(cats[0].id) }));
        }
      } catch (err) {
        dispatch(addToast({ message: err.message, type: 'error' }));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit, dispatch]);

  const handleAddImageSlot = () => {
    if (form.images.length >= 4) {
      dispatch(addToast({ message: 'Maximum of 4 images allowed per product.', type: 'error' }));
      return;
    }
    setForm((f) => ({
      ...f,
      images: [...f.images, { imageUrl: '', altText: '', isPrimary: false }],
    }));
  };

  const handleRemoveImageSlot = (idx) => {
    if (form.images.length <= 1) {
      dispatch(addToast({ message: 'At least 1 image is required.', type: 'error' }));
      return;
    }
    setForm((f) => {
      const next = f.images.filter((_, i) => i !== idx);
      if (!next.some((img) => img.isPrimary)) next[0].isPrimary = true;
      return { ...f, images: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length < 1 || form.images.length > 4) {
      dispatch(addToast({ message: 'Provide between 1 and 4 image URLs.', type: 'error' }));
      return;
    }

    const sizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = parseColorsText(form.colorsText);

    if (!sizes.length || !colors.length) {
      dispatch(addToast({ message: 'Provide at least one size and one color.', type: 'error' }));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        sku: form.sku.trim(),
        subtitle: form.subtitle.trim() || null,
        description: form.description.trim(),
        editorialNote: form.editorialNote.trim() || null,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock),
        sizes,
        colors,
        status: form.status,
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        isNewArrival: form.isNewArrival,
        images: form.images.map((img) => ({
          imageUrl: img.imageUrl.trim(),
          altText: img.altText.trim() || form.name.trim(),
          isPrimary: Boolean(img.isPrimary),
        })),
      };

      if (isEdit) {
        await adminApi.updateProduct(id, payload);
        dispatch(addToast({ message: 'Product updated.', type: 'success' }));
      } else {
        await adminApi.createProduct(payload);
        dispatch(addToast({ message: 'New runway piece created.', type: 'success' }));
      }
      navigate('/admin/products');
    } catch (err) {
      dispatch(addToast({ message: err.message || 'Unable to save product.', type: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="orve-skeleton" style={{ height: '380px' }} />;
  }

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>{isEdit ? 'Edit Runway Piece' : 'Add New Product'}</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Manage catalog details, stock, and up to 4 curated image URLs.
          </p>
        </div>
        <Link to="/admin/products" className="orve-btn orve-btn-outline">
          Back to Products
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="orve-admin-form-card">
        <div className="orve-form-row">
          <div className="orve-field">
            <label htmlFor="prod-name" className="orve-label">Product Name</label>
            <input
              id="prod-name"
              required
              className="orve-input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="prod-sku" className="orve-label">SKU</label>
            <input
              id="prod-sku"
              required
              className="orve-input"
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
            />
          </div>
        </div>

        <div className="orve-form-row-3">
          <div className="orve-field">
            <label htmlFor="prod-cat" className="orve-label">Category</label>
            <select
              id="prod-cat"
              required
              className="orve-select"
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="orve-field">
            <label htmlFor="prod-price" className="orve-label">Price (USD)</label>
            <input
              id="prod-price"
              type="number"
              step="0.01"
              min="0.01"
              required
              className="orve-input"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="prod-stock" className="orve-label">Stock Quantity</label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              required
              className="orve-input"
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            />
          </div>
        </div>

        <div className="orve-form-row">
          <div className="orve-field">
            <label htmlFor="prod-sub" className="orve-label">Subtitle</label>
            <input
              id="prod-sub"
              className="orve-input"
              value={form.subtitle}
              onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="prod-status" className="orve-label">Status</label>
            <select
              id="prod-status"
              className="orve-select"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="orve-field">
          <label htmlFor="prod-desc" className="orve-label">Description</label>
          <textarea
            id="prod-desc"
            required
            className="orve-textarea"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className="orve-form-row">
          <div className="orve-field">
            <label htmlFor="prod-sizes" className="orve-label">Sizes (comma separated)</label>
            <input
              id="prod-sizes"
              required
              className="orve-input"
              value={form.sizesText}
              onChange={(e) => setForm((f) => ({ ...f, sizesText: e.target.value }))}
            />
          </div>
          <div className="orve-field">
            <label htmlFor="prod-colors" className="orve-label">Colors (Name:#HEX, comma separated)</label>
            <input
              id="prod-colors"
              required
              className="orve-input"
              value={form.colorsText}
              onChange={(e) => setForm((f) => ({ ...f, colorsText: e.target.value }))}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) => setForm((f) => ({ ...f, isNewArrival: e.target.checked }))}
            />
            New Arrival
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <input
              type="checkbox"
              checked={form.isTrending}
              onChange={(e) => setForm((f) => ({ ...f, isTrending: e.target.checked }))}
            />
            Trending
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
            />
            Featured Campaign
          </label>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span className="orve-label">Product Images ({form.images.length} / 4 max)</span>
            <button
              type="button"
              className="orve-btn orve-btn-outline"
              onClick={handleAddImageSlot}
              disabled={form.images.length >= 4}
            >
              <AddIcon fontSize="small" /> Add Image URL
            </button>
          </div>

          {form.images.map((img, idx) => (
            <div key={idx} className="orve-image-row">
              <img src={img.imageUrl || '/images/hero-runway.jpg'} alt={img.altText || 'Preview'} />
              <input
                type="text"
                required
                placeholder="Image URL (e.g. /images/women-editorial.jpg)"
                className="orve-input"
                value={img.imageUrl}
                onChange={(e) => {
                  const next = [...form.images];
                  next[idx] = { ...next[idx], imageUrl: e.target.value };
                  setForm((f) => ({ ...f, images: next }));
                }}
              />
              <input
                type="text"
                placeholder="Alt text"
                className="orve-input"
                value={img.altText}
                onChange={(e) => {
                  const next = [...form.images];
                  next[idx] = { ...next[idx], altText: e.target.value };
                  setForm((f) => ({ ...f, images: next }));
                }}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem' }}>
                <input
                  type="radio"
                  name="primaryImage"
                  checked={img.isPrimary}
                  onChange={() => {
                    const next = form.images.map((item, i) => ({
                      ...item,
                      isPrimary: i === idx,
                    }));
                    setForm((f) => ({ ...f, images: next }));
                  }}
                />
                Primary
              </label>
              <button
                type="button"
                className="orve-icon-action"
                onClick={() => handleRemoveImageSlot(idx)}
                aria-label="Remove image slot"
              >
                <DeleteOutlineIcon fontSize="small" />
              </button>
            </div>
          ))}
        </div>

        <button type="submit" className="orve-btn orve-btn-primary" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
        </button>
      </form>
    </div>
  );
}
