const router = require('express').Router();
const store = require('../data/mockData');

const hydrateOrder = (order) => ({
  ...order,
  items: order.items.map(oi => ({
    ...oi,
    product: store.items.find(i => i.id === oi.productId) || null
  }))
});

router.get('/', (req, res) => {
  const { type, status } = req.query;
  let result = [...store.orders];
  if (type) result = result.filter(o => o.type === type);
  if (status) result = result.filter(o => o.status === status);
  result.reverse();
  res.json({ orders: result.map(hydrateOrder), total: result.length });
});

router.get('/:id', (req, res) => {
  const order = store.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(hydrateOrder(order));
});

router.post('/', (req, res) => {
  const { type, party, notes, items } = req.body;
  if (!type || !party || !items?.length) {
    return res.status(400).json({ error: 'type, party, and items are required' });
  }

  const num = store.getNextOrderNum();
  const prefix = type === 'inbound' ? 'PO' : 'SO';
  const year = new Date().getFullYear();

  const order = {
    id: `ORD-${String(num).padStart(3, '0')}`,
    orderNumber: `${prefix}-${year}-${String(num).padStart(3, '0')}`,
    type, party,
    notes: notes || '',
    status: 'pending',
    items: items.map(i => ({ productId: i.productId, quantity: Number(i.quantity) })),
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0]
  };

  store.orders.push(order);
  res.status(201).json(hydrateOrder(order));
});

router.put('/:id', (req, res) => {
  const idx = store.orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const order = store.orders[idx];
  const { status } = req.body;

  if (status === 'fulfilled' && order.status !== 'fulfilled') {
    for (const oi of order.items) {
      const itemIdx = store.items.findIndex(i => i.id === oi.productId);
      if (itemIdx !== -1) {
        if (order.type === 'outbound') {
          store.items[itemIdx].quantity = Math.max(0, store.items[itemIdx].quantity - oi.quantity);
        } else {
          store.items[itemIdx].quantity += oi.quantity;
        }
        store.items[itemIdx].lastUpdated = new Date().toISOString().split('T')[0];
      }
    }
  }

  store.orders[idx] = {
    ...order,
    ...req.body,
    id: order.id,
    orderNumber: order.orderNumber,
    updatedAt: new Date().toISOString().split('T')[0]
  };

  res.json(hydrateOrder(store.orders[idx]));
});

module.exports = router;
