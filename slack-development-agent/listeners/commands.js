const { checklistBlocks, helpBlocks, requestListBlocks, statusBlocks } = require('../blocks/messages');
const { requestIntakeModal } = require('../blocks/modals');
const { openView } = require('../services/slack-api');
const { friendlySlackError, safeRespond, toLogContext } = require('../utils/error-handler');
const { parseCommandText } = require('../utils/validators');

module.exports = function registerCommandListeners(app, { store, logger }) {
  app.command('/slack-agent', async ({ ack, command, client, respond }) => {
    await ack();

    const parsed = parseCommandText(command.text);
    logger.info(
      { userId: command.user_id, channelId: command.channel_id, action: parsed.action },
      'Slash command received',
    );

    if (parsed.action === 'help') {
      await safeRespond(respond, { blocks: helpBlocks(), response_type: 'ephemeral' }, logger);
      return;
    }

    if (parsed.action === 'checklist') {
      await safeRespond(respond, { blocks: checklistBlocks(), response_type: 'ephemeral' }, logger);
      return;
    }

    if (parsed.action === 'list') {
      const requests = store.listRequests({ userId: command.user_id, limit: 5 });
      await safeRespond(respond, { blocks: requestListBlocks(requests), response_type: 'ephemeral' }, logger);
      return;
    }

    if (parsed.action === 'status') {
      if (!parsed.args) {
        await safeRespond(
          respond,
          { text: 'Usage: `/slack-agent status REQ-1234ABCD`', response_type: 'ephemeral' },
          logger,
        );
        return;
      }

      await safeRespond(
        respond,
        { blocks: statusBlocks(store.getRequest(parsed.args)), response_type: 'ephemeral' },
        logger,
      );
      return;
    }

    if (parsed.action === 'new') {
      try {
        await openView(
          client,
          {
            trigger_id: command.trigger_id,
            view: requestIntakeModal({
              source: 'slash_command',
              channelId: command.channel_id,
              userId: command.user_id,
            }),
          },
          logger,
        );
      } catch (error) {
        logger.error({ error: toLogContext(error) }, 'Failed to open request intake modal');
        await safeRespond(
          respond,
          { text: friendlySlackError(error), response_type: 'ephemeral' },
          logger,
        );
      }
      return;
    }

    await safeRespond(
      respond,
      {
        text: 'Unknown command. Try `/slack-agent help`.',
        response_type: 'ephemeral',
      },
      logger,
    );
  });
};
