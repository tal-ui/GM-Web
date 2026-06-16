const assert = require('node:assert/strict');
const test = require('node:test');
const { RequestStore } = require('../services/request-store');

const requestInput = {
  title: 'New onboarding bot',
  appPurpose: 'Collect manager approvals and send onboarding reminders.',
  triggerType: 'event',
  interactionType: 'buttons',
  targetChannelId: 'C123',
  externalSystems: 'Workday',
  deploymentTarget: 'single_workspace',
  requesterId: 'U123',
};

test('RequestStore creates and retrieves requests', () => {
  const store = new RequestStore();
  const request = store.createRequest(requestInput);

  assert.match(request.id, /^REQ-[A-F0-9]{8}$/);
  assert.equal(request.status, 'new');
  assert.equal(store.getRequest(request.id), request);
});

test('RequestStore lists newest requests for a user', () => {
  const store = new RequestStore();
  const first = store.createRequest(requestInput);
  const second = store.createRequest({ ...requestInput, title: 'Second bot' });
  store.createRequest({ ...requestInput, requesterId: 'U999', title: 'Other user bot' });

  const requests = store.listRequests({ userId: 'U123', limit: 5 });

  assert.equal(requests.length, 2);
  assert.equal(requests[0].id, second.id);
  assert.equal(requests[1].id, first.id);
});

test('RequestStore updates status immutably', () => {
  const store = new RequestStore();
  const request = store.createRequest(requestInput);
  const updated = store.updateStatus(request.id, 'triaged', 'U999');

  assert.equal(updated.status, 'triaged');
  assert.equal(updated.lastUpdatedBy, 'U999');
  assert.equal(store.getRequest(request.id).status, 'triaged');
});

test('RequestStore remembers events once within the TTL', () => {
  const store = new RequestStore({ eventTtlMs: 1000 });

  assert.equal(store.rememberEvent('Ev123'), true);
  assert.equal(store.rememberEvent('Ev123'), false);
});
