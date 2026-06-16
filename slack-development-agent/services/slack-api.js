const { toLogContext } = require('../utils/error-handler');

const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryAfterMs(error, attempt) {
  const retryAfter = Number(error?.retryAfter || error?.headers?.['retry-after'] || error?.data?.retry_after || 0);
  if (retryAfter > 0) {
    return retryAfter * 1000;
  }

  return 250 * 2 ** attempt;
}

function shouldRetry(error) {
  if (error?.data?.error === 'ratelimited') return true;
  return RETRYABLE_STATUS_CODES.has(Number(error?.statusCode));
}

async function callWithRetry(operationName, operation, logger, { maxRetries = 3 } = {}) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= maxRetries || !shouldRetry(error)) {
        break;
      }

      const waitMs = retryAfterMs(error, attempt);
      logger.warn({ operationName, attempt: attempt + 1, waitMs }, 'Retrying Slack API operation');
      await delay(waitMs);
    }
  }

  logger.error({ operationName, error: toLogContext(lastError) }, 'Slack API operation failed');
  throw lastError;
}

async function publishHome(client, userId, view, logger) {
  return callWithRetry(
    'views.publish',
    () => client.views.publish({ user_id: userId, view }),
    logger,
  );
}

async function postMessage(client, payload, logger) {
  return callWithRetry(
    'chat.postMessage',
    () => client.chat.postMessage(payload),
    logger,
  );
}

async function postEphemeral(client, payload, logger) {
  return callWithRetry(
    'chat.postEphemeral',
    () => client.chat.postEphemeral(payload),
    logger,
  );
}

async function openView(client, payload, logger) {
  return callWithRetry(
    'views.open',
    () => client.views.open(payload),
    logger,
  );
}

async function updateMessage(client, payload, logger) {
  return callWithRetry(
    'chat.update',
    () => client.chat.update(payload),
    logger,
  );
}

module.exports = {
  callWithRetry,
  openView,
  postEphemeral,
  postMessage,
  publishHome,
  updateMessage,
};
