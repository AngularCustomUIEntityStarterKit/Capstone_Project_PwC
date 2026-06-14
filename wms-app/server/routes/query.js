'use strict';

const router = require('express').Router();
const store = require('../data/mockData');
const engine = require('../rag/engine');

/**
 * POST /api/query
 *
 * Body:
 *   { "query": "Which items are below reorder level?" }
 *
 * Optional body params:
 *   { "topK": 8, "minScore": 0.05 }
 *
 * Response:
 *   {
 *     "query":   "...",
 *     "answer":  "...",
 *     "sources": [{ "id": "ITM-002", "type": "item", "score": 2.14 }, ...]
 *   }
 */
router.post('/', async (req, res) => {
  const { query, topK, minScore } = req.body;

  if (!query || typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: '`query` string is required' });
  }

  if (topK !== undefined && (typeof topK !== 'number' || topK < 1 || topK > 20)) {
    return res.status(400).json({ error: '`topK` must be a number between 1 and 20' });
  }

  try {
    const result = await engine.query(query.trim(), store, {
      topK: topK ?? 5,
      minScore: minScore ?? 0.1,
    });
    res.json(result);
  } catch (err) {
    if (err.message?.includes('ANTHROPIC_API_KEY')) {
      return res.status(503).json({ error: 'RAG service unavailable: API key not configured' });
    }
    console.error('[RAG] query error:', err.message);
    res.status(500).json({ error: 'Internal error processing query' });
  }
});

module.exports = router;
