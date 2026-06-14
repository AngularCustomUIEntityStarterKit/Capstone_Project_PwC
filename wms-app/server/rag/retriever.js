'use strict';

/**
 * BM25 retriever — no external dependencies.
 *
 * BM25 parameters (industry defaults):
 *   k1 = 1.5  (term frequency saturation)
 *   b  = 0.75 (document length normalisation)
 */

const K1 = 1.5;
const B = 0.75;

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$.\-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function buildIndex(chunks) {
  const N = chunks.length;
  const tf = [];         // tf[docIdx][term] = raw count
  const df = {};         // df[term] = number of docs containing term
  const docLen = [];

  for (const chunk of chunks) {
    const tokens = tokenize(chunk.text);
    docLen.push(tokens.length);
    const freq = {};
    for (const t of tokens) {
      freq[t] = (freq[t] || 0) + 1;
    }
    tf.push(freq);
    for (const t of Object.keys(freq)) {
      df[t] = (df[t] || 0) + 1;
    }
  }

  const avgLen = docLen.reduce((s, l) => s + l, 0) / N || 1;

  return { N, tf, df, docLen, avgLen };
}

function bm25Score(queryTokens, docIdx, index) {
  const { N, tf, df, docLen, avgLen } = index;
  let score = 0;

  for (const term of queryTokens) {
    if (!df[term]) continue;
    const idf = Math.log((N - df[term] + 0.5) / (df[term] + 0.5) + 1);
    const freq = tf[docIdx][term] || 0;
    const norm = (freq * (K1 + 1)) / (freq + K1 * (1 - B + B * (docLen[docIdx] / avgLen)));
    score += idf * norm;
  }

  return score;
}

/**
 * Retrieve the top-k chunks most relevant to the query.
 *
 * @param {string}   query
 * @param {object[]} chunks  — built by indexer.buildChunks()
 * @param {object}   opts
 * @param {number}   [opts.topK=5]          — max chunks to return
 * @param {number}   [opts.minScore=0.1]    — discard chunks below this BM25 score
 * @returns {object[]}  ranked chunks with an added `score` field
 */
function retrieve(query, chunks, { topK = 5, minScore = 0.1 } = {}) {
  if (!chunks.length) return [];

  const index = buildIndex(chunks);
  const queryTokens = tokenize(query);

  const scored = chunks.map((chunk, idx) => ({
    ...chunk,
    score: bm25Score(queryTokens, idx, index),
  }));

  return scored
    .filter(c => c.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

module.exports = { retrieve };
