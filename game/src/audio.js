// audio.js — tiny synthesised sound effects via WebAudio. No audio files,
// no network: every sound is an oscillator + noise burst built at runtime.
// Silent until the first user gesture; screenshots run without sound.
let ctx = null;
let muted = false;

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* headless / no audio device: stay silent */ }
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted || ctx.state !== 'running') return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  } catch { /* ignore */ }
}

export function sfx(name) {
  if (!ctx) return;
  switch (name) {
    case 'jab': tone(220, 0.06, 'square', 0.12, 140); break;
    case 'heavy': tone(120, 0.14, 'sawtooth', 0.2, 60); break;
    case 'block': tone(520, 0.05, 'triangle', 0.12, 420); break;
    case 'super': tone(180, 0.4, 'sawtooth', 0.18, 720); break;
    case 'ko': tone(90, 0.5, 'sawtooth', 0.25, 40); tone(440, 0.3, 'square', 0.1, 880); break;
    case 'round': tone(660, 0.12, 'square', 0.12); setTimeout(() => tone(880, 0.2, 'square', 0.12), 130); break;
    case 'select': tone(440, 0.07, 'triangle', 0.12, 660); break;
    default: break;
  }
}
