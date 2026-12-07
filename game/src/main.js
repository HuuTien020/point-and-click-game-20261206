// main.js — bootstrap and game loop. Wires the canvas, the state, the
// input and the renderer together, then paints one frame per animation
// frame. In screenshot mode the clock is frozen and the page signals
// window.__shotReady after the first frame, so a capture script knows
// the render is done.
import { CANVAS_W, CANVAS_H } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState();
const shot = applyShot(state);
const input = attachInput(canvas, () => state, (next) => { state = next; });

let last = performance.now();
let firstFrame = true;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!state.frozen) state.time += dt;
  render(ctx, state, input.mouse());
  if (firstFrame) {
    firstFrame = false;
    if (shot) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Keep the canvas crisp on hidpi screens without changing its game size.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H, 1);
  canvas.style.width = Math.floor(CANVAS_W * scale) + 'px';
  canvas.style.height = Math.floor(CANVAS_H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
