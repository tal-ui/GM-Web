const assert = require('node:assert/strict');
const test = require('node:test');
const { parseCommandText, sanitizeText, validateRequestSubmission } = require('../utils/validators');

function modalView(overrides = {}) {
  return {
    state: {
      values: {
        title_block: {
          title_input: { value: overrides.title || 'Deal desk approval bot' },
        },
        purpose_block: {
          purpose_input: {
            value:
              overrides.purpose ||
              'Route deal desk approvals to sales leadership with buttons and a clear audit trail.',
          },
        },
        trigger_block: {
          trigger_select: { selected_option: { value: overrides.triggerType ?? 'slash_command' } },
        },
        interaction_block: {
          interaction_select: { selected_option: { value: overrides.interactionType ?? 'modal' } },
        },
        channel_block: {
          channel_select: { selected_channel: overrides.targetChannelId ?? 'C123' },
        },
        systems_block: {
          systems_input: { value: overrides.externalSystems ?? 'Salesforce, Slack' },
        },
        deployment_block: {
          deployment_select: { selected_option: { value: overrides.deploymentTarget ?? 'single_workspace' } },
        },
      },
    },
  };
}

test('parseCommandText normalizes supported commands', () => {
  assert.deepEqual(parseCommandText('request enterprise bot').action, 'new');
  assert.deepEqual(parseCommandText('status REQ-ABC123').args, 'REQ-ABC123');
  assert.deepEqual(parseCommandText('').action, 'help');
  assert.deepEqual(parseCommandText('unknown').action, 'unknown');
});

test('sanitizeText strips angle brackets and collapses whitespace', () => {
  assert.equal(sanitizeText('  <script> hi   there </script>  '), 'script hi there /script');
});

test('validateRequestSubmission accepts complete modal input', () => {
  const result = validateRequestSubmission(modalView());

  assert.deepEqual(result.errors, {});
  assert.equal(result.values.title, 'Deal desk approval bot');
  assert.equal(result.values.triggerType, 'slash_command');
  assert.equal(result.values.targetChannelId, 'C123');
});

test('validateRequestSubmission returns field errors for incomplete input', () => {
  const result = validateRequestSubmission(
    modalView({
      title: 'Bot',
      purpose: 'too short',
      triggerType: '',
      interactionType: '',
      deploymentTarget: '',
    }),
  );

  assert.equal(result.errors.title_block, 'Use at least 5 characters for the request title.');
  assert.equal(result.errors.purpose_block, 'Describe the workflow in at least 15 characters.');
  assert.equal(result.errors.trigger_block, 'Choose how the app should be triggered.');
  assert.equal(result.errors.interaction_block, 'Choose the primary user interaction pattern.');
  assert.equal(result.errors.deployment_block, 'Choose the deployment target.');
});
