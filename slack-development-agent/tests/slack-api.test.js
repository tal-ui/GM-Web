const assert = require('node:assert/strict');
const test = require('node:test');
const { callWithRetry, openView, postEphemeral } = require('../services/slack-api');

function testLogger() {
  return {
    error() {},
    warn() {},
  };
}

test('callWithRetry retries transient Slack API failures', async () => {
  let attempts = 0;

  const result = await callWithRetry(
    'chat.postMessage',
    async () => {
      attempts += 1;
      if (attempts === 1) {
        const error = new Error('rate limited');
        error.statusCode = 429;
        error.retryAfter = 0.001;
        throw error;
      }
      return { ok: true };
    },
    testLogger(),
    { maxRetries: 1 },
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(attempts, 2);
});

test('Slack API helpers call the expected WebClient methods', async () => {
  const calls = [];
  const client = {
    chat: {
      postEphemeral: async (payload) => {
        calls.push(['chat.postEphemeral', payload]);
        return { ok: true };
      },
    },
    views: {
      open: async (payload) => {
        calls.push(['views.open', payload]);
        return { ok: true };
      },
    },
  };

  await postEphemeral(client, { channel: 'C123', user: 'U123', text: 'hello' }, testLogger());
  await openView(client, { trigger_id: '123.456', view: { type: 'modal' } }, testLogger());

  assert.deepEqual(calls, [
    ['chat.postEphemeral', { channel: 'C123', user: 'U123', text: 'hello' }],
    ['views.open', { trigger_id: '123.456', view: { type: 'modal' } }],
  ]);
});
