'use strict';

/**
 * RAG pipeline orchestrator.
 *
 * Flow: build chunks → retrieve → generate → return structured result
 *
 * The store is passed in at call time (not module load) so the engine always
 * operates on live data — no restart required after inventory/order changes.
 */

const { buildChunks } = require('./indexer');
const { retrieve } = require('./retriever');
const { generate } = require('./generator');

const DEFAULT_TOP_K = 5;
const DEFAULT_MIN_SCORE = 0.1;

/**
 * @param {string} query           — natural-language question from the user
 * @param {object} store           — the live mockData module { items, orders, … }
 * @param {object} [opts]
 * @param {number} [opts.topK]     — max chunks to retrieve (default: 5)
 * @param {number} [opts.minScore] — BM25 score floor (default: 0.1)
 * @returns {Promise<{answer: string, sources: object[], query: string}>}
 */
async function query(queryText, store, opts = {}) {
  const topK = opts.topK ?? DEFAULT_TOP_K;
  const minScore = opts.minScore ?? DEFAULT_MIN_SCORE;

  const chunks = buildChunks(store);
  const retrieved = retrieve(queryText, chunks, { topK, minScore });

  if (!retrieved.length) {
    return {
      query: queryText,
      answer: 'No relevant inventory or order data found for your query. Try using item names, SKUs, categories, or order numbers.',
      sources: [],
    };
  }

  const answer = await generate(queryText, retrieved);

  return {
    query: queryText,
    answer,
    sources: retrieved.map(c => ({
      id: c.id,
      type: c.type,
      score: parseFloat(c.score.toFixed(3)),
    })),
  };
}

module.exports = { query };
