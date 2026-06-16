const { homeView } = require('../blocks/home');
const { requestSummaryBlocks } = require('../blocks/messages');
const { requestIntakeModal } = require('../blocks/modals');
const { openView, postEphemeral, publishHome, updateMessage } = require('../services/slack-api');
const { friendlySlackError, toLogContext } = require('../utils/error-handler');

module.exports = function registerActionListeners(app, { store, logger }) {
  app.action('open_request_modal', async ({ ack, body, client }) => {
    await ack();

    try {
      await openView(
        client,
        {
          trigger_id: body.trigger_id,
          view: requestIntakeModal({
            source: body.actions?.[0]?.value || 'action',
            channelId: body.channel?.id || body.container?.channel_id || '',
            userId: body.user?.id,
          }),
        },
        logger,
      );
    } catch (error) {
      logger.error({ error: toLogContext(error) }, 'Failed to open request modal from action');
      const channelId = body.channel?.id || body.container?.channel_id;
      if (channelId) {
        await postEphemeral(
          client,
          {
            channel: channelId,
            user: body.user.id,
            text: friendlySlackError(error),
          },
          logger,
        );
      }
    }
  });

  app.action('refresh_home', async ({ ack, body, client }) => {
    await ack();

    const requests = store.listRequests({ userId: body.user.id, limit: 5 });
    await publishHome(client, body.user.id, homeView({ requests }), logger);
  });

  app.action(/^set_request_status:(triaged|blocked|resolved)$/, async ({ ack, action, body, client, context }) => {
    await ack();

    const nextStatus = context.matches[1];
    const request = store.updateStatus(action.value, nextStatus, body.user.id);
    if (!request) {
      await postEphemeral(
        client,
        {
          channel: body.container.channel_id,
          user: body.user.id,
          text: 'I could not find that request anymore.',
        },
        logger,
      );
      return;
    }

    if (body.container?.channel_id && body.container?.message_ts) {
      await updateMessage(
        client,
        {
          channel: body.container.channel_id,
          ts: body.container.message_ts,
          text: `${request.id} is now ${request.status}`,
          blocks: requestSummaryBlocks(request),
        },
        logger,
      );
    }

    await postEphemeral(
      client,
      {
        channel: body.container.channel_id,
        user: body.user.id,
        text: `${request.id} is now ${request.status}.`,
      },
      logger,
    );
  });
};
