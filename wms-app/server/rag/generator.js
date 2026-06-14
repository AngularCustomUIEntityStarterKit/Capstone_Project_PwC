'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT, buildUserMessage } = require('./prompts');

const MODEL = 'claude-haiku-4-5-20251001';
const MAX_TOKENS = 1024;

let _client = null;

function getClient() {
  if (!_client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }
    _client = new Anthropic();
  }
  return _client;
}

/**
 * Generate an answer grounded in the retrieved chunks.
 *
 * @param {string}   query
 * @param {object[]} chunks  — from retriever.retrieve()
 * @returns {Promise<string>} the model's text response
 */
async function generate(query, chunks) {
  const client = getClient();

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [
      { role: 'user', content: buildUserMessage(query, chunks) },
    ],
  });

  const block = message.content.find(b => b.type === 'text');
  return block ? block.text : '';
}

module.exports = { generate };
