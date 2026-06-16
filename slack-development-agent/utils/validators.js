const COMMAND_ALIASES = new Map([
  ['', 'help'],
  ['help', 'help'],
  ['new', 'new'],
  ['request', 'new'],
  ['create', 'new'],
  ['status', 'status'],
  ['list', 'list'],
  ['checklist', 'checklist'],
]);

function sanitizeText(value, maxLength = 3000) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function parseCommandText(text) {
  const input = sanitizeText(text, 1000);
  const [rawAction = '', ...rest] = input.split(' ');
  const action = COMMAND_ALIASES.get(rawAction.toLowerCase());

  return {
    action: action || 'unknown',
    args: rest.join(' ').trim(),
    rawAction,
  };
}

function getInputValue(view, blockId, actionId) {
  return view?.state?.values?.[blockId]?.[actionId]?.value || '';
}

function getSelectedValue(view, blockId, actionId) {
  return view?.state?.values?.[blockId]?.[actionId]?.selected_option?.value || '';
}

function getSelectedChannel(view, blockId, actionId) {
  return view?.state?.values?.[blockId]?.[actionId]?.selected_channel || '';
}

function validateRequestSubmission(view, maxTextLength = 3000) {
  const title = sanitizeText(getInputValue(view, 'title_block', 'title_input'), 120);
  const appPurpose = sanitizeText(getInputValue(view, 'purpose_block', 'purpose_input'), maxTextLength);
  const triggerType = getSelectedValue(view, 'trigger_block', 'trigger_select');
  const interactionType = getSelectedValue(view, 'interaction_block', 'interaction_select');
  const targetChannelId = getSelectedChannel(view, 'channel_block', 'channel_select');
  const externalSystems = sanitizeText(getInputValue(view, 'systems_block', 'systems_input'), 500);
  const deploymentTarget = getSelectedValue(view, 'deployment_block', 'deployment_select');

  const errors = {};
  if (title.length < 5) {
    errors.title_block = 'Use at least 5 characters for the request title.';
  }
  if (appPurpose.length < 15) {
    errors.purpose_block = 'Describe the workflow in at least 15 characters.';
  }
  if (!triggerType) {
    errors.trigger_block = 'Choose how the app should be triggered.';
  }
  if (!interactionType) {
    errors.interaction_block = 'Choose the primary user interaction pattern.';
  }
  if (!deploymentTarget) {
    errors.deployment_block = 'Choose the deployment target.';
  }

  return {
    errors,
    values: {
      title,
      appPurpose,
      triggerType,
      interactionType,
      targetChannelId,
      externalSystems,
      deploymentTarget,
    },
  };
}

module.exports = {
  parseCommandText,
  sanitizeText,
  validateRequestSubmission,
};
