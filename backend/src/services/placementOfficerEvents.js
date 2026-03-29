const listeners = new Set();

function subscribePlacementOfficerEvents(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emitPlacementOfficerEvent(type, payload = {}) {
  const event = {
    type,
    payload,
    at: new Date().toISOString()
  };

  for (const listener of listeners) {
    try {
      listener(event);
    } catch (error) {
      console.error('[PlacementOfficerEvents] Listener error:', error.message);
    }
  }
}

module.exports = {
  subscribePlacementOfficerEvents,
  emitPlacementOfficerEvent
};
