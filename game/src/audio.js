// audio.js — tiny synthesized sounds, no audio files. A lazy AudioContext
// starts on the first user gesture, so nothing plays before the player
// clicks. Everything is guarded: silence is always acceptable.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

export function playEvent(state, name) {
  if (state.muted) return;
  if (name === 'click') tone(660, 0.06, 'sine', 0.08);
  else if (name === 'talk') { tone(392, 0.09, 'sine', 0.06); tone(523, 0.09, 'sine', 0.05, 0.09); }
  else if (name === 'paper') { tone(1200, 0.05, 'triangle', 0.04); tone(900, 0.07, 'triangle', 0.04, 0.06); }
  else if (name === 'locked') { tone(180, 0.12, 'square', 0.05); tone(140, 0.14, 'square', 0.05, 0.1); }
  else if (name === 'unlock') { tone(523, 0.08, 'sine', 0.07); tone(784, 0.12, 'sine', 0.07, 0.08); }
  else if (name === 'light') {
    tone(262, 0.25, 'sine', 0.07);
    tone(392, 0.25, 'sine', 0.07, 0.12);
    tone(523, 0.4, 'sine', 0.08, 0.24);
    tone(784, 0.5, 'sine', 0.06, 0.36);
  }
}
