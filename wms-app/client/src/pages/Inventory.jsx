import { useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import Modal from '../components/Modal';

const EMPTY_FORM = { name: '', sku: '', category: '', quantity: '', reorderLevel: '', location: '', unitPrice: '', supplier: '', unit: 'each' };
const UNITS = ['each', 'pair', 'set', 'kit', 'pack', 'roll', 'sheet', 'spool', 'box'];

function StockBadge({ quantity, reorderLevel }) {
  if (quantity === 0) return <span className="badge badge-danger">Out of Stock</span>;
  if (quantity <= reorderLevel) return <span className="badge badge-warning">Low Stock</span>;
  return <span className="badge badge-success">In Stock</span>;
}

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [sort, setSort] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchItems = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterCategory) params.set('category', filterCategory);
    if (filterZone) params.set('zone', filterZone);
    if (sort) params.set('sort', sort);
    params.set('order', sortOrder);

    api.get(`/inventory?${params}`)
      .then(({ items, total, categories, zones }) => {
        setItems(items);
        setTotal(total);
        setCategories(categories);
        setZones(zones);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, filterCategory, filterZone, sort, sortOrder]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openAdd = () => { setForm(EMPTY_FORM); setFormError(''); setModal('add'); };
  const openEdit = (item) => { setForm({ ...item, quantity: String(item.quantity), reorderLevel: String(item.reorderLevel), unitPrice: String(item.unitPrice) }); setFormError(''); setModal('edit'); };
  const closeModal = () => { setModal(null); setDeleteTarget(null); };

  const handleSort = (col) => {
    if (sort === col) setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setSortOrder('asc'); }
  };

  const SortIcon = ({ col }) => sort === col ? (sortOrder === 'asc' ? ' ↑' : ' ↓') : ' ↕';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (modal === 'add') {
        await api.post('/inventory', form);
      } else {
        await api.put(`/inventory/${form.id}`, form);
      }
      fetchItems();
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/inventory/${deleteTarget.id}`);
      fetchItems();
      closeModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const formField = (key, label, type = 'text', opts = {}) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {opts.options ? (
        <select className="form-input" value={form[key]} onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))} required={opts.required}>
          <option value="">Select {label}</option>
          {opts.options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input
          className="form-input"
          type={type}
          value={form[key]}
          onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={opts.placeholder || ''}
          required={opts.required}
          min={opts.min}
          step={opts.step}
        />
      )}
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-desc">{total} item{total !== 1 ? 's' : ''} found</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
      </div>

      <div className="toolbar">
        <input
          className="form-input toolbar-search"
          type="text"
          placeholder="Search by name, SKU, or supplier…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-input toolbar-filter" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="form-input toolbar-filter" value={filterZone} onChange={(e) => setFilterZone(e.target.value)}>
          <option value="">All Zones</option>
          {zones.map(z => <option key={z} value={z}>Zone {z}</option>)}
        </select>
        {(search || filterCategory || filterZone) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterCategory(''); setFilterZone(''); }}>
            Clear filters
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loading">Loading inventory…</div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◫</div>
          <div>No items found</div>
        </div>
      ) : (
        <div className="card">
          <table className="table table-hover">
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('sku')}>SKU<SortIcon col="sku" /></th>
                <th className="sortable" onClick={() => handleSort('name')}>Name<SortIcon col="name" /></th>
                <th className="sortable" onClick={() => handleSort('category')}>Category<SortIcon col="category" /></th>
                <th className="sortable text-right" onClick={() => handleSort('quantity')}>Qty<SortIcon col="quantity" /></th>
                <th className="text-right">Reorder At</th>
                <th>Location</th>
                <th className="sortable text-right" onClick={() => handleSort('unitPrice')}>Unit Price<SortIcon col="unitPrice" /></th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td className="font-mono text-muted">{item.sku}</td>
                  <td>
                    <div className="item-name">{item.name}</div>
                    <div className="item-supplier text-muted">{item.supplier}</div>
                  </td>
                  <td><span className="tag">{item.category}</span></td>
                  <td className={`text-right font-bold ${item.quantity <= item.reorderLevel ? 'text-danger' : ''}`}>
                    {item.quantity} <span className="text-muted font-normal">{item.unit}</span>
                  </td>
                  <td className="text-right text-muted">{item.reorderLevel}</td>
                  <td><span className="location-tag">{item.location}</span></td>
                  <td className="text-right">${Number(item.unitPrice).toFixed(2)}</td>
                  <td><StockBadge quantity={item.quantity} reorderLevel={item.reorderLevel} /></td>
                  <td>
                    <div className="action-btns">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => { setDeleteTarget(item); setModal('delete'); }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Inventory Item' : `Edit: ${form.name}`} onClose={closeModal} size="lg">
          <form onSubmit={handleSubmit}>
            {formError && <div className="alert alert-error">{formError}</div>}
            <div className="form-grid-2">
              {formField('name', 'Product Name', 'text', { required: true, placeholder: 'e.g. Safety Hard Hat' })}
              {formField('sku', 'SKU', 'text', { required: true, placeholder: 'e.g. SAFE-HAT-001' })}
              {formField('category', 'Category', 'text', { required: true, options: [...categories, ...(categories.includes(form.category) ? [] : form.category ? [form.category] : [])] })}
              {formField('unit', 'Unit', 'text', { options: UNITS })}
              {formField('quantity', 'Quantity', 'number', { required: true, min: '0' })}
              {formField('reorderLevel', 'Reorder Level', 'number', { required: true, min: '0' })}
              {formField('location', 'Location', 'text', { required: true, placeholder: 'e.g. A1-01' })}
              {formField('unitPrice', 'Unit Price ($)', 'number', { required: true, min: '0', step: '0.01' })}
            </div>
            {formField('supplier', 'Supplier', 'text', { placeholder: 'e.g. SafeGuard Inc.' })}
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : modal === 'add' ? 'Add Item' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'delete' && deleteTarget && (
        <Modal title="Delete Item" onClose={closeModal} size="sm">
          <p>Are you sure you want to delete <strong>{deleteTarget.name}</strong>?</p>
          <p className="text-muted">SKU: {deleteTarget.sku} &nbsp;·&nbsp; {deleteTarget.quantity} units in stock</p>
          <p className="text-danger">This action cannot be undone.</p>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
