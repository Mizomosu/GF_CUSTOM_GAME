// audio.js — God Field Retro Web Audio API SFX + Custom Audio Override + 7-bar volume
window.GF_AUDIO = (function () {
  let ctx = null;
  let volumeLevel = 5; // 0..7
  let customAudioMap = {}; // { sfxName: dataUrl }

  function ensureCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function setVolumeLevel(lv) {
    volumeLevel = Math.max(0, Math.min(7, Number(lv) || 0));
    localStorage.setItem("gf_v2_vol", String(volumeLevel));
  }

  function getVolumeLevel() {
    const saved = localStorage.getItem("gf_v2_vol");
    if (saved !== null) volumeLevel = Math.max(0, Math.min(7, Number(saved) || 0));
    return volumeLevel;
  }

  function setCustomAudio(name, dataUrl) {
    if (dataUrl) customAudioMap[name] = dataUrl;
    else delete customAudioMap[name];
  }

  function gainScale() {
    return (getVolumeLevel() / 7) * 0.22;
  }

  function tone(freq, dur, type = "square", delay = 0, slideTo = null, volMult = 1) {
    const ac = ensureCtx();
    if (!ac || volumeLevel <= 0) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainScale() * volMult, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function play(name) {
    if (getVolumeLevel() <= 0) return;
    if (customAudioMap[name]) {
      try {
        const a = new Audio(customAudioMap[name]);
        a.volume = Math.min(1, getVolumeLevel() / 7);
        a.play().catch(() => {});
        return;
      } catch (_) {}
    }
    switch (name) {
      case "select":
        tone(520, 0.06, "triangle", 0, 660, 0.7); break;
      case "draw":
        tone(380, 0.08, "triangle", 0, 580, 0.55); break;
      case "hit":
        tone(190, 0.14, "sawtooth", 0, 65, 1.0);
        tone(110, 0.09, "square", 0.03, 48, 0.7); break;
      case "crit":
        tone(280, 0.10, "sawtooth", 0, 90, 1.0);
        tone(660, 0.16, "square", 0.05, 880, 0.75);
        tone(130, 0.22, "sawtooth", 0.09, 45, 0.95); break;
      case "block":
        tone(760, 0.08, "square", 0, 420, 0.8);
        tone(1040, 0.11, "triangle", 0.04, 720, 0.65); break;
      case "parry":
        tone(880, 0.09, "triangle", 0, 1480, 0.9);
        tone(1320, 0.16, "square", 0.06, 1760, 0.7); break;
      case "heal":
        tone(440, 0.11, "sine", 0, 554, 0.85);
        tone(554, 0.12, "sine", 0.08, 659, 0.85);
        tone(659, 0.18, "sine", 0.16, 880, 0.8); break;
      case "cleanse":
        tone(600, 0.10, "sine", 0, 900, 0.7);
        tone(900, 0.14, "triangle", 0.08, 1200, 0.7); break;
      case "coin":
        tone(988, 0.07, "square", 0, 1319, 0.55);
        tone(1319, 0.16, "triangle", 0.06, 1319, 0.6); break;
      case "summon":
        tone(220, 0.16, "triangle", 0, 440, 0.8);
        tone(330, 0.18, "sine", 0.09, 660, 0.75);
        tone(523, 0.25, "triangle", 0.18, 784, 0.7); break;
      case "domain":
        tone(110, 0.35, "sawtooth", 0, 68, 0.95);
        tone(220, 0.40, "triangle", 0.08, 145, 0.85);
        tone(440, 0.45, "sine", 0.16, 220, 0.65); break;
      case "evo":
        [440, 554, 659, 880, 1108].forEach((f, i) => tone(f, 0.13, "triangle", i * 0.08, f * 1.04, 0.75));
        break;
      case "tick":
        tone(820, 0.05, "square", 0, 740, 0.4); break;
      case "warning":
        tone(620, 0.09, "sawtooth", 0, 520, 0.65);
        tone(620, 0.09, "sawtooth", 0.13, 460, 0.65); break;
      case "win":
        [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", i * 0.11, f, 0.8));
        break;
      case "lose":
        [330, 294, 262, 196].forEach((f, i) => tone(f, 0.22, "sawtooth", i * 0.12, f * 0.9, 0.7));
        break;
      case "hell":
        tone(95, 0.32, "sawtooth", 0, 42, 1.0);
        tone(150, 0.26, "square", 0.08, 55, 0.7); break;
      default:
        tone(480, 0.06, "triangle", 0, 520, 0.4);
    }
  }

  return { play, setVolumeLevel, getVolumeLevel, setCustomAudio };
})();
