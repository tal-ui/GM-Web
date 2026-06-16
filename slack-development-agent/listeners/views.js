const { requestSummaryBlocks } = require('../blocks/messages');
const { postMessage } = require('../services/slack-api');
const { friendlySlackError, toLogContext } = require('../utils/error-handler');
const { validateRequestSubmission } = require('../utils/validators');

function parsePrivateMetadata(view) {
  try {
    return JSON.parse(view.private_metadata || '{}');
  } catch (_error) {
    return {};
  }
}

module.exports = function registerViewListeners(app, { store, config, logger }) {
  app.view('request_intake_submission', async ({ ack, body, view, client }) => {
    const { errors, values } = validateRequestSubmission(view, config.maxTextLength);
    if (Object.keys(errors).length > 0) {
      await ack({ response_action: 'errors', errors });
      return;
    }

    await ack();

    const metadata = parsePrivateMetadata(view);
    const request = store.createRequest({
      ...values,
      requesterId: body.user.id,
      source: metadata.source || 'modal',
      sourceChannelId: metadata.channelId || '',
    });

    logger.info({ requestId: request.id, requesterId: request.requesterId }, 'Slack app request created');

    try {
      await postMessage(
        client,
        {
          channel: body.user.id,
          text: `Created ${request.id}: ${request.title}`,
          blocks: requestSummaryBlocks(request, { includeActions: false }),
        },
        logger,
      );

      if (config.requestChannelId) {
        await postMessage(
          client,
          {
            channel: config.requestChannelId,
            text: `New Slack app request: ${request.id}`,
            blocks: requestSummaryBlocks(request),
          },
          logger,
        );
      }
    } catch (error) {
      logger.error({ requestId: request.id, error: toLogContext(error) }, 'Failed to send request notifications');
      await postMessage(
        client,
        {
          channel: body.user.id,
          text: friendlySlackError(error),
        },
        logger,
      );
    }
  });
};
