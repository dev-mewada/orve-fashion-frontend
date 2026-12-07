import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import { formatPrice } from '../../utils/formatters';
import ConfirmDialog from '../../components/ConfirmDialog';
import './AdminPages.css';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getProducts({
        search: search.trim() || undefined,
        status: statusFilter,
        page,
        limit: 15,
      });
      setProducts(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, dispatch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteProduct(deleteTarget.id);
      dispatch(addToast({ message: `Deleted ${deleteTarget.name}.`, type: 'info' }));
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Products Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Create, edit, publish, or archive ORVÉ runway pieces.
          </p>
        </div>
        <Link to="/admin/products/new" className="orve-btn orve-btn-accent">
          + Add Product
        </Link>
      </div>

      <div className="orve-admin-toolbar">
        <input
          type="search"
          className="orve-input"
          placeholder="Search name or SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="orve-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Piece</th>
              <th>SKU</th>
              <th>Collection</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8}>Loading catalog...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={8}>No products found.</td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img
                      src={p.primaryImage || '/images/hero-runway.jpg'}
                      alt={p.name}
                      className="orve-table-thumb"
                    />
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {p.images?.length || 0} / 4 images
                    </div>
                  </td>
                  <td>{p.sku}</td>
                  <td>{p.categoryName}</td>
                  <td>{formatPrice(p.price)}</td>
                  <td>{p.stock}</td>
                  <td style={{ textTransform: 'capitalize' }}>{p.status}</td>
                  <td>
                    <div className="orve-table-actions">
                      <Link
                        to={`/admin/products/${p.id}/edit`}
                        className="orve-icon-action"
                        aria-label={`Edit ${p.name}`}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </Link>
                      <button
                        type="button"
                        className="orve-icon-action"
                        onClick={() => setDeleteTarget(p)}
                        aria-label={`Delete ${p.name}`}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="orve-catalog__pagination">
          <button
            type="button"
            className="orve-btn orve-btn-outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            type="button"
            className="orve-btn orve-btn-outline"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Permanently delete "${deleteTarget?.name}"? Existing historical order snapshots will remain intact.`}
        confirmLabel="Delete Product"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
