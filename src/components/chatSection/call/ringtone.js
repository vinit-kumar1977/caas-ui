// Koi audio file nahi chahiye — WebAudio se ringtone / ringback generate hota hai.
// Browser autoplay policy: user ne page pe kabhi click/tap kiya ho tabhi awaaz aati hai.
let ctx = null;
let loopTimer = null;

const getCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

const tone = (c, freqs, start, dur, volume = 0.14) => {
  const t0 = c.currentTime + start;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.setValueAtTime(volume, t0 + Math.max(0.02, dur - 0.05));
  gain.gain.linearRampToValueAtTime(0, t0 + dur);
  gain.connect(c.destination);
  [].concat(freqs).forEach((f) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    o.connect(gain);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  });
};

// steps: [frequency(s), startSec, durationSec]
const PATTERNS = {
  incoming: {
    loopMs: 2600,
    steps: [[880, 0, 0.16], [660, 0.2, 0.16], [880, 0.55, 0.16], [660, 0.75, 0.16]],
    vibrate: [400, 200, 400, 1400],
  },
  outgoing: {
    loopMs: 4000,
    steps: [[[440, 480], 0, 1.6]],
  },
};

const vibrate = (p) => {
  try { navigator.vibrate?.(p); } catch { /* ignore */ }
};

export const stopRingtone = () => {
  clearInterval(loopTimer);
  loopTimer = null;
  vibrate(0);
};

export const startRingtone = (kind) => {
  stopRingtone();
  const p = PATTERNS[kind];
  if (!p) return;
  const play = () => {
    const c = getCtx();
    if (c) p.steps.forEach(([f, s, d]) => tone(c, f, s, d));
    if (p.vibrate) vibrate(p.vibrate);
  };
  play();
  loopTimer = setInterval(play, p.loopMs);
};

export const playEndTone = () => {
  const c = getCtx();
  if (!c) return;
  tone(c, 480, 0, 0.14, 0.1);
  tone(c, 360, 0.18, 0.22, 0.1);
};