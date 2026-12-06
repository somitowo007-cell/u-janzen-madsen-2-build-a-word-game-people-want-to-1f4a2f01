// Tiny WebAudio blips for Letter Thief. No audio files, no network.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function blip(kind) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const freq = { pick: 520, bank: 880, bad: 180, steal: 1180, win: 1320 }[kind] || 440;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.15);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + 0.16);
}
