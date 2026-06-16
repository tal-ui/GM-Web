function homeView({ requests = [] } = {}) {
  const recentBlocks = requests.length
    ? requests.flatMap((request) => [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${request.id}* - ${request.title}\nStatus: ${request.status}`,
          },
        },
        { type: 'divider' },
      ])
    : [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: 'No recent requests yet. Create one to start building a Slack automation.',
          },
        },
      ];

  return {
    type: 'home',
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: 'Slack Development Agent' },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: 'Capture Slack app ideas, collect implementation details, and route requests for review.',
        },
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Create request' },
            style: 'primary',
            action_id: 'open_request_modal',
            value: 'home',
          },
          {
            type: 'button',
            text: { type: 'plain_text', text: 'Refresh' },
            action_id: 'refresh_home',
            value: 'refresh',
          },
        ],
      },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: '*Recommended intake sequence*' },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: '*1. Purpose*\nWhat business process changes?' },
          { type: 'mrkdwn', text: '*2. Trigger*\nCommand, event, schedule, or webhook?' },
          { type: 'mrkdwn', text: '*3. Interaction*\nMessage, button, modal, or Home tab?' },
          { type: 'mrkdwn', text: '*4. Security*\nMinimum scopes and no hardcoded IDs.' },
        ],
      },
      { type: 'divider' },
      {
        type: 'section',
        text: { type: 'mrkdwn', text: '*Your recent requests*' },
      },
      ...recentBlocks,
    ],
  };
}

module.exports = {
  homeView,
};
