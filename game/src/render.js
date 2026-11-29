// The painting: a night sky, a soft moon, and the dial with its crescents and
// nests, all drawn on one canvas. The dusk overlay is the dimming: its alpha
// eases toward a target set by how many pieces have settled, so the scene
// darkens a little with every piece and never jumps. The breathing cue is a
// circle that grows and shrinks with the breath.

import { BREATH, DIAL, DUSK, FIELD, PALETTE, SKY } from './config.js';

const TWO_PI = Math.PI * 2;

/** A seeded twinkle, so the stars shimmer the same way every night. */
function makeStars(count, width, height) {
  const stars = [];
  let seed = 1234567;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: next() * width,
      y: next() * height * 0.62,
      radius: 0.6 + next() * 1.5,
      phase: next() * TWO_PI,
      speed: 0.25 + next() * 0.5,
    });
  }
  return stars;
}

/** A crescent moon: a disc with a smaller offset disc cut out of it. */
function drawCrescent(ctx, x, y, radius, colour) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TWO_PI);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x + radius * 0.45, y - radius * 0.2, radius * 0.82, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = makeStars(SKY.stars, FIELD.width, FIELD.height);
  const fireflies = makeStars(SKY.fireflies, FIELD.width, FIELD.height).map((fly) => ({
    ...fly,
    y: FIELD.height * 0.45 + fly.y * 0.4,
  }));
  let dusk = DUSK.from;
  let time = 0;

  function drawSky(dt) {
    time += dt;
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of stars) {
      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
      ctx.globalAlpha = twinkle * 0.85;
      ctx.fillStyle = '#e8e4d2';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A soft moon, high on the left, glowing gently through the night.
    const glow = ctx.createRadialGradient(190, 130, 10, 190, 130, 150);
    glow.addColorStop(0, 'rgba(244, 227, 178, 0.55)');
    glow.addColorStop(1, 'rgba(244, 227, 178, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(20, 0, 340, 300);
    drawCrescent(ctx, 190, 130, 46, PALETTE.moon);
    for (const fly of fireflies) {
      const drift = Math.sin(time * 0.2 + fly.phase) * 18;
      const blink = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * 0.6 + fly.phase * 2));
      ctx.globalAlpha = blink * 0.7;
      ctx.fillStyle = PALETTE.glow;
      ctx.beginPath();
      ctx.arc(fly.x + drift, fly.y, 2.2, 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDial(puzzle) {
    const { centreX, centreY, outerRadius, innerRadius } = DIAL;
    ctx.save();
    ctx.translate(centreX, centreY);
    // The dial's rings.
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius, 0, TWO_PI);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ringSoft;
    ctx.beginPath();
    ctx.arc(0, 0, innerRadius, 0, TWO_PI);
    ctx.stroke();
    // The nests: faint dashed arcs where each crescent belongs.
    ctx.setLineDash([4, 9]);
    ctx.strokeStyle = PALETTE.nest;
    ctx.lineWidth = 2;
    for (const piece of puzzle.pieces) {
      if (piece.settled) continue;
      ctx.beginPath();
      ctx.arc(0, 0, (outerRadius + innerRadius) / 2, piece.nest - 0.09, piece.nest + 0.09);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // The pieces ride the dial: they turn with it, slowly, as it is dragged.
    // A settled piece stays in its nest instead, so its dial-relative angle
    // is its nest's angle minus the dial's turn.
    ctx.rotate(puzzle.rotation);
    for (const piece of puzzle.pieces) {
      const angle = piece.settled ? piece.nest - puzzle.rotation : piece.start;
      const radius = (outerRadius + innerRadius) / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (piece.settled) {
        ctx.save();
        ctx.shadowColor = PALETTE.glow;
        ctx.shadowBlur = 26 * piece.glow;
        ctx.globalAlpha = 0.65 + 0.35 * piece.glow;
        drawCrescent(ctx, x, y, 30, PALETTE.pieceSettled);
        ctx.restore();
      } else {
        const near = piece.linger > 0;
        ctx.save();
        if (near) {
          ctx.shadowColor = PALETTE.glow;
          ctx.shadowBlur = 18;
        }
        ctx.globalAlpha = near ? 1 : 0.92;
        drawCrescent(ctx, x, y, 30, PALETTE.piece);
        ctx.restore();
      }
    }
    ctx.restore();
    // The hub: a still point at the centre of all the turning.
    ctx.fillStyle = PALETTE.ringSoft;
    ctx.beginPath();
    ctx.arc(centreX, centreY, 26, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(centreX, centreY, 7, 0, TWO_PI);
    ctx.fill();
  }

  function drawBreath(breath, width, height) {
    if (!breath.active) return;
    const centreX = width / 2;
    const centreY = height / 2;
    const radius = 46 + breath.level * 118;
    const glow = ctx.createRadialGradient(centreX, centreY, 10, centreX, centreY, radius + 60);
    glow.addColorStop(0, 'rgba(205, 214, 244, 0.28)');
    glow.addColorStop(1, 'rgba(205, 214, 244, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = PALETTE.breath;
    ctx.globalAlpha = 0.35 + 0.55 * breath.level;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centreX, centreY, radius, 0, TWO_PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  return {
    /**
     * Paint one frame. `progress` is the share of pieces settled: the dusk
     * overlay eases toward the darkness that share calls for.
     */
    draw(state, dt) {
      const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawSky(dt);
      drawDial(state.puzzle);
      // The dimming: a dusk veil over the whole scene, deepening smoothly
      // as pieces settle. It is painted over the dial and sky, but under the
      // breathing circle, so the closing cue stays clear however dark the
      // scene has grown — the scene darkens without ever jumping.
      const target = DUSK.from + (DUSK.to - DUSK.from) * state.puzzle.settledShare;
      dusk += (target - dusk) * Math.min(1, DUSK.smooth * dt);
      ctx.fillStyle = PALETTE.dusk;
      ctx.globalAlpha = dusk;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.globalAlpha = 1;
      drawBreath(state.breath, FIELD.width, FIELD.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
  };
}
