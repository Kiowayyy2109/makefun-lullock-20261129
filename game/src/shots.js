// The screenshot scenes behind ?shot=start|dim|breath. Each one plays the real
// rules forward from a fresh puzzle, so the frame is what a real session looks
// like at that point: the title scene with the dial still bright, a later scene
// with pieces settled and the dusk deepened, and the closing breathing cue.
// The dial is turned by the same easing the player's drag uses, so a settled
// piece in a screenshot settled the way a player's would.

import { STEP } from './config.js';

/** Turn the dial toward a piece's nest, gently, until that piece settles. */
function settleNext(puzzle, audio) {
  const piece = puzzle.pieces.find((candidate) => !candidate.settled);
  if (!piece) return false;
  const before = puzzle.settledCount;
  // Aim the dial at the piece's nest and let the easing slow it to a stop
  // inside the window, where the piece lingers and settles — the same slow
  // arrival a player makes with a careful drag.
  puzzle.turnTo(piece.nest - piece.start);
  for (let ticks = 0; ticks < 60 * 30 && puzzle.settledCount === before; ticks += 1) {
    puzzle.step(STEP);
    audio.update(STEP);
  }
  return puzzle.settledCount > before;
}

/**
 * Set the puzzle to the named scene (start, dim or breath; any other name is
 * start) and return the breath cue staged for it.
 */
export function stageShot(name, puzzle, breath, audio) {
  puzzle.reset();
  breath.reset();
  if (name === 'dim') {
    // Four pieces settled, the dial mid-turn, the dusk well on its way.
    for (let settled = 0; settled < 4; settled += 1) {
      if (!settleNext(puzzle, audio)) break;
    }
    puzzle.nudge(0.4);
    for (let ticks = 0; ticks < 120; ticks += 1) {
      puzzle.step(STEP);
      audio.update(STEP);
    }
  } else if (name === 'breath') {
    for (let settled = 0; settled < 6; settled += 1) {
      if (!settleNext(puzzle, audio)) break;
    }
    for (let ticks = 0; ticks < 240; ticks += 1) {
      puzzle.step(STEP);
      audio.update(STEP);
    }
    breath.stage();
  }
  return breath;
}
