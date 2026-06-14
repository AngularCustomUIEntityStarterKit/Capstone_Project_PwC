const router = require('express').Router();
const store = require('../data/mockData');

const TOTAL_LOCATIONS = 200;

router.get('/', (req, res) => {
  const { items, orders } = store;

  const totalSkus = items.length;
  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const totalValue = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const lowStockItems = items.filter(i => i.quantity <= i.reorderLevel);
  const usedLocations = new Set(items.map(i => i.location)).size;
  const storageUtilization = Math.round((usedLocations / TOTAL_LOCATIONS) * 100);

  const ordersByStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const recentOrders = [...orders].reverse().slice(0, 6).map(o => ({
    ...o,
    itemCount: o.items.reduce((s, i) => s + i.quantity, 0)
  }));

  res.json({
    metrics: { totalSkus, totalUnits, totalValue, lowStockCount: lowStockItems.length, storageUtilization, usedLocations, ordersByStatus },
    lowStockItems: lowStockItems.slice(0, 6),
    recentOrders
  });
});

module.exports = router;
