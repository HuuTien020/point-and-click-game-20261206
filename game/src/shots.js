// shots.js — screenshot mode for the game's own captures. A URL query
// ?shot=start|chart|safe|end&seed=1 puts the game in one exact state and
// freezes the clock, so a screenshot is a real render of the game's code
// in a fixed, repeatable state. It changes nothing about normal play.
import { LINES } from './config.js';
import { say, advanceStage } from './state.js';

// Freeze the clock at a moment that shows each state at its best: beam
// mid-sweep for the ending, calm sea for the start.
const SHOT_TIME = { start: 6.0, chart: 6.0, safe: 6.0, end: 9.4 };

export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !(shot in SHOT_TIME)) return null;
  state.frozen = true;
  state.time = SHOT_TIME[shot];
  if (shot === 'start') {
    // Fresh state, opening line already showing.
  } else if (shot === 'chart') {
    state.chartRead = true;
    state.panel = 'chart';
    advanceStage(state, 1);
    say(state, LINES.chartRead);
  } else if (shot === 'safe') {
    state.safeOpen = true;
    state.noteRead = true;
    state.panel = 'note';
    advanceStage(state, 2);
    say(state, LINES.safeOpened);
  } else if (shot === 'end') {
    state.lampOiled = true;
    state.lampLit = true;
    state.ended = true;
    advanceStage(state, 3);
    say(state, LINES.lampLit);
  }
  return shot;
}
