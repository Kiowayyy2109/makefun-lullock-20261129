// The closing breathing cue: after the last piece settles, the session ends
// on three slow breaths — in for four seconds, a short hold, out for six —
// then a quiet good night. The circle's size follows the breath, and the words
// change with it. Nothing here is timed by a clock the player can see; the
// cue is the whole ending, unhurried, and then the night is still.

import { BREATH } from './config.js';

export function createBreath() {
  let active = false;
  let finished = false;
  let phase = 'pause';
  let phaseTime = 0;
  let breathsDone = 0;
  let level = 0;

  function phaseLength() {
    if (phase === 'pause') return BREATH.settlePause;
    if (phase === 'in') return BREATH.inSeconds;
    if (phase === 'hold') return BREATH.holdSeconds;
    return BREATH.outSeconds;
  }

  return {
    get active() {
      return active;
    },
    get finished() {
      return finished;
    },
    /** The circle's fullness, 0 at rest and 1 at the top of an inhale. */
    get level() {
      return level;
    },
    get text() {
      if (!active) return '';
      if (phase === 'pause') return 'all settled…';
      if (phase === 'in') return 'breathe in…';
      if (phase === 'hold') return 'hold…';
      return 'breathe out…';
    },
    /** The last piece settled: let the stillness land, then begin. */
    begin() {
      if (active || finished) return;
      active = true;
      phase = 'pause';
      phaseTime = 0;
    },
    step(dt) {
      if (!active || finished) return;
      phaseTime += dt;
      if (phase === 'in') {
        level = Math.min(1, phaseTime / BREATH.inSeconds);
      } else if (phase === 'hold') {
        level = 1;
      } else if (phase === 'out') {
        level = Math.max(0, 1 - phaseTime / BREATH.outSeconds);
      } else {
        level = 0;
      }
      if (phaseTime < phaseLength()) return;
      phaseTime = 0;
      if (phase === 'pause') phase = 'in';
      else if (phase === 'in') phase = 'hold';
      else if (phase === 'hold') phase = 'out';
      else {
        breathsDone += 1;
        if (breathsDone >= BREATH.breaths) {
          active = false;
          finished = true;
          level = 0;
        } else {
          phase = 'in';
        }
      }
    },
    /** For the screenshot scene: jump straight to the middle of a breath. */
    stage() {
      active = true;
      finished = false;
      phase = 'in';
      phaseTime = BREATH.inSeconds * 0.6;
      breathsDone = 1;
      level = 0.6;
    },
    reset() {
      active = false;
      finished = false;
      phase = 'pause';
      phaseTime = 0;
      breathsDone = 0;
      level = 0;
    },
  };
}
