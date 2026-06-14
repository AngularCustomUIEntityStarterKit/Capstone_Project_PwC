const router = require('express').Router();
const store = require('../data/mockData');

router.get('/', (req, res) => {
  const { search, category, zone, sort, order = 'asc' } = req.query;
  let result = [...store.items];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(i =>
      i.name.toLowerCase().includes(q) ||
      i.sku.toLowerCase().includes(q) ||
      i.supplier.toLowerCase().includes(q)
    );
  }
  if (category) result = result.filter(i => i.category === category);
  if (zone) result = result.filter(i => i.location.startsWith(zone));

  if (sort) {
    result.sort((a, b) => {
      const va = a[sort], vb = b[sort];
      if (typeof va === 'number') return order === 'asc' ? va - vb : vb - va;
      return order === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }

  const categories = [...new Set(store.items.map(i => i.category))].sort();
  const zones = [...new Set(store.items.map(i => i.location[0]))].sort();

  res.json({ items: result, total: result.length, categories, zones });
});

router.get('/:id', (req, res) => {
  const item = store.items.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

router.post('/', (req, res) => {
  const { name, sku, category, quantity, reorderLevel, location, unitPrice, supplier, unit } = req.body;
  if (!name || !sku || !category) {
    return res.status(400).json({ error: 'name, sku, and category are required' });
  }
  if (store.items.find(i => i.sku === sku)) {
    return res.status(400).json({ error: 'SKU already exists' });
  }
  const item = {
    id: store.getNextItemId(),
    name, sku, category,
    quantity: Number(quantity) || 0,
    reorderLevel: Number(reorderLevel) || 0,
    location: location || 'TBD',
    unitPrice: Number(unitPrice) || 0,
    supplier: supplier || '',
    unit: unit || 'each',
    lastUpdated: new Date().toISOString().split('T')[0]
  };
  store.items.push(item);
  res.status(201).json(item);
});

router.put('/:id', (req, res) => {
  const idx = store.items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });

  const updated = {
    ...store.items[idx],
    ...req.body,
    id: req.params.id,
    quantity: Number(req.body.quantity ?? store.items[idx].quantity),
    reorderLevel: Number(req.body.reorderLevel ?? store.items[idx].reorderLevel),
    unitPrice: Number(req.body.unitPrice ?? store.items[idx].unitPrice),
    lastUpdated: new Date().toISOString().split('T')[0]
  };
  store.items[idx] = updated;
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const idx = store.items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Item not found' });
  store.items.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
