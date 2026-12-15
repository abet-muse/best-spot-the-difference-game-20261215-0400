// sound.js — tiny WebAudio chimes, synthesized in code: no audio files,
// no network. A warm two-note bell for a find, a soft thud for a miss,
// and a little rising arpeggio when a level is cleared.

let ctx = null;

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, start, dur, gainPeak, type = "sine") {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ac.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

export function playFind() {
  tone(880, 0, 0.28, 0.16);
  tone(1318.5, 0.07, 0.36, 0.14);
}

export function playMiss() {
  tone(196, 0, 0.18, 0.1, "triangle");
}

export function playHint() {
  tone(659.3, 0, 0.2, 0.1);
  tone(659.3, 0.16, 0.2, 0.1);
}

export function playClear() {
  [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.34, 0.13));
}
