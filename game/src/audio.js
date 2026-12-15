// Little Worlds — Spot the Difference: all sounds are synthesized live
// with WebAudio. No audio files, no network, nothing to load.
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, startAt, dur, type = 'sine', vol = 0.16) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + dur + 0.05);
}

// A bright two-note chime when a difference is found; the pitch climbs
// with the player's streak so a hot run sounds like one.
export function playFind(streak) {
  const base = 660 + Math.min(streak, 6) * 40;
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.22, 'sine', 0.16);
}

// A soft low buzz for a wrong click.
export function playWrong() {
  tone(140, 0, 0.18, 'sawtooth', 0.07);
  tone(110, 0.05, 0.18, 'sawtooth', 0.06);
}

// A gentle ping when a hint is spent.
export function playHint() {
  tone(880, 0, 0.12, 'triangle', 0.12);
  tone(1174, 0.08, 0.18, 'triangle', 0.1);
}

// A rising arpeggio when a scene is cleared.
export function playLevelClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.15));
}

// A short fanfare for finishing all three scenes.
export function playVictory() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.26, 'triangle', 0.15));
}

// A tick when the clock drops under ten seconds.
export function playTick() {
  tone(1200, 0, 0.05, 'square', 0.05);
}
