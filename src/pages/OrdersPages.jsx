import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { orderApi } from '../services/endpoints';
import { formatDateTime, formatPrice, ORDER_STATUS_META } from '../utils/formatters';
import SplitText from '../components/SplitText';
import './AccountOrders.css';

const TRACKING_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await orderApi.listMine();
        if (active) setOrders(data.items || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="orve-container orve-account">
      <div className="orve-account__head">
        <div>
          <span className="orve-eyebrow">Purchase Archive</span>
          <SplitText text="My Orders" as="h1" className="orve-account__title" />
        </div>
        <Link to="/shop" className="orve-btn orve-btn-outline">
          Continue Shopping
        </Link>
      </div>

      {error && <div className="orve-auth-error">{error}</div>}

      {loading ? (
        <div className="orve-skeleton" style={{ height: '240px' }} />
      ) : orders.length === 0 ? (
        <div className="orve-panel" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <h2>No orders placed yet.</h2>
          <p style={{ color: 'var(--text-muted)', marginBlock: '0.75rem 1.5rem' }}>
            Once you complete a Cash on Delivery checkout, your order history will appear here.
          </p>
          <Link to="/shop" className="orve-btn orve-btn-primary">
            Explore Runway
          </Link>
        </div>
      ) : (
        <div className="orve-orders-list">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'navy' };
            return (
              <article key={order.id} className="orve-order-card">
                <div className="orve-order-card__top">
                  <div>
                    <small>{formatDateTime(order.createdAt)}</small>
                    <h3>{order.orderNumber}</h3>
                  </div>
                  <div className="orve-order-card__right">
                    <span className={`orve-status-pill is-${meta.tone}`}>{meta.label}</span>
                    <strong>{formatPrice(order.totalAmount)}</strong>
                  </div>
                </div>
                <div className="orve-order-card__meta">
                  <span>{order.items?.length || 0} item(s)</span>
                  <span>Payment: Cash on Delivery</span>
                  <Link to={`/orders/${order.id}`} className="orve-order-card__link">
                    View Details & Track
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await orderApi.getMineById(id);
        if (active) setOrder(data.order);
      } catch (err) {
        if (active) setError(err.message || 'Order not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="orve-container orve-account">
        <div className="orve-skeleton" style={{ height: '320px' }} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="orve-container orve-account" style={{ textAlign: 'center' }}>
        <h1>Order Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBlock: '1rem' }}>{error}</p>
        <Link to="/orders" className="orve-btn orve-btn-primary">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = TRACKING_STEPS.indexOf(order.status);

  return (
    <div className="orve-container orve-account">
      <Link to="/orders" className="orve-pdp__back" style={{ marginBottom: '1.25rem' }}>
        <ArrowBackIcon fontSize="small" /> Back to My Orders
      </Link>

      <div className="orve-account__head">
        <div>
          <span className="orve-eyebrow">Order Tracking</span>
          <h1 className="orve-account__title">{order.orderNumber}</h1>
          <small style={{ color: 'var(--text-muted)' }}>
            Placed on {formatDateTime(order.createdAt)} · Cash on Delivery
          </small>
        </div>
        <span className={`orve-status-pill is-${ORDER_STATUS_META[order.status]?.tone || 'navy'}`}>
          {ORDER_STATUS_META[order.status]?.label || order.status}
        </span>
      </div>

      {/* Status Timeline */}
      {order.status !== 'cancelled' && (
        <div className="orve-track-bar" aria-label="Order progress">
          {TRACKING_STEPS.map((step, idx) => (
            <div
              key={step}
              className={`orve-track-step ${idx <= currentStepIdx ? 'is-complete' : ''}`}
            >
              <span className="orve-track-step__dot" />
              <span>{ORDER_STATUS_META[step]?.label || step}</span>
            </div>
          ))}
        </div>
      )}

      <div className="orve-account__grid" style={{ marginTop: '2rem' }}>
        <section className="orve-panel">
          <h2>Items Ordered</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {order.items.map((item) => (
              <div key={item.id} className="orve-order-item-row">
                <img
                  src={item.productImage || '/images/hero-runway.jpg'}
                  alt={item.productName}
                />
                <div style={{ flex: 1 }}>
                  <strong>{item.productName}</strong>
                  <small style={{ display: 'block', color: 'var(--text-muted)' }}>
                    {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                  </small>
                </div>
                <strong>{formatPrice(item.lineTotal)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="orve-panel">
          <h2>Shipping & Totals</h2>
          <p>
            <strong>{order.shippingAddress.recipientName}</strong>
            <br />
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.postalCode}
            <br />
            {order.shippingAddress.country}
            <br />
            {order.shippingAddress.phone}
          </p>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-hairline)', marginBlock: '1rem' }} />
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
        </section>
      </div>
    </div>
  );
}
