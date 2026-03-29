const listeners = new Set();

function subscribeAdminEvents(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emitAdminEvent(type, payload = {}) {
  const event = {
    type,
    payload,
    at: new Date().toISOString()
  };

  for (const listener of listeners) {
    try {
      listener(event);
    } catch (error) {
      console.error('[AdminEvents] Failed to notify listener:', error.message);
    }
  }
}

module.exports = {
  subscribeAdminEvents,
  emitAdminEvent
};
