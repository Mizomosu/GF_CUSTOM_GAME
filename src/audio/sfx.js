let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function playSfx(kind, enabled = true) {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.connect(gain);
  gain.connect(ac.destination);

  const now = ac.currentTime;
  const presets = {
    click: [520, 0.05, 'triangle', 0.05],
    attack: [180, 0.14, 'sawtooth', 0.08],
    heal: [640, 0.18, 'sine', 0.06],
    domain: [140, 0.28, 'square', 0.06],
    error: [120, 0.12, 'sawtooth', 0.05]
  };
  const [freq, dur, type, vol] = presets[kind] || presets.click;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.start(now);
  osc.stop(now + dur);
}
