function toLogContext(error) {
  return {
    message: error?.message || 'Unknown error',
    slackError: error?.data?.error,
    status: error?.statusCode,
    stack: error?.stack,
  };
}

function friendlySlackError(error) {
  const code = error?.data?.error || error?.code || '';
  const messages = {
    channel_not_found: 'I could not access that channel. Invite the app to the channel and try again.',
    not_in_channel: 'I am not in that channel yet. Invite the app first, then retry.',
    missing_scope: 'The Slack app is missing a required OAuth scope. Ask an admin to reinstall it from the updated manifest.',
    invalid_auth: 'Slack credentials are invalid. Ask an admin to verify the bot token and signing secret.',
    ratelimited: 'Slack rate limited this action. Please retry in a moment.',
  };

  return messages[code] || 'Something went wrong while talking to Slack. Please try again or contact an administrator.';
}

async function safeRespond(respond, payload, logger, context = {}) {
  try {
    await respond(payload);
  } catch (error) {
    logger.error({ error: toLogContext(error), context }, 'Failed to send Slack response');
  }
}

module.exports = {
  friendlySlackError,
  safeRespond,
  toLogContext,
};
