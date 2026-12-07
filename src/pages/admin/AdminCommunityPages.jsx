import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import { formatDate, formatPrice } from '../../utils/formatters';
import ConfirmDialog from '../../components/ConfirmDialog';
import './AdminPages.css';

export function AdminCustomersPage() {
  const dispatch = useDispatch();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getCustomers({
        search: search.trim() || undefined,
        page,
        limit: 20,
      });
      setCustomers(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [search, page, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Customers</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Client directory with order frequency and lifetime value.
          </p>
        </div>
      </div>

      <div className="orve-admin-toolbar">
        <input
          type="search"
          className="orve-input"
          placeholder="Search customer name, email, or phone..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading customers...</td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6}>No customers found.</td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone || '—'}</td>
                  <td>{c.orders_count}</td>
                  <td>{formatPrice(c.total_spent)}</td>
                  <td>{formatDate(c.created_at)}</td>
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
    </div>
  );
}

export function AdminReviewsPage() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getReviews({
        status,
        search: search.trim() || undefined,
      });
      setReviews(data.items || []);
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [status, search, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleVisibility = async (rev) => {
    const nextStatus = rev.status === 'published' ? 'hidden' : 'published';
    try {
      await adminApi.updateReviewStatus(rev.id, nextStatus);
      dispatch(addToast({ message: `Review marked ${nextStatus}.`, type: 'success' }));
      await load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteReview(deleteTarget.id);
      dispatch(addToast({ message: 'Review deleted.', type: 'info' }));
      setDeleteTarget(null);
      await load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Client Reviews</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Moderate product reviews published by ORVÉ clients.
          </p>
        </div>
      </div>

      <div className="orve-admin-toolbar">
        <input
          type="search"
          className="orve-input"
          placeholder="Search product, author, or headline..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="orve-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="published">Published</option>
          <option value="hidden">Hidden</option>
        </select>
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Author</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading reviews...</td>
              </tr>
            ) : reviews.length === 0 ? (
              <tr>
                <td colSpan={6}>No reviews found.</td>
              </tr>
            ) : (
              reviews.map((rev) => (
                <tr key={rev.id}>
                  <td><strong>{rev.product_name}</strong></td>
                  <td>{rev.author_name}</td>
                  <td>{rev.rating} / 5</td>
                  <td>
                    <strong>{rev.title}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {rev.comment}
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{rev.status}</td>
                  <td>
                    <div className="orve-table-actions">
                      <button
                        type="button"
                        className="orve-icon-action"
                        onClick={() => handleToggleVisibility(rev)}
                        aria-label={rev.status === 'published' ? 'Hide review' : 'Publish review'}
                      >
                        {rev.status === 'published' ? (
                          <VisibilityOffOutlinedIcon fontSize="small" />
                        ) : (
                          <VisibilityOutlinedIcon fontSize="small" />
                        )}
                      </button>
                      <button
                        type="button"
                        className="orve-icon-action"
                        onClick={() => setDeleteTarget(rev)}
                        aria-label="Delete review"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message={`Permanently delete review "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminSettingsPage() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Atelier Settings</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Storefront rules, security configuration, and administrator provisioning reference.
          </p>
        </div>
      </div>

      <div className="orve-account__grid">
        <section className="orve-panel">
          <h2>Active Administrator</h2>
          <p>
            <strong>Name:</strong> {user?.name}
            <br />
            <strong>Email:</strong> {user?.email}
            <br />
            <strong>Role:</strong> {user?.role}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Admin accounts cannot be created through public registration endpoints. Provision
            additional administrators safely from the backend CLI:
          </p>
          <pre
            style={{
              backgroundColor: 'var(--orve-charcoal)',
              color: 'var(--orve-cream)',
              padding: '0.9rem',
              overflowX: 'auto',
              fontSize: '0.82rem',
            }}
          >
            cd backend &amp;&amp; npm run create-admin
          </pre>
        </section>

        <section className="orve-panel">
          <h2>Storefront Policy Defaults</h2>
          <ul style={{ paddingLeft: '1.2rem', display: 'grid', gap: '0.55rem' }}>
            <li>Currency: INR (₹)</li>
            <li>Payment Method: Cash on Delivery (COD)</li>
            <li>Complimentary Courier Shipping Threshold: ₹2,999</li>
            <li>Standard Shipping Fee: ₹149</li>
            <li>Product Image Limit: Maximum 4 images per product (enforced in DB & API)</li>
            <li>Authentication: HttpOnly JWT Cookie + Double-Submit CSRF Token</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
