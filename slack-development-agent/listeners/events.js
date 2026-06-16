const { homeView } = require('../blocks/home');
const { helpBlocks } = require('../blocks/messages');
const { postMessage, publishHome } = require('../services/slack-api');
const { toLogContext } = require('../utils/error-handler');

module.exports = function registerEventListeners(app, { store, logger }) {
  app.event('app_home_opened', async ({ event, client }) => {
    const requests = store.listRequests({ userId: event.user, limit: 5 });
    await publishHome(client, event.user, homeView({ requests }), logger);
  });

  app.event('app_mention', async ({ body, event, client }) => {
    if (!store.rememberEvent(body.event_id)) {
      logger.info({ eventId: body.event_id }, 'Skipping duplicate app mention event');
      return;
    }

    try {
      await postMessage(
        client,
        {
          channel: event.channel,
          thread_ts: event.thread_ts || event.ts,
          text: 'I can help capture a Slack app request.',
          blocks: helpBlocks(),
        },
        logger,
      );
    } catch (error) {
      logger.error({ error: toLogContext(error), eventId: body.event_id }, 'Failed to respond to app mention');
    }
  });
};
