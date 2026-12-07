// Mothlight — main.js: the game loop. It advances Pip's walk, keeps the
// clock the animations read, and paints one frame per animation tick.
// The loop never waits on anything: a click answers at once.

import { VIEW } from './config.js';
import { arriveAtHotspot, newGame } from './state.js';
import { renderScene } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const WALK_SPEED = 260; // pixels per second, a stroll, not a sprint

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = newGame();
attachInput(canvas, game);

// A handle for automated play-testing; the game never reads it.
window.__mothlight = game;

// ?shot=start|play|puzzle|win stages a telling moment for screenshots;
// ?seed= is accepted and ignored, so a shot URL stays stable.
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) applyShot(game, params.get('shot'));

/** Move Pip one frame toward where he was sent, then act on arrival. */
function stepWalk(game, dt) {
  const pip = game.pip;
  if (!pip.walking) return;
  const dx = pip.targetX - pip.x;
  const distance = Math.abs(dx);
  const stride = WALK_SPEED * dt;
  if (distance <= stride) {
    pip.x = pip.targetX;
    pip.walking = false;
    arriveAtHotspot(game);
    return;
  }
  pip.face = dx > 0 ? 1 : -1;
  pip.x += Math.sign(dx) * stride;
  pip.step += dt * 11;
}

/** One frame: advance the clock and the walk, then paint. */
function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0);
  frame.last = now;
  game.time += dt;
  stepWalk(game, dt);
  renderScene(ctx, game);
  requestAnimationFrame(frame);
}
frame.last = performance.now();
requestAnimationFrame(frame);

// A status line for screen readers, updated whenever the dialogue changes.
const status = document.getElementById('status');
let lastDialogue = '';
setInterval(() => {
  const text = `${game.dialogue.speaker}: ${game.dialogue.text}`;
  if (text !== lastDialogue) {
    lastDialogue = text;
    status.textContent = text;
  }
}, 200);
