// input.js — mouse and keyboard, and nothing else. It translates browser
// events into world actions, plays the sounds those actions caused, and
// keeps the cursor honest: a pointer over anything that answers back.
import { HOTSPOTS } from './config.js';
import { clickHotspot, clickEmpty, hitTest, inventoryHit } from './world.js';
import { selectItem, closePanel, restart } from './state.js';
import { playEvent } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

function hoverAt(state, pos) {
  if (!pos) return null;
  const item = inventoryHit(pos.x, pos.y);
  if (item) return 'inv-' + item;
  return hitTest(pos.x, pos.y);
}

export function attachInput(canvas, getState, setState) {
  let mouse = null;

  function fireEvents(events, state) {
    for (const event of events) {
      if (event.kind === 'sound') playEvent(state, event.name);
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const state = getState();
    mouse = canvasPos(canvas, event);
    state.hover = hoverAt(state, mouse);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    mouse = null;
    getState().hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    let state = getState();
    const pos = canvasPos(canvas, event);
    if (state.panel) {
      closePanel(state);
      return;
    }
    const item = inventoryHit(pos.x, pos.y);
    if (item) {
      selectItem(state, item);
      playEvent(state, 'click');
      return;
    }
    const spot = hitTest(pos.x, pos.y);
    if (spot) {
      const events = clickHotspot(state, spot);
      fireEvents(events, state);
      return;
    }
    clickEmpty(state);
  });

  window.addEventListener('keydown', (event) => {
    let state = getState();
    if (event.key === 'Escape') {
      if (state.panel) closePanel(state);
      else state.selected = null;
      return;
    }
    if (event.key === '1' || event.key === '2') {
      selectItem(state, event.key === '1' ? 'key' : 'oil');
      playEvent(state, 'click');
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.ended) {
      setState(restart(state));
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const ids = HOTSPOTS.map((s) => s.id);
      const idx = ids.indexOf(state.hover);
      const next = ids[(idx + 1) % ids.length];
      state.hover = next;
      canvas.style.cursor = 'pointer';
    }
  });

  return {
    mouse: () => mouse,
  };
}
