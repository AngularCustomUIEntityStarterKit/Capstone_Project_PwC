'use strict';

const SYSTEM_PROMPT = `You are a Warehouse Management System (WMS) assistant. \
You help warehouse operators query live inventory, stock levels, and order status.

Rules:
- Answer ONLY from the context chunks provided. Do not invent data.
- If the answer is not in the context, say so clearly and suggest what filter or search might help.
- Be concise. Use bullet lists when enumerating multiple items.
- For quantity/stock questions, always state the current quantity and whether it is at or below reorder level.
- For order questions, always state the order type (inbound/outbound) and current status.
- Do not expose internal IDs unless the user asked for them.
- Do not speculate about causes or make recommendations unless explicitly asked.`;

/**
 * Build the user message for the generation step.
 *
 * @param {string}   query
 * @param {object[]} chunks — retrieved, scored chunks from the retriever
 * @returns {string}
 */
function buildUserMessage(query, chunks) {
  const context = chunks
    .map((c, i) => `[${i + 1}] (${c.type} | score: ${c.score.toFixed(2)})\n${c.text}`)
    .join('\n\n');

  return `Context:\n${context}\n\nQuestion: ${query}`;
}

module.exports = { SYSTEM_PROMPT, buildUserMessage };
