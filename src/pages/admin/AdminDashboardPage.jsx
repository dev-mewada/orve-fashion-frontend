import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/endpoints';
import { formatDateTime, formatPrice, ORDER_STATUS_META } from '../../utils/formatters';
import './AdminPages.css';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await adminApi.getDashboard();
        if (active) setData(res);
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

  if (loading) {
    return <div className="orve-skeleton" style={{ height: '320px' }} />;
  }

  if (error) {
    return <div className="orve-auth-error">{error}</div>;
  }

  const m = data?.metrics || {};

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Atelier Overview</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Live summary of ORVÉ catalog, orders, inventory, and client activity.
          </p>
        </div>
        <Link to="/admin/products/new" className="orve-btn orve-btn-accent">
          + Add Runway Piece
        </Link>
      </div>

      <div className="orve-admin-kpis">
        <div className="orve-kpi-card orve-kpi-card--orange">
          <span>Gross Revenue (Excl. Cancelled)</span>
          <strong>{formatPrice(m.total_revenue)}</strong>
        </div>
        <div className="orve-kpi-card">
          <span>Total Orders</span>
          <strong>{m.total_orders ?? 0}</strong>
        </div>
        <div className="orve-kpi-card orve-kpi-card--orange">
          <span>Pending Orders</span>
          <strong>{m.pending_orders ?? 0}</strong>
        </div>
        <div className="orve-kpi-card">
          <span>Active Products</span>
          <strong>{m.active_products ?? 0}</strong>
        </div>
        <div className="orve-kpi-card">
          <span>Low Stock Alerts (&le; 5)</span>
          <strong>{m.low_stock_products ?? 0}</strong>
        </div>
        <div className="orve-kpi-card">
          <span>Registered Clients</span>
          <strong>{m.total_customers ?? 0}</strong>
        </div>
      </div>

      <div className="orve-admin-head" style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.75rem', color: 'var(--orve-navy)' }}>Recent Orders</h2>
        <Link to="/admin/orders" className="orve-btn orve-btn-outline">
          Manage All Orders
        </Link>
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Client</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(data?.recentOrders || []).length === 0 ? (
              <tr>
                <td colSpan={6}>No orders placed yet.</td>
              </tr>
            ) : (
              data.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td><strong>{order.orderNumber}</strong></td>
                  <td>{order.customerName}</td>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td>{formatPrice(order.totalAmount)}</td>
                  <td>
                    <span className={`orve-status-pill is-${ORDER_STATUS_META[order.status]?.tone || 'navy'}`}>
                      {ORDER_STATUS_META[order.status]?.label || order.status}
                    </span>
                  </td>
                  <td>
                    <Link to={`/admin/orders/${order.id}`} style={{ color: 'var(--orve-orange)', fontWeight: 700 }}>
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
