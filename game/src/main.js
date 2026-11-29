// Boot and the one loop: input is read every frame, the puzzle advances in fixed
// 1/60 s steps, the audio and the dusk ease toward where the session has got
// to, and the renderer paints what is there. The session moves between four
// screens: title, play, the breathing cue, and good night. There is no score,
// no timer and no fail state anywhere in it.
//
// ?shot=start|dim|breath (with &seed=N, unused) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a
// screenshot — the same frames a real session shows at that point.

import { FIELD, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createPuzzle } from './puzzle.js';
import { createRenderer } from './render.js';
import { createBreath } from './breath.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const title = document.getElementById('title');
const hint = document.getElementById('hint');
const breathText = document.getElementById('breath-text');
const endScreen = document.getElementById('end');
const muteButton = document.getElementById('mute');
const againButton = document.getElementById('again');

const audio = createAudio();
const puzzle = createPuzzle();
const breath = createBreath();
const renderer = createRenderer(canvas);

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/** The pointer's angle around the dial's centre, for dragging. */
function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  return Math.atan2(y, x);
}

function announce(message) {
  status.textContent = message;
}

function showScreen(name) {
  title.hidden = name !== 'title';
  hint.hidden = name !== 'play';
  breathText.hidden = name !== 'breath';
  endScreen.hidden = name !== 'end';
}

let screen = 'title';
let lastBreathText = '';

function beginSession() {
  if (screen !== 'title') return;
  audio.unlock();
  screen = 'play';
  showScreen('play');
  announce('Lullock. Drag the dial slowly and settle each crescent into its nest.');
}

function endSession() {
  screen = 'end';
  showScreen('end');
  announce('Good night. The dial is still. Sleep well.');
}

function runShot(name) {
  const staged = stageShot(name, puzzle, breath, audio);
  audio.setProgress(puzzle.settledShare);
  screen = name === 'breath' ? 'breath' : name === 'dim' ? 'play' : 'title';
  showScreen(screen);
  if (screen === 'breath') breathText.textContent = staged.text || 'breathe in…';
  if (screen === 'play') hint.textContent = 'four crescents home — the night is deepening…';
  let painted = 0;
  function paint() {
    // Paint many frames, not just two: the dusk overlay eases toward its
    // target a little every frame, so the dimmed scene needs time to arrive
    // at the darkness its settled pieces call for.
    renderer.draw({ puzzle, breath }, 1 / 60);
    painted += 1;
    if (painted < 240) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const MAX_FRAME = 0.25;
  let accumulator = 0;
  let last = performance.now();
  let dragging = false;

  canvas.addEventListener('pointerdown', (event) => {
    audio.unlock();
    if (screen === 'title') {
      beginSession();
      return;
    }
    if (screen !== 'play') return;
    dragging = true;
    canvas.setPointerCapture(event.pointerId);
    puzzle.startDrag(pointerAngle(event));
  });
  canvas.addEventListener('pointermove', (event) => {
    if (dragging && screen === 'play') puzzle.aim(pointerAngle(event));
  });
  function stopDrag() {
    dragging = false;
    puzzle.endDrag();
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);
  window.addEventListener('keydown', (event) => {
    audio.unlock();
    if (event.key === ' ' || event.key === 'Enter') {
      if (screen === 'title') beginSession();
      else if (screen === 'end') restart();
      event.preventDefault();
      return;
    }
    if (screen !== 'play') return;
    if (event.key === 'ArrowLeft') puzzle.nudge(-1);
    if (event.key === 'ArrowRight') puzzle.nudge(1);
  });
  muteButton.addEventListener('click', () => {
    const muted = audio.toggleMuted();
    muteButton.textContent = muted ? 'sound off' : 'sound on';
    muteButton.setAttribute('aria-pressed', String(muted));
  });
  againButton.addEventListener('click', restart);

  function restart() {
    puzzle.reset();
    breath.reset();
    screen = 'play';
    showScreen('play');
    announce('Lullock. Drag the dial slowly and settle each crescent into its nest.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === 'play') {
        const before = puzzle.settledCount;
        puzzle.step(STEP);
        audio.setProgress(puzzle.settledShare);
        if (puzzle.settledCount > before) {
          audio.chime();
          const left = 6 - puzzle.settledCount;
          announce(
            puzzle.done
              ? 'All six crescents home. The night is still now.'
              : `A crescent settles home. ${left} still to find.`,
          );
        }
        if (puzzle.done) {
          breath.begin();
          screen = 'breath';
          showScreen('breath');
        }
      } else if (screen === 'breath') {
        breath.step(STEP);
        audio.setBreath(breath.level);
        if (breath.text !== lastBreathText) {
          lastBreathText = breath.text;
          breathText.textContent = breath.text;
          announce(breath.text);
        }
        if (breath.finished) endSession();
      }
      audio.update(STEP);
    }
    renderer.draw({ puzzle, breath }, Math.min(STEP, 1 / 30));
  }

  showScreen('title');
  announce('Lullock. A bedtime puzzle. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
