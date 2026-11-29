// The puzzle itself: one slow dial with six crescent pieces and six nests.
// The player drags the dial (or nudges it with the arrow keys) and each piece
// settles into its own nest when it is turned gently into place. A piece only
// settles while the dial is moving slowly and the piece lingers inside its
// nest's window — hurrying never settles anything. There is no score, no timer
// and no fail state: settling is the whole session.

import { DIAL, PIECES, SETTLE_LINGER, SETTLE_WINDOW, STEP } from './config.js';

const TWO_PI = Math.PI * 2;

/** The signed distance between two angles, wrapped to (-PI, PI]. */
function angleGap(a, b) {
  let gap = (a - b) % TWO_PI;
  if (gap > Math.PI) gap -= TWO_PI;
  if (gap <= -Math.PI) gap += TWO_PI;
  return gap;
}

export function createPuzzle() {
  const pieces = PIECES.map((piece) => ({
    start: piece.start,
    nest: piece.nest,
    settled: false,
    linger: 0,
    glow: 0,
  }));
  let rotation = 0;
  let targetRotation = 0;
  let velocity = 0;
  let dragging = false;
  let grabOffset = 0;
  let settledCount = 0;

  function worldAngle(piece) {
    // A settled piece stays in its nest: it no longer rides the dial.
    return piece.settled ? piece.nest : piece.start + rotation;
  }

  return {
    pieces,
    get rotation() {
      return rotation;
    },
    get settledCount() {
      return settledCount;
    },
    get settledShare() {
      return settledCount / pieces.length;
    },
    get done() {
      return settledCount === pieces.length;
    },
    /** Where the dial is turning, radians per second (for the settle rule). */
    get speed() {
      return Math.abs(velocity);
    },
    /** A drag begins: remember where the pointer grabbed the dial. */
    startDrag(angle) {
      dragging = true;
      grabOffset = angleGap(angle, rotation);
    },
    /**
     * The pointer moved: turn the dial so the grabbed point follows the
     * pointer. The dial's own speed cap keeps the motion slow and under
     * the hand, however fast the pointer moves.
     */
    aim(angle) {
      if (!dragging) return;
      targetRotation = angle - grabOffset;
    },
    endDrag() {
      dragging = false;
    },
    /** A slow keyboard nudge: left and right turn the dial a little at a time. */
    nudge(direction) {
      targetRotation += direction * 0.045;
    },
    /** Turn the dial toward an absolute rotation (the screenshot scenes). */
    turnTo(angle) {
      targetRotation = angle;
    },
    step(dt) {
      // Ease toward the target, never faster than the dial's gentle maximum.
      const gap = angleGap(targetRotation, rotation);
      const wanted = gap * DIAL.ease;
      const capped = Math.max(-DIAL.maxSpeed, Math.min(DIAL.maxSpeed, wanted));
      velocity = capped;
      rotation += velocity * dt;
      for (const piece of pieces) {
        if (piece.settled) {
          piece.glow = Math.min(1, piece.glow + dt * 0.8);
          continue;
        }
        const gapToNest = Math.abs(angleGap(worldAngle(piece), piece.nest));
        if (gapToNest < SETTLE_WINDOW && Math.abs(velocity) < DIAL.settleMaxSpeed) {
          piece.linger += dt;
          if (piece.linger >= SETTLE_LINGER) {
            piece.settled = true;
            piece.glow = 0.2;
            settledCount += 1;
          }
        } else {
          piece.linger = 0;
        }
      }
    },
    /** Put every piece back where it started, for another night. */
    reset() {
      rotation = 0;
      targetRotation = 0;
      velocity = 0;
      settledCount = 0;
      for (const piece of pieces) {
        piece.settled = false;
        piece.linger = 0;
        piece.glow = 0;
      }
    },
    /** Settle pieces straight away (used only by the screenshot scenes). */
    settleMany(count) {
      for (const piece of pieces.slice(0, count)) {
        if (!piece.settled) {
          piece.settled = true;
          piece.glow = 1;
          settledCount += 1;
        }
      }
    },
    /** The piece nearest the pointer, for the hover glow. */
    nearestPiece(angle, radius) {
      let best = null;
      let bestGap = Infinity;
      for (const piece of pieces) {
        const gap = Math.abs(angleGap(worldAngle(piece), angle));
        if (gap < bestGap) {
          bestGap = gap;
          best = piece;
        }
      }
      return radius > DIAL.innerRadius - 40 && radius < DIAL.outerRadius + 40 ? best : null;
    },
  };
}
