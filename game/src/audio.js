// Mothlight — audio.js: every sound is synthesized with the Web Audio
// API, so the game ships no sound files at all. All three cues are short
// and quiet; a browser that refuses audio simply stays silent.

let context = null;

function audioContext() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/** One soft note: a sine tone that fades before it can annoy. */
function note(frequency, startAt, length, volume) {
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.05);
  } catch {
    // Audio is decoration; a failure here must never break the game.
  }
}

export function playClick() {
  note(660, 0, 0.09, 0.05);
}

export function playPickup() {
  note(523, 0, 0.12, 0.06);
  note(784, 0.07, 0.16, 0.06);
}

export function playFizzle() {
  note(196, 0, 0.25, 0.05);
  note(147, 0.08, 0.3, 0.04);
}

export function playWin() {
  note(523, 0, 0.2, 0.06);
  note(659, 0.12, 0.2, 0.06);
  note(784, 0.24, 0.35, 0.07);
}
