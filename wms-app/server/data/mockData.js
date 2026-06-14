let items = [
  { id: 'ITM-001', sku: 'ELEC-LPT-001', name: 'Laptop Dell XPS 15', category: 'Electronics', quantity: 45, reorderLevel: 10, location: 'A1-01', unitPrice: 1299.99, supplier: 'Dell Inc.', unit: 'each', lastUpdated: '2025-04-10' },
  { id: 'ITM-002', sku: 'ELEC-PHN-001', name: 'iPhone 15 Pro', category: 'Electronics', quantity: 8, reorderLevel: 15, location: 'A1-02', unitPrice: 999.99, supplier: 'Apple Inc.', unit: 'each', lastUpdated: '2025-04-11' },
  { id: 'ITM-003', sku: 'ELEC-CAB-001', name: 'USB-C Cable 2m', category: 'Electronics', quantity: 250, reorderLevel: 50, location: 'A2-01', unitPrice: 12.99, supplier: 'Anker', unit: 'each', lastUpdated: '2025-04-08' },
  { id: 'ITM-004', sku: 'ELEC-MON-001', name: '27" 4K Monitor', category: 'Electronics', quantity: 32, reorderLevel: 8, location: 'A2-02', unitPrice: 449.99, supplier: 'LG Electronics', unit: 'each', lastUpdated: '2025-04-12' },
  { id: 'ITM-005', sku: 'ELEC-KBD-001', name: 'Mechanical Keyboard', category: 'Electronics', quantity: 18, reorderLevel: 5, location: 'A3-01', unitPrice: 129.99, supplier: 'Keychron', unit: 'each', lastUpdated: '2025-04-09' },
  { id: 'ITM-006', sku: 'ELEC-NET-001', name: 'Network Switch 24-port', category: 'Electronics', quantity: 12, reorderLevel: 3, location: 'A3-02', unitPrice: 299.99, supplier: 'Cisco', unit: 'each', lastUpdated: '2025-04-07' },
  { id: 'ITM-007', sku: 'TOOL-DRL-001', name: 'Drill Bit Set (50pc)', category: 'Tools', quantity: 35, reorderLevel: 10, location: 'B1-01', unitPrice: 49.99, supplier: 'DeWalt', unit: 'set', lastUpdated: '2025-04-06' },
  { id: 'ITM-008', sku: 'TOOL-WRN-001', name: 'Adjustable Wrench Set', category: 'Tools', quantity: 22, reorderLevel: 8, location: 'B1-02', unitPrice: 34.99, supplier: 'Stanley', unit: 'set', lastUpdated: '2025-04-05' },
  { id: 'ITM-009', sku: 'TOOL-SCR-001', name: 'Precision Screwdriver Kit', category: 'Tools', quantity: 40, reorderLevel: 10, location: 'B2-01', unitPrice: 24.99, supplier: 'iFixit', unit: 'kit', lastUpdated: '2025-04-04' },
  { id: 'ITM-010', sku: 'TOOL-LVL-001', name: 'Digital Level Tool', category: 'Tools', quantity: 5, reorderLevel: 5, location: 'B2-02', unitPrice: 79.99, supplier: 'Bosch', unit: 'each', lastUpdated: '2025-04-13' },
  { id: 'ITM-011', sku: 'TOOL-MSR-001', name: 'Steel Measuring Tape 10m', category: 'Tools', quantity: 60, reorderLevel: 15, location: 'B3-01', unitPrice: 14.99, supplier: 'Stanley', unit: 'each', lastUpdated: '2025-04-03' },
  { id: 'ITM-012', sku: 'PACK-BOX-S01', name: 'Cardboard Box Small', category: 'Packaging', quantity: 500, reorderLevel: 100, location: 'C1-01', unitPrice: 1.29, supplier: 'BoxCo', unit: 'each', lastUpdated: '2025-04-02' },
  { id: 'ITM-013', sku: 'PACK-BOX-M01', name: 'Cardboard Box Medium', category: 'Packaging', quantity: 350, reorderLevel: 100, location: 'C1-02', unitPrice: 1.99, supplier: 'BoxCo', unit: 'each', lastUpdated: '2025-04-02' },
  { id: 'ITM-014', sku: 'PACK-BOX-L01', name: 'Cardboard Box Large', category: 'Packaging', quantity: 150, reorderLevel: 50, location: 'C2-01', unitPrice: 2.99, supplier: 'BoxCo', unit: 'each', lastUpdated: '2025-04-02' },
  { id: 'ITM-015', sku: 'PACK-BUB-001', name: 'Bubble Wrap Roll 50m', category: 'Packaging', quantity: 30, reorderLevel: 10, location: 'C2-02', unitPrice: 18.99, supplier: 'ShieldPack', unit: 'roll', lastUpdated: '2025-04-01' },
  { id: 'ITM-016', sku: 'PACK-TAP-001', name: 'Packing Tape 48mm', category: 'Packaging', quantity: 200, reorderLevel: 50, location: 'C3-01', unitPrice: 3.99, supplier: 'ShieldPack', unit: 'roll', lastUpdated: '2025-03-31' },
  { id: 'ITM-017', sku: 'RAW-STL-001', name: 'Steel Rod 10mm x 1m', category: 'Raw Materials', quantity: 80, reorderLevel: 20, location: 'D1-01', unitPrice: 8.99, supplier: 'MetalWorks Co.', unit: 'each', lastUpdated: '2025-03-30' },
  { id: 'ITM-018', sku: 'RAW-ALU-001', name: 'Aluminum Sheet 1m x 2m', category: 'Raw Materials', quantity: 25, reorderLevel: 10, location: 'D1-02', unitPrice: 45.99, supplier: 'AluminumWorks', unit: 'sheet', lastUpdated: '2025-03-29' },
  { id: 'ITM-019', sku: 'RAW-COP-001', name: 'Copper Wire 100m', category: 'Raw Materials', quantity: 15, reorderLevel: 5, location: 'D2-01', unitPrice: 89.99, supplier: 'Copper Co.', unit: 'spool', lastUpdated: '2025-03-28' },
  { id: 'ITM-020', sku: 'RAW-PVC-001', name: 'PVC Pipe 2m', category: 'Raw Materials', quantity: 100, reorderLevel: 30, location: 'D2-02', unitPrice: 6.99, supplier: 'PipeLine Inc.', unit: 'each', lastUpdated: '2025-03-27' },
  { id: 'ITM-021', sku: 'RAW-RUB-001', name: 'Rubber Gasket (50pk)', category: 'Raw Materials', quantity: 3, reorderLevel: 10, location: 'D3-01', unitPrice: 12.99, supplier: 'SealRight', unit: 'pack', lastUpdated: '2025-04-14' },
  { id: 'ITM-022', sku: 'SAFE-HAT-001', name: 'Safety Hard Hat', category: 'Safety Equipment', quantity: 50, reorderLevel: 20, location: 'B4-01', unitPrice: 22.99, supplier: 'SafeGuard', unit: 'each', lastUpdated: '2025-03-26' },
  { id: 'ITM-023', sku: 'SAFE-GLV-001', name: 'Safety Gloves (pair)', category: 'Safety Equipment', quantity: 7, reorderLevel: 20, location: 'B4-02', unitPrice: 14.99, supplier: 'SafeGuard', unit: 'pair', lastUpdated: '2025-04-14' },
  { id: 'ITM-024', sku: 'SAFE-VST-001', name: 'Hi-Vis Safety Vest', category: 'Safety Equipment', quantity: 35, reorderLevel: 15, location: 'A4-01', unitPrice: 19.99, supplier: 'SafeGuard', unit: 'each', lastUpdated: '2025-03-25' },
  { id: 'ITM-025', sku: 'SAFE-GOG-001', name: 'Safety Goggles', category: 'Safety Equipment', quantity: 28, reorderLevel: 10, location: 'A4-02', unitPrice: 9.99, supplier: 'SafeGuard', unit: 'each', lastUpdated: '2025-03-24' }
];

let orders = [
  { id: 'ORD-001', orderNumber: 'PO-2025-001', type: 'inbound', status: 'fulfilled', party: 'Dell Inc.', notes: 'Quarterly laptop restock', items: [{ productId: 'ITM-001', quantity: 20 }], createdAt: '2025-04-01', updatedAt: '2025-04-03' },
  { id: 'ORD-002', orderNumber: 'PO-2025-002', type: 'inbound', status: 'fulfilled', party: 'Apple Inc.', notes: 'iOS device order', items: [{ productId: 'ITM-002', quantity: 25 }], createdAt: '2025-04-02', updatedAt: '2025-04-04' },
  { id: 'ORD-003', orderNumber: 'PO-2025-003', type: 'inbound', status: 'fulfilled', party: 'BoxCo', notes: 'Packaging restock', items: [{ productId: 'ITM-012', quantity: 300 }, { productId: 'ITM-013', quantity: 200 }, { productId: 'ITM-014', quantity: 100 }], createdAt: '2025-04-03', updatedAt: '2025-04-04' },
  { id: 'ORD-004', orderNumber: 'PO-2025-004', type: 'inbound', status: 'fulfilled', party: 'MetalWorks Co.', notes: 'Raw material bulk order', items: [{ productId: 'ITM-017', quantity: 50 }, { productId: 'ITM-020', quantity: 80 }], createdAt: '2025-04-04', updatedAt: '2025-04-05' },
  { id: 'ORD-005', orderNumber: 'PO-2025-005', type: 'inbound', status: 'processing', party: 'SafeGuard', notes: 'Safety equipment restock Q2', items: [{ productId: 'ITM-022', quantity: 30 }, { productId: 'ITM-023', quantity: 50 }, { productId: 'ITM-024', quantity: 20 }], createdAt: '2025-04-10', updatedAt: '2025-04-10' },
  { id: 'ORD-006', orderNumber: 'PO-2025-006', type: 'inbound', status: 'pending', party: 'LG Electronics', notes: 'Monitor refresh order', items: [{ productId: 'ITM-004', quantity: 15 }], createdAt: '2025-04-12', updatedAt: '2025-04-12' },
  { id: 'ORD-007', orderNumber: 'PO-2025-007', type: 'inbound', status: 'fulfilled', party: 'DeWalt', notes: 'Tool inventory top-up', items: [{ productId: 'ITM-007', quantity: 20 }, { productId: 'ITM-008', quantity: 15 }], createdAt: '2025-04-05', updatedAt: '2025-04-07' },
  { id: 'ORD-008', orderNumber: 'PO-2025-008', type: 'inbound', status: 'pending', party: 'Copper Co.', notes: 'Wire restock', items: [{ productId: 'ITM-019', quantity: 25 }], createdAt: '2025-04-13', updatedAt: '2025-04-13' },
  { id: 'ORD-009', orderNumber: 'PO-2025-009', type: 'inbound', status: 'pending', party: 'SealRight', notes: 'Urgent gasket restock', items: [{ productId: 'ITM-021', quantity: 30 }], createdAt: '2025-04-14', updatedAt: '2025-04-14' },
  { id: 'ORD-010', orderNumber: 'PO-2025-010', type: 'inbound', status: 'processing', party: 'AluminumWorks', notes: 'Sheet metal Q2 order', items: [{ productId: 'ITM-018', quantity: 20 }], createdAt: '2025-04-11', updatedAt: '2025-04-12' },
  { id: 'ORD-011', orderNumber: 'SO-2025-001', type: 'outbound', status: 'fulfilled', party: 'TechStart Ltd', notes: 'Office equipment setup', items: [{ productId: 'ITM-001', quantity: 5 }, { productId: 'ITM-004', quantity: 3 }], createdAt: '2025-04-02', updatedAt: '2025-04-03' },
  { id: 'ORD-012', orderNumber: 'SO-2025-002', type: 'outbound', status: 'fulfilled', party: 'City Council', notes: 'Public works safety gear', items: [{ productId: 'ITM-022', quantity: 10 }, { productId: 'ITM-024', quantity: 20 }, { productId: 'ITM-025', quantity: 15 }], createdAt: '2025-04-04', updatedAt: '2025-04-06' },
  { id: 'ORD-013', orderNumber: 'SO-2025-003', type: 'outbound', status: 'fulfilled', party: 'Smith & Co', notes: 'Cable bulk order', items: [{ productId: 'ITM-003', quantity: 100 }], createdAt: '2025-04-06', updatedAt: '2025-04-07' },
  { id: 'ORD-014', orderNumber: 'SO-2025-004', type: 'outbound', status: 'processing', party: 'BuildRight Inc', notes: 'Construction tools order', items: [{ productId: 'ITM-007', quantity: 10 }, { productId: 'ITM-008', quantity: 8 }, { productId: 'ITM-009', quantity: 15 }], createdAt: '2025-04-09', updatedAt: '2025-04-09' },
  { id: 'ORD-015', orderNumber: 'SO-2025-005', type: 'outbound', status: 'processing', party: 'LocalBiz Office', notes: 'IT equipment refresh', items: [{ productId: 'ITM-005', quantity: 10 }, { productId: 'ITM-003', quantity: 20 }], createdAt: '2025-04-10', updatedAt: '2025-04-11' },
  { id: 'ORD-016', orderNumber: 'SO-2025-006', type: 'outbound', status: 'pending', party: 'Enterprise Solutions', notes: 'Network infrastructure rollout', items: [{ productId: 'ITM-006', quantity: 5 }, { productId: 'ITM-004', quantity: 10 }], createdAt: '2025-04-13', updatedAt: '2025-04-13' },
  { id: 'ORD-017', orderNumber: 'SO-2025-007', type: 'outbound', status: 'pending', party: 'Acme Corp', notes: 'Mixed supply order', items: [{ productId: 'ITM-001', quantity: 3 }, { productId: 'ITM-005', quantity: 5 }, { productId: 'ITM-003', quantity: 30 }], createdAt: '2025-04-14', updatedAt: '2025-04-14' },
  { id: 'ORD-018', orderNumber: 'SO-2025-008', type: 'outbound', status: 'cancelled', party: 'CancelledCustomer', notes: 'Order cancelled by customer', items: [{ productId: 'ITM-001', quantity: 10 }], createdAt: '2025-04-05', updatedAt: '2025-04-06' },
  { id: 'ORD-019', orderNumber: 'SO-2025-009', type: 'outbound', status: 'fulfilled', party: 'ConstructionCo', notes: 'Site materials', items: [{ productId: 'ITM-017', quantity: 20 }, { productId: 'ITM-020', quantity: 30 }, { productId: 'ITM-011', quantity: 10 }], createdAt: '2025-04-07', updatedAt: '2025-04-08' },
  { id: 'ORD-020', orderNumber: 'SO-2025-010', type: 'outbound', status: 'pending', party: 'StartupXYZ', notes: 'New office setup', items: [{ productId: 'ITM-001', quantity: 8 }, { productId: 'ITM-004', quantity: 8 }, { productId: 'ITM-005', quantity: 8 }, { productId: 'ITM-006', quantity: 2 }], createdAt: '2025-04-14', updatedAt: '2025-04-14' }
];

let nextItemNum = 26;
let nextOrderNum = 21;

const getNextItemId = () => `ITM-${String(nextItemNum++).padStart(3, '0')}`;
const getNextOrderNum = () => nextOrderNum++;

module.exports = { items, orders, getNextItemId, getNextOrderNum };
