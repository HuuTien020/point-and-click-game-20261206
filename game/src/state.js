// state.js — the game's whole state, and nothing else. Pure data: no DOM,
// no canvas, no network, so Node can import it and play the game headlessly.
import { LINES } from './config.js';

export function createState() {
  return {
    time: 0, // animation clock, seconds; frozen in screenshot mode
    frozen: false,
    lampLit: false,
    lampOiled: false,
    chartRead: false,
    safeOpen: false,
    noteRead: false,
    selected: null, // 'key' | 'oil' | null
    panel: null, // 'chart' | 'note' | null
    speaker: 'Elias',
    dialogue: LINES.opening,
    stage: 0, // 0 start, 1 chart read, 2 safe opened, 3 lamp lit (ended)
    talkIndex: 0,
    ended: false,
    hover: null, // hotspot id under the cursor
    muted: false,
  };
}

// Say one line. The keeper is the only speaker; the line is always short
// enough to read in a screenshot.
export function say(state, text) {
  state.speaker = 'Elias';
  state.dialogue = text;
}

// Move the story forward. Stages only ever go up, so the keeper remembers
// what the player already did.
export function advanceStage(state, stage) {
  if (stage > state.stage) state.stage = stage;
}

export function selectItem(state, itemId) {
  state.selected = state.selected === itemId ? null : itemId;
}

export function closePanel(state) {
  state.panel = null;
}

export function restart(state) {
  const fresh = createState();
  fresh.muted = state.muted;
  return fresh;
}
