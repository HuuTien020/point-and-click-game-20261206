// world.js — the puzzle logic, and nothing else. Pure functions over the
// state: no DOM, no canvas, so Node can import it and play the whole chain
// headlessly. Every click returns the events it caused (say, open a panel,
// play a sound, end the game) instead of doing them itself.
import { HOTSPOTS, LINES } from './config.js';
import { say, advanceStage, closePanel } from './state.js';

export function hitTest(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot.id;
    }
  }
  return null;
}

export function hotspotLabel(id) {
  const spot = HOTSPOTS.find((s) => s.id === id);
  return spot ? spot.label : '';
}

// Inventory strip geometry (shared with render.js): two slots, left side.
export function inventoryHit(x, y) {
  if (y < 656 || y > 706) return null;
  if (x >= 24 && x <= 84) return 'key';
  if (x >= 96 && x <= 156) return 'oil';
  return null;
}

// Click a hotspot. `events` collects what the click caused, in order:
// { kind: 'sound', name } | { kind: 'end' } — the caller plays sounds and
// reacts; this file only decides.
export function clickHotspot(state, id) {
  const events = [];
  if (state.panel) closePanel(state);

  if (id === 'keeper') {
    if (state.selected) {
      say(state, LINES.wrongKeeper);
      state.selected = null;
      return events;
    }
    const line = LINES.talk[state.talkIndex % LINES.talk.length];
    state.talkIndex += 1;
    say(state, line);
    events.push({ kind: 'sound', name: 'talk' });
    return events;
  }

  if (id === 'chart') {
    if (state.selected === 'oil') {
      say(state, LINES.oilOnChart);
      state.selected = null;
      return events;
    }
    if (state.selected === 'key') {
      say(state, LINES.keyOnChart);
      state.selected = null;
      return events;
    }
    state.panel = 'chart';
    if (!state.chartRead) {
      state.chartRead = true;
      advanceStage(state, 1);
      say(state, LINES.chartRead);
    }
    events.push({ kind: 'sound', name: 'paper' });
    return events;
  }

  if (id === 'safe') {
    if (state.selected === 'oil') {
      say(state, LINES.oilOnSafe);
      state.selected = null;
      return events;
    }
    if (state.safeOpen) {
      state.panel = 'note';
      return events;
    }
    if (state.selected === 'key') {
      state.safeOpen = true;
      state.selected = null;
      state.panel = 'note';
      state.noteRead = true;
      advanceStage(state, 2);
      say(state, LINES.safeOpened);
      events.push({ kind: 'sound', name: 'unlock' });
      return events;
    }
    say(state, LINES.safeLocked);
    events.push({ kind: 'sound', name: 'locked' });
    return events;
  }

  if (id === 'lamp') {
    if (state.selected === 'key') {
      say(state, LINES.keyOnLamp);
      state.selected = null;
      return events;
    }
    if (state.selected === 'oil') {
      state.selected = null;
      return lightLamp(state, events);
    }
    if (state.lampLit) {
      state.lampLit = false;
      say(state, 'Dark again. No — light it, and keep it lit.');
      events.push({ kind: 'sound', name: 'click' });
      return events;
    }
    if (state.lampOiled) {
      return lightLamp(state, events);
    }
    say(state, LINES.lampDry);
    events.push({ kind: 'sound', name: 'click' });
    return events;
  }

  return events;
}

function lightLamp(state, events) {
  state.lampOiled = true;
  state.lampLit = true;
  state.ended = true;
  advanceStage(state, 3);
  say(state, LINES.lampLit);
  events.push({ kind: 'sound', name: 'light' });
  events.push({ kind: 'end' });
  return events;
}

// Click empty sea/sky: deselect the held item, close nothing else.
export function clickEmpty(state) {
  if (state.panel) {
    closePanel(state);
    return;
  }
  state.selected = null;
}
