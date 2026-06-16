const triggerOptions = [
  ['slash_command', 'Slash command'],
  ['event', 'Event subscription'],
  ['message_shortcut', 'Message shortcut'],
  ['scheduled', 'Scheduled automation'],
  ['webhook', 'Webhook received'],
];

const interactionOptions = [
  ['message_only', 'Message response only'],
  ['buttons', 'Buttons or menus'],
  ['modal', 'Modal form'],
  ['home_tab', 'App Home'],
  ['workflow_step', 'Workflow Builder step'],
];

const deploymentOptions = [
  ['single_workspace', 'Single workspace'],
  ['enterprise_grid', 'Enterprise Grid'],
  ['local_socket_mode', 'Local Socket Mode first'],
  ['production_http', 'Production HTTP endpoint'],
];

function option(value, label) {
  return {
    text: { type: 'plain_text', text: label },
    value,
  };
}

function requestIntakeModal(privateMetadata = {}) {
  return {
    type: 'modal',
    callback_id: 'request_intake_submission',
    private_metadata: JSON.stringify(privateMetadata),
    title: { type: 'plain_text', text: 'New Slack app' },
    submit: { type: 'plain_text', text: 'Submit' },
    close: { type: 'plain_text', text: 'Cancel' },
    blocks: [
      {
        type: 'input',
        block_id: 'title_block',
        label: { type: 'plain_text', text: 'Request title' },
        element: {
          type: 'plain_text_input',
          action_id: 'title_input',
          max_length: 120,
          placeholder: { type: 'plain_text', text: 'Example: Deal desk approval bot' },
        },
      },
      {
        type: 'input',
        block_id: 'purpose_block',
        label: { type: 'plain_text', text: 'Business purpose' },
        element: {
          type: 'plain_text_input',
          action_id: 'purpose_input',
          multiline: true,
          max_length: 3000,
          placeholder: { type: 'plain_text', text: 'Describe the workflow, users, and expected outcome.' },
        },
      },
      {
        type: 'input',
        block_id: 'trigger_block',
        label: { type: 'plain_text', text: 'Primary trigger' },
        element: {
          type: 'static_select',
          action_id: 'trigger_select',
          placeholder: { type: 'plain_text', text: 'Choose a trigger' },
          options: triggerOptions.map(([value, label]) => option(value, label)),
        },
      },
      {
        type: 'input',
        block_id: 'interaction_block',
        label: { type: 'plain_text', text: 'User interaction' },
        element: {
          type: 'static_select',
          action_id: 'interaction_select',
          placeholder: { type: 'plain_text', text: 'Choose an interaction' },
          options: interactionOptions.map(([value, label]) => option(value, label)),
        },
      },
      {
        type: 'input',
        block_id: 'channel_block',
        optional: true,
        label: { type: 'plain_text', text: 'Target channel' },
        element: {
          type: 'channels_select',
          action_id: 'channel_select',
          placeholder: { type: 'plain_text', text: 'Choose a channel if known' },
        },
      },
      {
        type: 'input',
        block_id: 'systems_block',
        optional: true,
        label: { type: 'plain_text', text: 'External systems' },
        element: {
          type: 'plain_text_input',
          action_id: 'systems_input',
          max_length: 500,
          placeholder: { type: 'plain_text', text: 'Example: Salesforce, Jira, HubSpot' },
        },
      },
      {
        type: 'input',
        block_id: 'deployment_block',
        label: { type: 'plain_text', text: 'Deployment target' },
        element: {
          type: 'static_select',
          action_id: 'deployment_select',
          placeholder: { type: 'plain_text', text: 'Choose a target' },
          options: deploymentOptions.map(([value, label]) => option(value, label)),
        },
      },
    ],
  };
}

module.exports = {
  requestIntakeModal,
};
