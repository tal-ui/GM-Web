function helpBlocks() {
  return [
    {
      type: 'header',
      text: { type: 'plain_text', text: 'Slack Development Agent' },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: 'Use this app to capture, triage, and route Slack app or automation requests with enough detail for implementation.',
      },
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: '*Start a request*\n`/slack-agent new`' },
        { type: 'mrkdwn', text: '*Check status*\n`/slack-agent status REQ-1234ABCD`' },
        { type: 'mrkdwn', text: '*Recent requests*\n`/slack-agent list`' },
        { type: 'mrkdwn', text: '*Deployment checklist*\n`/slack-agent checklist`' },
      ],
    },
    {
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: 'Create request' },
          style: 'primary',
          action_id: 'open_request_modal',
          value: 'help',
        },
      ],
    },
  ];
}

function checklistBlocks() {
  const checklist = [
    'Credentials are stored only in environment variables.',
    'Events API and Block Kit are used; RTM is not used.',
    'Every slash command or interaction acknowledges within 3 seconds.',
    'OAuth scopes are limited to commands, chat:write, and app_mentions:read.',
    'Duplicate event deliveries are ignored through an idempotency cache.',
    'Slack API calls retry rate limits and transient failures up to 3 times.',
    'All user input is validated and sanitized before processing.',
  ];

  return [
    {
      type: 'header',
      text: { type: 'plain_text', text: 'Pre-deployment checklist' },
    },
    ...checklist.map((item) => ({
      type: 'section',
      text: { type: 'mrkdwn', text: `- ${item}` },
    })),
  ];
}

function requestSummaryBlocks(request, { includeActions = true } = {}) {
  const blocks = [
    {
      type: 'header',
      text: { type: 'plain_text', text: request.title },
    },
    {
      type: 'section',
      fields: [
        { type: 'mrkdwn', text: `*Request ID:*\n${request.id}` },
        { type: 'mrkdwn', text: `*Status:*\n${request.status}` },
        { type: 'mrkdwn', text: `*Requester:*\n<@${request.requesterId}>` },
        { type: 'mrkdwn', text: `*Trigger:*\n${request.triggerType}` },
        { type: 'mrkdwn', text: `*Interaction:*\n${request.interactionType}` },
        { type: 'mrkdwn', text: `*Deployment:*\n${request.deploymentTarget}` },
      ],
    },
    {
      type: 'section',
      text: { type: 'mrkdwn', text: `*Purpose:*\n${request.appPurpose}` },
    },
  ];

  if (request.externalSystems) {
    blocks.push({
      type: 'section',
      text: { type: 'mrkdwn', text: `*External systems:*\n${request.externalSystems}` },
    });
  }

  if (request.targetChannelId) {
    blocks.push({
      type: 'context',
      elements: [{ type: 'mrkdwn', text: `Target channel: <#${request.targetChannelId}>` }],
    });
  }

  if (includeActions) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: 'Mark triaged' },
          style: 'primary',
          action_id: 'set_request_status:triaged',
          value: request.id,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: 'Mark blocked' },
          action_id: 'set_request_status:blocked',
          value: request.id,
        },
        {
          type: 'button',
          text: { type: 'plain_text', text: 'Mark resolved' },
          action_id: 'set_request_status:resolved',
          value: request.id,
        },
      ],
    });
  }

  return blocks;
}

function requestListBlocks(requests) {
  if (!requests.length) {
    return [
      {
        type: 'section',
        text: { type: 'mrkdwn', text: 'No requests found yet. Use `/slack-agent new` to create one.' },
      },
    ];
  }

  return requests.flatMap((request) => [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*${request.id}* - ${request.title}\nStatus: ${request.status} | Updated: ${request.updatedAt}`,
      },
    },
    { type: 'divider' },
  ]);
}

function statusBlocks(request) {
  if (!request) {
    return [
      {
        type: 'section',
        text: { type: 'mrkdwn', text: 'I could not find that request ID. Check the ID and try again.' },
      },
    ];
  }

  return requestSummaryBlocks(request, { includeActions: false });
}

module.exports = {
  checklistBlocks,
  helpBlocks,
  requestListBlocks,
  requestSummaryBlocks,
  statusBlocks,
};
