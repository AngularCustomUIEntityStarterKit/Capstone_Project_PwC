import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';

const STATUS_CLASS = { pending: 'badge-warning', processing: 'badge-info', fulfilled: 'badge-success', cancelled: 'badge-danger' };
const STATUS_TRANSITIONS = { pending: ['processing', 'cancelled'], processing: ['fulfilled', 'cancelled'] };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [modal, setModal] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [newOrder, setNewOrder] = useState({ type: 'outbound', party: '', notes: '', items: [{ productId: '', quantity: '' }] });

  const fetchOrders = useCallback(() => {
    const params = new URLSearchParams();
    if (filterType) params.set('type', filterType);
    if (filterStatus) params.set('status', filterStatus);

    api.get(`/orders?${params}`)
      .then(({ orders, total }) => { setOrders(orders); setTotal(total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [filterType, filterStatus]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    api.get('/inventory').then(({ items }) => setInventory(items)).catch(() => {});
  }, []);

  const closeModal = () => { setModal(null); setSelectedOrder(null); setFormError(''); };

  const openCreate = () => {
    setNewOrder({ type: 'outbound', party: '', notes: '', items: [{ productId: '', quantity: '' }] });
    setFormError('');
    setModal('create');
  };

  const openDetail = (order) => { setSelectedOrder(order); setModal('detail'); };

  const addOrderLine = () => setNewOrder(o => ({ ...o, items: [...o.items, { productId: '', quantity: '' }] }));
  const removeOrderLine = (idx) => setNewOrder(o => ({ ...o, items: o.items.filter((_, i) => i !== idx) }));
  const updateOrderLine = (idx, field, val) => setNewOrder(o => ({
    ...o,
    items: o.items.map((item, i) => i === idx ? { ...item, [field]: val } : item)
  }));

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (newOrder.items.some(i => !i.productId || !i.quantity)) {
      setFormError('All order lines must have a product and quantity');
      return;
    }
    setSaving(true);
    try {
      await api.post('/orders', {
        ...newOrder,
        items: newOrder.items.map(i => ({ productId: i.productId, quantity: Number(i.quantity) }))
      });
      fetchOrders();
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}`, { status });
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        const updated = await api.get(`/orders/${orderId}`);
        setSelectedOrder(updated);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const getProductName = (productId) => inventory.find(i => i.id === productId)?.name || productId;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-desc">{total} order{total !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Create Order</button>
      </div>

      <div className="toolbar">
        <select className="form-input toolbar-filter" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option value="inbound">Inbound (Purchase)</option>
          <option value="outbound">Outbound (Sales)</option>
        </select>
        <select className="form-input toolbar-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="cancelled">Cancelled</option>
        </select>
        {(filterType || filterStatus) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setFilterType(''); setFilterStatus(''); }}>
            Clear filters
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loading">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◈</div>
          <div>No orders found</div>
        </div>
      ) : (
        <div className="card">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Type</th>
                <th>Party</th>
                <th>Items</th>
                <th>Status</th>
                <th>Created</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const unitCount = order.items.reduce((s, i) => s + i.quantity, 0);
                const transitions = STATUS_TRANSITIONS[order.status] || [];
                return (
                  <tr key={order.id}>
                    <td className="font-mono">{order.orderNumber}</td>
                    <td><span className={`badge ${order.type === 'inbound' ? 'badge-info' : 'badge-purple'}`}>{order.type}</span></td>
                    <td>{order.party}</td>
                    <td>
                      <div>{order.items.length} line{order.items.length !== 1 ? 's' : ''}</div>
                      <div className="text-muted">{unitCount} units</div>
                    </td>
                    <td><span className={`badge ${STATUS_CLASS[order.status]}`}>{order.status}</span></td>
                    <td className="text-muted">{order.createdAt}</td>
                    <td className="text-muted">{order.updatedAt}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetail(order)}>View</button>
                        {transitions.includes('processing') && (
                          <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(order.id, 'processing')}>Process</button>
                        )}
                        {transitions.includes('fulfilled') && (
                          <button className="btn btn-success btn-sm" onClick={() => updateStatus(order.id, 'fulfilled')}>Fulfill</button>
                        )}
                        {transitions.includes('cancelled') && (
                          <button className="btn btn-danger-ghost btn-sm" onClick={() => updateStatus(order.id, 'cancelled')}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal === 'detail' && selectedOrder && (
        <Modal title={`Order: ${selectedOrder.orderNumber}`} onClose={closeModal} size="lg">
          <div className="order-detail">
            <div className="order-meta-grid">
              <div><span className="meta-key">Type</span><span className={`badge ${selectedOrder.type === 'inbound' ? 'badge-info' : 'badge-purple'}`}>{selectedOrder.type}</span></div>
              <div><span className="meta-key">Status</span><span className={`badge ${STATUS_CLASS[selectedOrder.status]}`}>{selectedOrder.status}</span></div>
              <div><span className="meta-key">{selectedOrder.type === 'inbound' ? 'Supplier' : 'Customer'}</span><span>{selectedOrder.party}</span></div>
              <div><span className="meta-key">Created</span><span>{selectedOrder.createdAt}</span></div>
            </div>

            {selectedOrder.notes && (
              <div className="order-notes">
                <span className="meta-key">Notes: </span>{selectedOrder.notes}
              </div>
            )}

            <h3 className="section-title">Order Lines</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Location</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Unit Price</th>
                  <th className="text-right">Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.product?.name || '—'}</td>
                    <td className="font-mono text-muted">{item.product?.sku || item.productId}</td>
                    <td>{item.product?.location || '—'}</td>
                    <td className="text-right">{item.quantity} {item.product?.unit}</td>
                    <td className="text-right">${Number(item.product?.unitPrice || 0).toFixed(2)}</td>
                    <td className="text-right font-bold">${(item.quantity * (item.product?.unitPrice || 0)).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={5} className="text-right font-bold">Order Total</td>
                  <td className="text-right font-bold">
                    ${selectedOrder.items.reduce((s, i) => s + i.quantity * (i.product?.unitPrice || 0), 0).toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {STATUS_TRANSITIONS[selectedOrder.status]?.length > 0 && (
              <div className="form-actions">
                <button className="btn btn-secondary" onClick={closeModal}>Close</button>
                {STATUS_TRANSITIONS[selectedOrder.status].includes('processing') && (
                  <button className="btn btn-secondary" onClick={() => updateStatus(selectedOrder.id, 'processing')}>Mark Processing</button>
                )}
                {STATUS_TRANSITIONS[selectedOrder.status].includes('fulfilled') && (
                  <button className="btn btn-success" onClick={() => updateStatus(selectedOrder.id, 'fulfilled')}>
                    Fulfill Order {selectedOrder.type === 'outbound' ? '(deducts stock)' : '(adds stock)'}
                  </button>
                )}
                {STATUS_TRANSITIONS[selectedOrder.status].includes('cancelled') && (
                  <button className="btn btn-danger-ghost" onClick={() => updateStatus(selectedOrder.id, 'cancelled')}>Cancel Order</button>
                )}
              </div>
            )}
            {!STATUS_TRANSITIONS[selectedOrder.status]?.length && (
              <div className="form-actions">
                <button className="btn btn-secondary" onClick={closeModal}>Close</button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {modal === 'create' && (
        <Modal title="Create New Order" onClose={closeModal} size="lg">
          <form onSubmit={handleCreate}>
            {formError && <div className="alert alert-error">{formError}</div>}

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Order Type</label>
                <select className="form-input" value={newOrder.type} onChange={(e) => setNewOrder(o => ({ ...o, type: e.target.value }))} required>
                  <option value="outbound">Outbound (Sales Order)</option>
                  <option value="inbound">Inbound (Purchase Order)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{newOrder.type === 'inbound' ? 'Supplier' : 'Customer'}</label>
                <input
                  className="form-input"
                  type="text"
                  value={newOrder.party}
                  onChange={(e) => setNewOrder(o => ({ ...o, party: e.target.value }))}
                  placeholder={newOrder.type === 'inbound' ? 'Supplier name' : 'Customer name'}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <input
                className="form-input"
                type="text"
                value={newOrder.notes}
                onChange={(e) => setNewOrder(o => ({ ...o, notes: e.target.value }))}
                placeholder="Order reference, special instructions…"
              />
            </div>

            <div className="order-lines-header">
              <h3 className="section-title">Order Lines</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={addOrderLine}>+ Add Line</button>
            </div>

            {newOrder.items.map((line, idx) => (
              <div key={idx} className="order-line">
                <div className="form-group" style={{ flex: 3 }}>
                  <label className="form-label">Product</label>
                  <select
                    className="form-input"
                    value={line.productId}
                    onChange={(e) => updateOrderLine(idx, 'productId', e.target.value)}
                    required
                  >
                    <option value="">Select product…</option>
                    {inventory.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.sku}) — {item.quantity} in stock
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Quantity</label>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    value={line.quantity}
                    onChange={(e) => updateOrderLine(idx, 'quantity', e.target.value)}
                    placeholder="Qty"
                    required
                  />
                </div>
                {newOrder.items.length > 1 && (
                  <button type="button" className="btn btn-danger-ghost btn-sm order-line-remove" onClick={() => removeOrderLine(idx)}>✕</button>
                )}
              </div>
            ))}

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating…' : 'Create Order'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
