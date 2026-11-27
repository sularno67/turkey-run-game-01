// Gobble Dash bootstrap: size the canvas, wire input to the game, run the
// frame loop, and freeze on a screenshot stage when ?shot= is present.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { createGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const sound = createSound();
let gameApi = null;

const input = createInput(canvas, {
  onJump: () => gameApi && gameApi.onJump(),
  onSlideOrHide: () => gameApi && gameApi.onSlideOrHide(),
  onDash: () => gameApi && gameApi.onDash(),
  onConfirm: () => gameApi && gameApi.onConfirm(),
  onClick: (x, y) => gameApi && gameApi.onClick(x, y),
  onPause: () => gameApi && gameApi.onPause(),
  onMute: () => gameApi && gameApi.onMute(),
  onHelp: () => gameApi && gameApi.onHelp(),
});

gameApi = createGame(canvas, input, sound);

// Screenshot mode: stage the shot, draw one frame, and stop the loop.
const shot = applyShot(gameApi, window.location.search);
if (shot) {
  gameApi.render();
  document.title = `Gobble Dash — shot ${shot}`;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    gameApi.update(dt);
    gameApi.render();
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Handy for headless play-tests: window.__game exposes the live state.
window.__game = gameApi;
