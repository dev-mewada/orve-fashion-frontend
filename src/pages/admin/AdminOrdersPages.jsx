import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import { formatDateTime, formatPrice, ORDER_STATUS_META } from '../../utils/formatters';
import './AdminPages.css';

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export function AdminOrdersPage() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getOrders({
        status,
        search: search.trim() || undefined,
        page,
        limit: 15,
      });
      setOrders(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [status, search, page, dispatch]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, nextStatus);
      dispatch(addToast({ message: `Order status updated to ${nextStatus}.`, type: 'success' }));
      await loadOrders();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Orders Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Inspect client COD orders and transition fulfillment statuses.
          </p>
        </div>
      </div>

      <div className="orve-admin-toolbar">
        <input
          type="search"
          className="orve-input"
          placeholder="Search order #, client name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="orve-select"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s]?.label || s}
            </option>
          ))}
        </select>
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Placed</th>
              <th>Total</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading orders...</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6}>No orders match your filter.</td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>
                    <div>{order.customerName}</div>
                    <small style={{ color: 'var(--text-muted)' }}>{order.customerEmail}</small>
                  </td>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td>
                    <select
                      className="orve-select"
                      style={{ minWidth: '150px', minHeight: '38px' }}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      aria-label={`Update status for ${order.orderNumber}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_META[s]?.label || s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <Link
                      to={`/admin/orders/${order.id}`}
                      style={{ color: 'var(--orve-orange)', fontWeight: 700 }}
                    >
                      View
                    </Link>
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
    </div>
  );
}

export function AdminOrderDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getOrder(id);
      setOrder(data.order);
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [id, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (nextStatus) => {
    try {
      const res = await adminApi.updateOrderStatus(id, nextStatus);
      setOrder(res.order);
      dispatch(addToast({ message: `Status updated to ${nextStatus}.`, type: 'success' }));
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  if (loading) return <div className="orve-skeleton" style={{ height: '300px' }} />;
  if (!order) return <p>Order not found.</p>;

  return (
    <div>
      <Link to="/admin/orders" className="orve-pdp__back" style={{ marginBottom: '1rem' }}>
        <ArrowBackIcon fontSize="small" /> Back to Orders
      </Link>

      <div className="orve-admin-head">
        <div>
          <h1>{order.orderNumber}</h1>
          <small style={{ color: 'var(--text-muted)' }}>
            Customer: {order.customerName} ({order.customerEmail}) · Placed {formatDateTime(order.createdAt)}
          </small>
        </div>
        <select
          className="orve-select"
          style={{ width: 'auto', minWidth: '180px' }}
          value={order.status}
          onChange={(e) => handleStatusChange(e.target.value)}
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s]?.label || s}
            </option>
          ))}
        </select>
      </div>

      <div className="orve-account__grid">
        <div className="orve-panel">
          <h2>Order Line Items</h2>
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {order.items.map((item) => (
              <div key={item.id} className="orve-order-item-row">
                <img src={item.productImage || '/images/hero-runway.jpg'} alt={item.productName} />
                <div style={{ flex: 1 }}>
                  <strong>{item.productName}</strong>
                  <small style={{ display: 'block', color: 'var(--text-muted)' }}>
                    {item.selectedSize} · {item.selectedColor} · Qty {item.quantity} ×{' '}
                    {formatPrice(item.unitPrice)}
                  </small>
                </div>
                <strong>{formatPrice(item.lineTotal)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="orve-panel">
          <h2>Delivery & Payment</h2>
          <p>
            <strong>{order.shippingAddress.recipientName}</strong>
            <br />
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country} · {order.shippingAddress.phone}
          </p>
          {order.notes && (
            <p style={{ backgroundColor: 'var(--orve-white)', padding: '0.75rem', borderLeft: '3px solid var(--orve-orange)' }}>
              <strong>Notes:</strong> {order.notes}
            </p>
          )}
          <div className="orve-bag__summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotalAmount)}</span>
          </div>
          <div className="orve-bag__summary-row">
            <span>Shipping</span>
            <span>{order.shippingAmount === 0 ? 'Complimentary' : formatPrice(order.shippingAmount)}</span>
          </div>
          <div className="orve-bag__summary-row is-total">
            <span>Total (COD)</span>
            <strong>{formatPrice(order.totalAmount)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
