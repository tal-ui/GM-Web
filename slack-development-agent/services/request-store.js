const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function shortId() {
  return randomUUID().replace(/-/g, '').slice(0, 8);
}

class RequestStore {
  constructor({ eventTtlMs = 10 * 60 * 1000, filePath = '' } = {}) {
    this.requests = new Map();
    this.processedEvents = new Map();
    this.eventTtlMs = eventTtlMs;
    this.filePath = filePath;
    this.nextSequence = 1;
    this.loadFromDisk();
  }

  createRequest(input) {
    const now = new Date().toISOString();
    const request = {
      id: `REQ-${shortId().toUpperCase()}`,
      status: 'new',
      createdAt: now,
      updatedAt: now,
      sequence: this.nextSequence,
      ...input,
    };

    this.nextSequence += 1;
    this.requests.set(request.id, request);
    this.saveToDisk();
    return request;
  }

  getRequest(id) {
    return this.requests.get(String(id || '').trim().toUpperCase()) || null;
  }

  listRequests({ userId, limit = 5 } = {}) {
    return Array.from(this.requests.values())
      .filter((request) => !userId || request.requesterId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.sequence - a.sequence)
      .slice(0, limit);
  }

  updateStatus(id, status, actorId) {
    const request = this.getRequest(id);
    if (!request) return null;

    const updated = {
      ...request,
      status,
      updatedAt: new Date().toISOString(),
      lastUpdatedBy: actorId,
    };

    this.requests.set(updated.id, updated);
    this.saveToDisk();
    return updated;
  }

  rememberEvent(eventId) {
    if (!eventId) return false;
    this.pruneEvents();

    if (this.processedEvents.has(eventId)) {
      return false;
    }

    this.processedEvents.set(eventId, Date.now());
    return true;
  }

  pruneEvents() {
    const cutoff = Date.now() - this.eventTtlMs;
    for (const [eventId, timestamp] of this.processedEvents.entries()) {
      if (timestamp < cutoff) {
        this.processedEvents.delete(eventId);
      }
    }
  }

  loadFromDisk() {
    if (!this.filePath || !fs.existsSync(this.filePath)) return;

    const raw = fs.readFileSync(this.filePath, 'utf8');
    if (!raw.trim()) return;

    const parsed = JSON.parse(raw);
    for (const request of parsed.requests || []) {
      const sequence = request.sequence || this.nextSequence;
      this.nextSequence = Math.max(this.nextSequence, sequence + 1);
      this.requests.set(request.id, { ...request, sequence });
    }
  }

  saveToDisk() {
    if (!this.filePath) return;

    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const payload = {
      requests: Array.from(this.requests.values()),
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(this.filePath, `${JSON.stringify(payload, null, 2)}\n`);
  }
}

module.exports = {
  RequestStore,
};
