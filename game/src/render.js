// render.js — every pixel of the game, drawn in code. No images, no fonts
// loaded over the network: only canvas paths, gradients and system fonts.
// All drawing reads the state and the clock; nothing here mutates state.
import { CANVAS_W, CANVAS_H, HORIZON_Y, PALETTE, TITLE, HOTSPOTS, ITEMS, TIDE_ROWS, NOTE_TEXT, END_TEXT, END_SUB } from './config.js';

// Deterministic pseudo-random: same scene every run, so screenshots are stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261207);
const STARS = Array.from({ length: 70 }, () => ({ x: rng() * CANVAS_W, y: rng() * 200, r: 0.6 + rng() * 1.3, p: rng() * 6.28 }));
const GRAIN = Array.from({ length: 420 }, () => ({ x: rng() * CANVAS_W, y: rng() * CANVAS_H, a: 0.02 + rng() * 0.05 }));
const GULLS = [{ x: 700, y: 120, s: 1 }, { x: 820, y: 90, s: 0.8 }, { x: 960, y: 150, s: 1.1 }];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, HORIZON_Y + 2);
  // Stars fade in as the lamp burns / night deepens.
  const starAlpha = state.lampLit ? 0.95 : 0.45;
  for (const s of STARS) {
    const tw = 0.6 + 0.4 * Math.sin(state.time * 1.3 + s.p);
    ctx.fillStyle = `rgba(255,244,214,${(starAlpha * tw).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.2832);
    ctx.fill();
  }
  // Low sun, half-set on the right horizon.
  const sunX = 1150, sunY = 398;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,217,160,0.85)');
  glow.addColorStop(0.4, 'rgba(240,163,94,0.35)');
  glow.addColorStop(1, 'rgba(240,163,94,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PALETTE.seaMid;
  ctx.fillRect(sunX - 36, HORIZON_Y - 2, 72, 34);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(232,214,196,0.20)';
  for (const [cx, cy, cw] of [[180, 96, 220], [520, 70, 180], [900, 140, 240]]) {
    const drift = ((state.time * 4 + cx) % (CANVAS_W + 300)) - 150;
    ctx.beginPath();
    ctx.ellipse(drift, cy, cw / 2, 16, 0, 0, 6.2832);
    ctx.ellipse(drift + 40, cy + 8, cw / 3, 12, 0, 0, 6.2832);
    ctx.fill();
  }
  // Gulls.
  ctx.strokeStyle = 'rgba(30,28,44,0.85)';
  ctx.lineWidth = 2;
  for (const gull of GULLS) {
    const gx = ((gull.x + state.time * 6) % (CANVAS_W + 120)) - 60;
    const flap = Math.sin(state.time * 3 + gull.x) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 12 * gull.s, gull.y + flap);
    ctx.quadraticCurveTo(gx - 4 * gull.s, gull.y - 6 * gull.s, gx, gull.y);
    ctx.quadraticCurveTo(gx + 4 * gull.s, gull.y - 6 * gull.s, gx + 12 * gull.s, gull.y + flap);
    ctx.stroke();
  }
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_H);
  g.addColorStop(0, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, CANVAS_W, CANVAS_H - HORIZON_Y);
  // Sun glitter: a shimmering column under the sun.
  for (let i = 0; i < 26; i++) {
    const y = HORIZON_Y + 12 + i * 9;
    const w = 26 + i * 3.2;
    const shimmer = 0.25 + 0.45 * Math.abs(Math.sin(state.time * 1.8 + i * 0.9));
    ctx.fillStyle = `rgba(232,163,92,${shimmer.toFixed(3)})`;
    ctx.fillRect(1150 - w / 2 + Math.sin(state.time + i) * 3, y, w, 3);
  }
  // Wave strokes.
  ctx.strokeStyle = PALETTE.seaLine;
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = HORIZON_Y + 34 + row * 36;
    for (let x = 40; x < CANVAS_W; x += 150) {
      const off = Math.sin(state.time * 0.9 + row * 1.7 + x * 0.01) * 5;
      ctx.beginPath();
      ctx.moveTo(x + off, y);
      ctx.quadraticCurveTo(x + 28 + off, y - 6, x + 56 + off, y);
      ctx.stroke();
    }
  }
  // Distant headland on the right.
  ctx.fillStyle = '#141a2c';
  ctx.beginPath();
  ctx.moveTo(1020, HORIZON_Y);
  ctx.quadraticCurveTo(1100, HORIZON_Y - 46, 1180, HORIZON_Y - 18);
  ctx.quadraticCurveTo(1240, HORIZON_Y - 30, 1280, HORIZON_Y - 8);
  ctx.lineTo(1280, HORIZON_Y);
  ctx.closePath();
  ctx.fill();
}

function drawRocks(ctx) {
  // Promontory under the lighthouse.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(120, 720);
  ctx.lineTo(150, 596);
  ctx.quadraticCurveTo(220, 540, 300, 556);
  ctx.quadraticCurveTo(380, 528, 470, 560);
  ctx.quadraticCurveTo(540, 540, 580, 600);
  ctx.lineTo(600, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockLight;
  ctx.beginPath();
  ctx.moveTo(190, 600);
  ctx.quadraticCurveTo(260, 556, 330, 572);
  ctx.quadraticCurveTo(300, 600, 240, 612);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(430, 580);
  ctx.quadraticCurveTo(490, 556, 540, 584);
  ctx.quadraticCurveTo(500, 604, 450, 600);
  ctx.closePath();
  ctx.fill();
  // Foam where rock meets sea.
  ctx.strokeStyle = PALETTE.foam;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 600);
  ctx.quadraticCurveTo(240, 632, 330, 612);
  ctx.quadraticCurveTo(430, 640, 520, 612);
  ctx.stroke();
  // Small rocks right side, near the safe.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(830, 720);
  ctx.quadraticCurveTo(850, 640, 900, 648);
  ctx.quadraticCurveTo(940, 660, 950, 720);
  ctx.closePath();
  ctx.fill();
  // Grass tufts.
  ctx.strokeStyle = '#5a6b46';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[210, 596], [300, 560], [470, 566], [880, 652], [660, 640]]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(gx + i * 5, gy);
      ctx.quadraticCurveTo(gx + i * 7, gy - 12, gx + i * 10, gy - 16);
      ctx.stroke();
    }
  }
  // Worn path stones from the keeper toward the viewer.
  ctx.fillStyle = '#8a7f6a';
  for (const [sx, sy, sr] of [[540, 640, 16], [590, 668, 20], [520, 690, 22], [650, 700, 18]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, sr * 0.45, 0, 0, 6.2832);
    ctx.fill();
  }
}

function drawLighthouse(ctx, state) {
  const x0 = 318, x1 = 414, baseY = 600, topY = 210;
  // Tower, slightly tapered.
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, PALETTE.towerShade);
  g.addColorStop(0.35, PALETTE.towerWhite);
  g.addColorStop(1, PALETTE.towerShade);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 + 14, baseY);
  ctx.lineTo(x0 + 26, topY);
  ctx.lineTo(x1 - 26, topY);
  ctx.lineTo(x1 - 14, baseY);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.towerBand;
  ctx.fillRect(x0 + 21, 300, x1 - x0 - 42, 44);
  ctx.fillRect(x0 + 17, 440, x1 - x0 - 34, 44);
  // Arched door at the base.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(352, 600);
  ctx.lineTo(352, 540);
  ctx.quadraticCurveTo(366, 516, 380, 540);
  ctx.lineTo(380, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(380, 566, 3, 0, 6.2832);
  ctx.fill();
  // Gallery railing.
  ctx.strokeStyle = '#1c1a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + 18, 208);
  ctx.lineTo(x1 - 18, 208);
  ctx.stroke();
  for (let x = x0 + 26; x <= x1 - 26; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 208);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x0 + 22, 192);
  ctx.lineTo(x1 - 22, 192);
  ctx.stroke();
  // Lamp room.
  ctx.fillStyle = '#1c1a26';
  ctx.fillRect(x0 + 28, 128, x1 - x0 - 56, 64);
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(366, 160, 6, 366, 160, 90);
    glow.addColorStop(0, 'rgba(255,210,122,0.95)');
    glow.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(276, 70, 180, 180);
    ctx.fillStyle = PALETTE.lampGlassLit;
  } else {
    ctx.fillStyle = PALETTE.lampGlassDark;
  }
  ctx.fillRect(x0 + 34, 136, x1 - x0 - 68, 48);
  ctx.strokeStyle = '#1c1a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(366, 136);
  ctx.lineTo(366, 184);
  ctx.stroke();
  // Dome cap.
  ctx.fillStyle = '#1c1a26';
  ctx.beginPath();
  ctx.moveTo(x0 + 24, 128);
  ctx.quadraticCurveTo(366, 96, x1 - 24, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(366, 100, 4, 0, 6.2832);
  ctx.fill();
}

function drawBeam(ctx, state) {
  if (!state.lampLit) return;
  const angle = state.time * 0.45;
  const cx = 366, cy = 160;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [angle, angle + Math.PI]) {
    const len = 900;
    const spread = 0.16;
    const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(dir) * len, cy + Math.sin(dir) * len);
    g.addColorStop(0, 'rgba(255,233,168,0.55)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, len, dir - spread, dir + spread);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Light spilling on the sea under the beam.
  ctx.fillStyle = 'rgba(255,233,168,0.10)';
  ctx.fillRect(0, HORIZON_Y, CANVAS_W, CANVAS_H - HORIZON_Y);
}

function drawKeeper(ctx, state) {
  const x = 542, groundY = 620;
  const sway = Math.sin(state.time * 0.8) * 1.5;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, groundY + 4, 44, 8, 0, 0, 6.2832);
  ctx.fill();
  // Coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 26 + sway, groundY);
  ctx.quadraticCurveTo(x - 30, 540, x - 16, 516);
  ctx.lineTo(x + 16, 516);
  ctx.quadraticCurveTo(x + 30, 540, x + 26 + sway, groundY);
  ctx.closePath();
  ctx.fill();
  // Coat collar + buttons.
  ctx.fillStyle = '#1f2433';
  ctx.beginPath();
  ctx.moveTo(x - 14, 518);
  ctx.lineTo(x, 534);
  ctx.lineTo(x + 14, 518);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  for (const by of [548, 566, 584]) {
    ctx.beginPath();
    ctx.arc(x + sway * 0.4, by, 2, 0, 6.2832);
    ctx.fill();
  }
  // Head + cap.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(x + sway * 0.5, 498, 15, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperCap;
  ctx.beginPath();
  ctx.arc(x + sway * 0.5, 494, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + sway * 0.5 - 16, 490, 32, 5);
  // Beard.
  ctx.fillStyle = '#cfc4ae';
  ctx.beginPath();
  ctx.moveTo(x + sway * 0.5 - 10, 504);
  ctx.quadraticCurveTo(x + sway * 0.5, 520, x + sway * 0.5 + 10, 504);
  ctx.quadraticCurveTo(x + sway * 0.5, 512, x + sway * 0.5 - 10, 504);
  ctx.fill();
  // Arm holding a small lantern.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 14, 536);
  ctx.quadraticCurveTo(x + 34, 552, x + 40, 572);
  ctx.stroke();
  const flicker = 0.7 + 0.3 * Math.sin(state.time * 5.1);
  const lg = ctx.createRadialGradient(x + 42, 584, 2, x + 42, 584, 26);
  lg.addColorStop(0, `rgba(255,202,106,${(0.85 * flicker).toFixed(3)})`);
  lg.addColorStop(1, 'rgba(255,202,106,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x + 16, 558, 52, 52);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x + 36, 574, 12, 16);
  ctx.fillStyle = PALETTE.keeperLantern;
  ctx.fillRect(x + 38, 577, 8, 10);
}

function drawChartBoard(ctx) {
  // Post + board nailed beside the path.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(636, 540, 10, 44);
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, 596, 452, 96, 96, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 604, 460, 80, 80, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(612, 478);
  ctx.lineTo(676, 478);
  ctx.moveTo(612, 492);
  ctx.lineTo(676, 492);
  ctx.moveTo(612, 506);
  ctx.lineTo(660, 506);
  ctx.stroke();
  ctx.fillStyle = '#8a2f28';
  ctx.beginPath();
  ctx.arc(644, 468, 4, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDES', 644, 530);
  ctx.textAlign = 'left';
}

function drawSafe(ctx, state) {
  const x = 712, y = 566;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 52, y + 78, 56, 8, 0, 0, 6.2832);
  ctx.fill();
  if (state.safeOpen) {
    // Golden glow from inside + note peeking out.
    const glow = ctx.createRadialGradient(x + 52, y + 30, 4, x + 52, y + 30, 70);
    glow.addColorStop(0, 'rgba(255,210,122,0.8)');
    glow.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 18, y - 40, 140, 140);
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(x + 52, y + 34);
    ctx.rotate(-0.25);
    ctx.fillRect(-16, -20, 32, 40);
    ctx.restore();
  }
  // Iron box.
  ctx.fillStyle = '#2e3138';
  rr(ctx, x, y, 104, 78, 8);
  ctx.fill();
  ctx.strokeStyle = '#17181d';
  ctx.lineWidth = 3;
  rr(ctx, x, y, 104, 78, 8);
  ctx.stroke();
  // Rivets.
  ctx.fillStyle = '#565b66';
  for (const [rx, ry] of [[x + 10, y + 10], [x + 94, y + 10], [x + 10, y + 68], [x + 94, y + 68]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, 6.2832);
    ctx.fill();
  }
  // Lid: closed, or ajar when open.
  ctx.fillStyle = '#3a3e47';
  if (state.safeOpen) {
    ctx.save();
    ctx.translate(x + 8, y + 6);
    ctx.rotate(-0.5);
    ctx.fillRect(0, -14, 96, 14);
    ctx.restore();
  } else {
    ctx.fillRect(x + 4, y - 8, 96, 14);
  }
  // Dial + handle.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + 52, y + 40, 12, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#17181d';
  ctx.beginPath();
  ctx.arc(x + 52, y + 40, 7, 0, 6.2832);
  ctx.fill();
}

function drawBoat(ctx, state) {
  if (!state.ended) return;
  const bx = 1050, by = HORIZON_Y - 4;
  ctx.fillStyle = '#141a2c';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by);
  ctx.lineTo(bx + 34, by);
  ctx.lineTo(bx + 22, by + 12);
  ctx.lineTo(bx - 22, by + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(bx - 3, by - 26, 4, 26);
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.moveTo(bx + 1, by - 26);
  ctx.lineTo(bx + 26, by - 4);
  ctx.lineTo(bx + 1, by - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperLantern;
  ctx.beginPath();
  ctx.arc(bx, by - 8, 3.5, 0, 6.2832);
  ctx.fill();
}

function drawHotspots(ctx, state) {
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const isHover = state.hover === spot.id;
    const pulse = 30 + Math.sin(state.time * 2 + cx) * 4;
    ctx.strokeStyle = isHover ? 'rgba(255,214,120,0.95)' : 'rgba(201,162,39,0.65)';
    ctx.lineWidth = isHover ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = isHover ? 'rgba(255,214,120,0.95)' : 'rgba(201,162,39,0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, 6.2832);
    ctx.fill();
  }
}

function drawDialogue(ctx, state) {
  const bx = 620, by = 348, bw = 420, bh = 96;
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  rr(ctx, bx + 4, by + 5, bw, bh, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.panelBg;
  rr(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  rr(ctx, bx, by, bw, bh, 12);
  ctx.stroke();
  // Tail to the keeper, standing left of the bubble.
  ctx.fillStyle = PALETTE.panelBg;
  ctx.beginPath();
  ctx.moveTo(bx + 16, by + bh - 2);
  ctx.lineTo(bx - 8, by + bh + 26);
  ctx.lineTo(bx + 52, by + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.speaker.toUpperCase(), bx + 16, by + 22);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, "Times New Roman", serif';
  const lines = wrapText(ctx, state.dialogue, bw - 32);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, bx + 16, by + 48 + i * 22);
  });
}

function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, 6.2832);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(7, 5);
  ctx.lineTo(22, 20);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, 14);
  ctx.lineTo(21, 9);
  ctx.moveTo(20, 18);
  ctx.lineTo(25, 13);
  ctx.stroke();
  ctx.restore();
}

function drawOilIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33b32';
  rr(ctx, -12, -8, 26, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#7c2a24';
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(24, -14);
  ctx.lineTo(24, -8);
  ctx.lineTo(14, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a986';
  ctx.fillRect(-8, -14, 8, 6);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 9px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 1, 8);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawInventory(ctx, state) {
  const barY = 648;
  ctx.fillStyle = PALETTE.barBg;
  ctx.fillRect(0, barY, CANVAS_W, CANVAS_H - barY);
  ctx.fillStyle = PALETTE.barEdge;
  ctx.fillRect(0, barY, CANVAS_W, 3);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('PACK', 24, barY + 18);
  const slots = [
    { id: 'key', x: 24 },
    { id: 'oil', x: 96 },
  ];
  for (const slot of slots) {
    const selected = state.selected === slot.id;
    const hovered = state.hover === 'inv-' + slot.id;
    ctx.fillStyle = selected ? '#3a2f16' : '#241c10';
    rr(ctx, slot.x, barY + 8, 60, 50, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : hovered ? '#8a6d3b' : '#4a3d22';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, slot.x, barY + 8, 60, 50, 8);
    ctx.stroke();
    if (slot.id === 'key') drawKeyIcon(ctx, slot.x + 30, barY + 34, 1.1);
    else drawOilIcon(ctx, slot.x + 30, barY + 34, 1.1);
  }
  // Selected / hovered item name + blurb.
  const activeId = state.selected;
  const active = ITEMS.find((i) => i.id === activeId);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 14px Verdana, sans-serif';
  if (active) {
    ctx.fillText(active.name + ' — selected. Click something to use it.', 180, barY + 30);
    ctx.fillStyle = '#c9b8a0';
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillText(active.blurb, 180, barY + 50);
  } else {
    ctx.fillText('Brass key  ·  Oil can', 180, barY + 30);
    ctx.fillStyle = '#c9b8a0';
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillText('Click an item to pick it up, then click where to use it.', 180, barY + 50);
  }
  ctx.fillStyle = '#8a7f6a';
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click things · 1/2 pick an item · Esc closes', CANVAS_W - 24, barY + 30);
  ctx.fillText('R restarts after the ending', CANVAS_W - 24, barY + 50);
  ctx.textAlign = 'left';
}

function drawPanel(ctx, state) {
  if (!state.panel) return;
  ctx.fillStyle = 'rgba(10,10,25,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const px = 390, py = 150, pw = 500, ph = 380;
  ctx.fillStyle = PALETTE.panelBg;
  rr(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 3;
  rr(ctx, px, py, pw, ph, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  if (state.panel === 'chart') {
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('TIDE CHART', 640, py + 44);
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Pinned to the post by the door —', 640, py + 72);
    ctx.fillText('checked twice a day, every day, for thirty years.', 640, py + 94);
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 40, py + 116);
    ctx.lineTo(px + pw - 40, py + 116);
    ctx.stroke();
    ctx.font = '16px Georgia, serif';
    TIDE_ROWS.forEach((row, i) => {
      const y = py + 150 + i * 40;
      ctx.textAlign = 'left';
      ctx.fillText(row[0], px + 48, y);
      ctx.textAlign = 'center';
      ctx.fillText(row[1], 640, y);
      ctx.textAlign = 'right';
      ctx.fillText(row[2], px + pw - 48, y);
    });
    ctx.textAlign = 'center';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('The lamp must burn till the boat can land.', 640, py + 330);
  } else {
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText("THE KEEPER'S NOTE", 640, py + 44);
    ctx.font = 'italic 17px Georgia, serif';
    NOTE_TEXT.forEach((line, i) => {
      ctx.fillText(line, 640, py + 100 + i * 34);
    });
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Folded small, kept in the safe since spring.', 640, py + 290);
    ctx.fillText('The handwriting is his own.', 640, py + 316);
  }
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillStyle = '#6b5a3a';
  ctx.fillText('Click anywhere or press Esc to close', 640, py + ph - 22);
  ctx.textAlign = 'left';
}

function drawEndBanner(ctx, state) {
  if (!state.ended) return;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  rr(ctx, 390, 44, 500, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.beam;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(END_TEXT, 640, 88);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(END_SUB, 640, 116);
  ctx.textAlign = 'left';
}

function drawTitle(ctx) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,16,10,0.45)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(TITLE, 641, 37);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillText(TITLE, 640, 36);
  ctx.textAlign = 'left';
}

function drawTooltip(ctx, state, mouse) {
  if (!mouse || !state.hover || state.hover.startsWith('inv-')) return;
  const spot = HOTSPOTS.find((s) => s.id === state.hover);
  if (!spot) return;
  ctx.font = 'bold 13px Verdana, sans-serif';
  const w = ctx.measureText(spot.label).width + 20;
  const x = Math.min(mouse.x + 16, CANVAS_W - w - 8);
  const y = Math.max(mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(20,16,10,0.85)';
  rr(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(spot.label, x + 10, y + 18);
}

function drawVignette(ctx) {
  for (const dot of GRAIN) {
    ctx.fillStyle = `rgba(255,244,214,${dot.a.toFixed(3)})`;
    ctx.fillRect(dot.x, dot.y, 1.4, 1.4);
  }
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
  v.addColorStop(0, 'rgba(10,8,20,0)');
  v.addColorStop(1, 'rgba(10,8,20,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

// The one entry point. mouse is { x, y } in canvas pixels, or null.
export function render(ctx, state, mouse) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawRocks(ctx);
  drawLighthouse(ctx, state);
  drawBeam(ctx, state);
  drawKeeper(ctx, state);
  drawChartBoard(ctx);
  drawSafe(ctx, state);
  drawBoat(ctx, state);
  drawHotspots(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawPanel(ctx, state);
  drawEndBanner(ctx, state);
  drawTitle(ctx);
  drawTooltip(ctx, state, mouse);
  drawVignette(ctx);
}
