const activeTimers = new Set();

export function safeTimeout(fn, ms) {
  const id = window.setTimeout(() => {
    activeTimers.delete(id);
    fn();
  }, ms);
  activeTimers.add(id);
  return id;
}

export function cancelTimer(id) {
  if (!id) return;
  window.clearTimeout(id);
  activeTimers.delete(id);
}

export function clearAllTimers() {
  for (const id of activeTimers) window.clearTimeout(id);
  activeTimers.clear();
}
