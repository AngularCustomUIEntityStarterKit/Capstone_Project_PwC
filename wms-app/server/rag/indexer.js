'use strict';

/**
 * Builds a flat list of text chunks from the live in-memory store.
 * Each chunk carries an id, type, and the searchable text corpus alongside
 * the raw source object so the generator can cite and render it accurately.
 *
 * Called on every retrieval so the index always reflects current data — no
 * stale cache to invalidate.
 */

function buildChunks(store) {
  const chunks = [];

  for (const item of store.items) {
    const lowStock = item.quantity <= item.reorderLevel;
    chunks.push({
      id: item.id,
      type: 'item',
      source: item,
      text: [
        `Item ${item.id}: ${item.name}`,
        `SKU: ${item.sku}`,
        `Category: ${item.category}`,
        `Quantity: ${item.quantity} ${item.unit}`,
        `Reorder level: ${item.reorderLevel}`,
        lowStock ? 'Status: LOW STOCK' : 'Status: in stock',
        `Location: ${item.location}`,
        `Unit price: $${item.unitPrice}`,
        `Supplier: ${item.supplier}`,
        `Last updated: ${item.lastUpdated}`,
      ].join('. '),
    });
  }

  for (const order of store.orders) {
    const itemNames = order.items
      .map(oi => {
        const found = store.items.find(i => i.id === oi.productId);
        return found ? `${found.name} x${oi.quantity}` : `${oi.productId} x${oi.quantity}`;
      })
      .join(', ');

    chunks.push({
      id: order.id,
      type: 'order',
      source: order,
      text: [
        `Order ${order.id} (${order.orderNumber})`,
        `Type: ${order.type}`,
        `Status: ${order.status}`,
        `Party: ${order.party}`,
        `Items: ${itemNames}`,
        order.notes ? `Notes: ${order.notes}` : '',
        `Created: ${order.createdAt}`,
        `Updated: ${order.updatedAt}`,
      ].filter(Boolean).join('. '),
    });
  }

  return chunks;
}

module.exports = { buildChunks };
