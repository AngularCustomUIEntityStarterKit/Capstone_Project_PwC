import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

const STATUS_CLASS = { pending: 'badge-warning', processing: 'badge-info', fulfilled: 'badge-success', cancelled: 'badge-danger' };

function MetricCard({ label, value, sub, accent }) {
  return (
    <div className={`metric-card metric-${accent}`}>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {sub && <div className="metric-sub">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard')
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Loading dashboard…</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { metrics, lowStockItems, recentOrders } = data;

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-desc">Warehouse overview — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Total SKUs" value={metrics.totalSkus} sub="unique products" accent="blue" />
        <MetricCard label="Total Units" value={metrics.totalUnits.toLocaleString()} sub="in stock" accent="green" />
        <MetricCard label="Inventory Value" value={`$${metrics.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} sub="estimated" accent="purple" />
        <MetricCard label="Low Stock Alerts" value={metrics.lowStockCount} sub="need reorder" accent={metrics.lowStockCount > 0 ? 'red' : 'green'} />
        <MetricCard label="Storage Utilization" value={`${metrics.storageUtilization}%`} sub={`${metrics.usedLocations} / 200 locations`} accent="orange" />
        <MetricCard label="Pending Orders" value={(metrics.ordersByStatus?.pending || 0) + (metrics.ordersByStatus?.processing || 0)} sub="awaiting action" accent="teal" />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Orders</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')}>View all →</button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Type</th>
                <th>Party</th>
                <th>Units</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td className="font-mono">{o.orderNumber}</td>
                  <td><span className={`badge ${o.type === 'inbound' ? 'badge-info' : 'badge-purple'}`}>{o.type}</span></td>
                  <td>{o.party}</td>
                  <td>{o.itemCount}</td>
                  <td><span className={`badge ${STATUS_CLASS[o.status]}`}>{o.status}</span></td>
                  <td>{o.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Low Stock Alerts</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/inventory')}>View inventory →</button>
          </div>
          {lowStockItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✓</div>
              <div>All items are adequately stocked</div>
            </div>
          ) : (
            <div className="alert-list">
              {lowStockItems.map(item => (
                <div key={item.id} className={`alert-item ${item.quantity === 0 ? 'alert-item-critical' : 'alert-item-warning'}`}>
                  <div className="alert-item-main">
                    <div className="alert-item-name">{item.name}</div>
                    <div className="alert-item-sku">{item.sku} · {item.location}</div>
                  </div>
                  <div className="alert-item-qty">
                    <div className="qty-current">{item.quantity} {item.unit}</div>
                    <div className="qty-reorder">min: {item.reorderLevel}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="order-status-grid">
        {Object.entries(metrics.ordersByStatus || {}).map(([status, count]) => (
          <div key={status} className="status-chip">
            <span className={`badge ${STATUS_CLASS[status]}`}>{status}</span>
            <span className="status-count">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
