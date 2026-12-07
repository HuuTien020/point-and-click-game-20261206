// config.js — every fixed number of the game in one place: canvas size,
// dusk palette, hotspot geometry, dialogue lines and tide-table data.
// Nothing here reads the network or the DOM.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const HORIZON_Y = 430;

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a2b5c',
  skyLow: '#b65c3a',
  horizonGlow: '#e8a35c',
  sunCore: '#ffd9a0',
  sunGlow: '#f0a35e',
  seaDeep: '#0e2233',
  seaMid: '#16324a',
  seaLine: '#2a5a78',
  seaGlitter: '#e8a35c',
  rockDark: '#23202e',
  rockLight: '#4a4458',
  foam: '#cfe3ea',
  towerWhite: '#e8e2d4',
  towerBand: '#a33b32',
  towerShade: '#c9bfa9',
  lampGlassDark: '#23202e',
  lampGlassLit: '#ffd27a',
  beam: '#ffe9a8',
  keeperCoat: '#2c3247',
  keeperSkin: '#d9a986',
  keeperCap: '#1f2433',
  keeperLantern: '#ffca6a',
  wood: '#6b4a2f',
  woodDark: '#4a3018',
  paper: '#f2e6c8',
  ink: '#2a2118',
  gold: '#c9a227',
  panelBg: '#f6ecd2',
  panelBorder: '#8a6d3b',
  barBg: '#17120c',
  barEdge: '#6b5a3a',
};

export const TITLE = "The Lighthouse Keeper's Last Night";

// Hotspots the player can click. x/y/w/h are canvas pixels. The keeper is
// clickable too (talk), so the scene has four interactive things, but the
// three required hotspots are lamp, chart and safe.
export const HOTSPOTS = [
  { id: 'lamp', label: 'The lamp', x: 318, y: 128, w: 96, h: 92 },
  { id: 'chart', label: 'Tide chart', x: 596, y: 452, w: 96, h: 116 },
  { id: 'safe', label: 'Iron safe', x: 712, y: 566, w: 104, h: 78 },
  { id: 'keeper', label: 'Elias, the keeper', x: 500, y: 470, w: 84, h: 150 },
];

export const ITEMS = [
  { id: 'key', name: 'Brass key', key: '1', blurb: 'Heavy, warm from your pocket.' },
  { id: 'oil', name: 'Oil can', key: '2', blurb: 'Sloshes. Enough for one long night.' },
];

// What the keeper says. Lines stay short so they read in a screenshot.
export const LINES = {
  opening: 'One last night, then the relief boat comes at dawn. The lamp must burn till then.',
  chartRead: 'High water at 23:40 — after that, no boat can land. The lamp must burn.',
  safeLocked: 'Locked tight. The brass key should fit it.',
  safeOpened: "My own note... 'If the lamp dies, the boats steer blind.' Then let's not let it die.",
  lampDry: 'The lamp is dry — it needs oil.',
  lampOiled: 'Oil in the tank. Now light it, and keep it lit.',
  lampLit: 'The light holds. One last night, done right.',
  keyOnLamp: 'The lamp needs oil, not a key.',
  oilOnSafe: "Oil won't open iron.",
  oilOnChart: 'The chart is paper, not a lamp.',
  keyOnChart: 'Nothing to unlock here.',
  wrongKeeper: 'Easy. One thing at a time.',
  talk: [
    'Thirty years on this rock. Tonight it ends.',
    'The sea keeps its own ledger. So do I.',
    'When the lamp burns, the boats find home.',
  ],
};

export const TIDE_ROWS = [
  ['High water', '23:40', '2.8 m'],
  ['Low water', '05:55', '0.4 m'],
  ['High water', '12:05', '2.6 m'],
  ['Relief boat', 'dawn', 'if the lamp burns'],
];

export const NOTE_TEXT = [
  'Last night. Oil low.',
  'If the lamp dies, the boats steer blind.',
  'Light it, and keep it lit till dawn.',
  '— E.',
];

export const END_TEXT = 'THE LIGHT HOLDS';
export const END_SUB = 'Dawn will find the lamp still burning. Press R to play again.';
