const { requestIntakeModal } = require('../blocks/modals');
const { openView } = require('../services/slack-api');
const { toLogContext } = require('../utils/error-handler');

module.exports = function registerShortcutListeners(app, { logger }) {
  app.shortcut('new_slack_app_request', async ({ ack, shortcut, client }) => {
    await ack();

    try {
      await openView(
        client,
        {
          trigger_id: shortcut.trigger_id,
          view: requestIntakeModal({
            source: 'global_shortcut',
            userId: shortcut.user.id,
          }),
        },
        logger,
      );
    } catch (error) {
      logger.error({ error: toLogContext(error) }, 'Failed to open modal from shortcut');
    }
  });
};
