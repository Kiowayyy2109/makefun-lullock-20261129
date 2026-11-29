// Lullock tuning: every number and colour in one place. The scene is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. Everything here is slow on purpose: the dial turns
// at a gentle pace, the dimming and the quieting build a little at a time, and
// the breathing cue runs on slow breaths.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The dial the player turns. */
export const DIAL = {
  centreX: 640,
  centreY: 372,
  outerRadius: 252,
  innerRadius: 148,
  /** The fastest the dial is ever allowed to turn, radians per second: a slow turn. */
  maxSpeed: 0.55,
  /** How quickly the dial eases toward where the player is dragging it. */
  ease: 2.2,
  /** A piece settles only while the dial is turning slower than this. */
  settleMaxSpeed: 0.12,
};

/** Six crescent pieces, each with its own nest. Angles are dial-relative at rest. */
export const PIECES = [
  { start: 0.26, nest: 0.7 },
  { start: 1.31, nest: 1.75 },
  { start: 2.44, nest: 2.88 },
  { start: 3.49, nest: 3.93 },
  { start: 4.54, nest: 4.97 },
  { start: 5.59, nest: 6.02 },
];

/** How close a piece must sit to its nest (radians) before it can settle. */
export const SETTLE_WINDOW = 0.11;
/** Seconds a piece must linger inside its window before it settles. */
export const SETTLE_LINGER = 0.7;

/**
 * Dimming and quieting, both driven by the share of pieces settled (0 to 1).
 * The dusk overlay deepens from barely there to a little over half dark, and the
 * pad's gain falls to about a quarter of its opening level. Both move smoothly
 * toward their targets every frame, never in a jump.
 */
export const DUSK = { from: 0.06, to: 0.58, smooth: 0.45 };
export const HUSH = { from: 0.5, to: 0.13, smooth: 0.4 };

/** The closing breathing cue: three slow breaths, then good night. */
export const BREATH = {
  breaths: 3,
  inSeconds: 4,
  holdSeconds: 1.5,
  outSeconds: 6,
  /** Pause after the last piece settles before the first breath begins. */
  settlePause: 1.6,
};

/** Stars and fireflies drifting in the night sky. */
export const SKY = { stars: 110, fireflies: 14 };

export const PALETTE = {
  skyTop: '#1a2140',
  skyBottom: '#0c1024',
  dusk: '#070a18',
  moon: '#f4e3b2',
  moonGlow: '#e8c87a',
  ring: '#3d4666',
  ringSoft: '#2c3450',
  nest: '#6d7799',
  piece: '#f0d48a',
  pieceSettled: '#ffd98f',
  glow: '#ffe9ad',
  text: '#e9e6da',
  muted: '#9aa1bd',
  breath: '#cdd6f4',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
