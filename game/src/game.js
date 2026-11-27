// The game itself: state machine, scoring, collisions and the farmer chase.
// States: TITLE → PLAYING ⇄ PAUSED → CAUGHT | ESCAPED → (restart) PLAYING.
// The turkey runs, the world scrolls, obstacles spawn, the farmer closes in
// on every stumble, and 1800 m means freedom.

import {
  ESCAPE_DISTANCE, START_LIVES, CORN_POINTS, STAGE_BONUS,
  VIEW_WIDTH, VIEW_HEIGHT, stageForDistance, stageIndexForDistance,
} from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createObstacleField } from './obstacles.js';
import { createWorld } from './world.js';
import {
  drawHud, drawTitle, drawStartButton, drawEnd, drawPaused, drawHelp, drawSpottedFlash,
} from './hud.js';

export const STATES = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export function createGame(canvas, input, sound) {
  const ctx = canvas.getContext('2d');
  const turkey = createTurkey();
  const farmer = createFarmer();
  const obstacles = createObstacleField();
  const world = createWorld();
  const rngState = { seed: 1234567 };

  const game = {
    state: STATES.TITLE,
    score: 0,
    distance: 0,
    lives: START_LIVES,
    corn: 0,
    best: 0,
    farmerGap: 210,
    stage: stageForDistance(0),
    stageIndex: 0,
    showHelp: false,
    spottedTimer: 0,
    message: '',
    messageTimer: 0,
    time: 0,
  };

  // Deterministic-enough random for spawning (seeded, so replays feel fair).
  function rng() {
    rngState.seed = (rngState.seed * 1664525 + 1013904223) >>> 0;
    return rngState.seed / 4294967296;
  }

  function reset() {
    game.score = 0;
    game.distance = 0;
    game.lives = START_LIVES;
    game.corn = 0;
    game.stage = stageForDistance(0);
    game.stageIndex = 0;
    game.spottedTimer = 0;
    game.message = '';
    game.messageTimer = 0;
    game.time = 0;
    rngState.seed = 987654321;
    turkey.state.x = 260;
    turkey.state.y = 568;
    turkey.state.vy = 0;
    turkey.state.hidden = false;
    turkey.state.sliding = false;
    turkey.state.dashing = false;
    farmer.state.gap = 210;
    farmer.state.mood = 'CHASE';
    obstacles.clear();
    world.reset();
  }

  function startRun() {
    reset();
    game.state = STATES.PLAYING;
    sound.unlock();
    sound.startMusic();
    sound.gobble();
    setMessage('RUN! The oven is already hot!', 2.2);
  }

  function setMessage(text, seconds) {
    game.message = text;
    game.messageTimer = seconds;
  }

  function loseLife(reason) {
    game.lives -= 1;
    game.spottedTimer = 0.9;
    turkey.hurt();
    farmer.lunge(70);
    sound.thud();
    sound.spotted();
    setMessage(reason, 1.6);
    if (game.lives <= 0) endRun(false);
  }

  function endRun(won) {
    game.state = won ? STATES.ESCAPED : STATES.CAUGHT;
    game.best = Math.max(game.best, game.score);
    sound.stopMusic();
    if (won) sound.escaped();
    else sound.caught();
  }

  function updatePlaying(dt) {
    game.time += dt;
    const speed = game.stage.speed * (turkey.state.dashing ? 1.55 : 1);
    game.distance += (speed * dt) / 7; // ~7 px on screen per metre
    game.score += Math.floor(speed * dt * 0.12);

    const nextStageIndex = stageIndexForDistance(game.distance);
    if (nextStageIndex !== game.stageIndex) {
      game.stageIndex = nextStageIndex;
      game.stage = stageForDistance(game.distance);
      game.score += STAGE_BONUS;
      sound.stageClear();
      setMessage(`${game.stage.name} — it gets harder from here!`, 2.4);
    }

    turkey.update(dt, input, speed);
    world.update(dt, speed);
    obstacles.update(dt, speed, game.distance, rng);

    const stumbling = turkey.state.hurtTimer > 0;
    farmer.update(dt, turkey.state.x, turkey.state.hidden, stumbling);
    game.farmerGap = farmer.state.gap;

    // The farmer caught up: dinner time.
    if (farmer.state.gap <= 0) {
      endRun(false);
      return;
    }

    // Corn and collisions.
    const bounds = turkey.bounds();
    const result = obstacles.checkCollisions(bounds, turkey.state.hidden);
    if (result.corn > 0) {
      game.corn += result.corn;
      game.score += result.corn * CORN_POINTS;
      farmer.rewardEscape(12 * result.corn);
      sound.pickup();
    }
    if (result.hit) {
      const kind = result.hit.kind;
      if (kind === 'oven') loseLife('OUCH! The oven is HOT!');
      else if (kind === 'knife') loseLife('The carving knife got you!');
      else if (kind === 'fence') loseLife('Tripped over the fence!');
      else loseLife('Bumped the hay bale!');
    }

    // Hiding in a haystack buys distance from the farmer.
    if (turkey.state.hidden && farmer.state.mood === 'SEARCH') {
      game.score += Math.floor(dt * 20);
    }

    if (game.messageTimer > 0) game.messageTimer -= dt;
    if (game.spottedTimer > 0) game.spottedTimer -= dt;

    // Freedom!
    if (game.distance >= ESCAPE_DISTANCE) {
      game.score += 500;
      endRun(true);
    }
  }

  function update(dt) {
    if (game.state === STATES.PLAYING) updatePlaying(dt);
    else if (game.state === STATES.TITLE) world.update(dt, 60);
  }

  function render() {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    world.draw(ctx, game.distance);
    if (game.state !== STATES.TITLE) {
      obstacles.draw(ctx);
      farmer.draw(ctx, turkey.state.x);
      turkey.draw(ctx);
    }
    if (game.state === STATES.PLAYING || game.state === STATES.PAUSED) {
      drawHud(ctx, game);
      if (game.messageTimer > 0) {
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(game.message, VIEW_WIDTH / 2, 150);
      }
      drawSpottedFlash(ctx, game.spottedTimer);
      if (game.state === STATES.PAUSED) drawPaused(ctx);
      if (game.showHelp) drawHelp(ctx);
    } else if (game.state === STATES.TITLE) {
      // A hero turkey and farmer posed on the title screen.
      turkey.draw(ctx);
      farmer.draw(ctx, turkey.state.x);
      drawTitle(ctx, game.best);
      drawStartButton(ctx);
    } else if (game.state === STATES.CAUGHT) {
      drawEnd(ctx, game, false);
    } else if (game.state === STATES.ESCAPED) {
      drawEnd(ctx, game, true);
    }
    const status = document.getElementById('status');
    if (status) {
      status.textContent =
        game.state === STATES.PLAYING
          ? `Running: score ${game.score}, ${Math.floor(game.distance)} metres, ${game.lives} lives.`
          : game.state === STATES.TITLE
            ? 'Gobble Dash title screen. Press Enter to start the turkey escape.'
            : game.state === STATES.ESCAPED
              ? `Escaped! Score ${game.score}.`
              : game.state === STATES.CAUGHT
                ? `Caught! Score ${game.score}. Press Enter to run again.`
                : 'Paused.';
    }
  }

  // Input intents, wired by main.js.
  function onJump() {
    if (game.state === STATES.TITLE || game.state === STATES.CAUGHT || game.state === STATES.ESCAPED) return;
    if (game.state === STATES.PLAYING) turkey.jump(sound);
  }

  function onSlideOrHide() {
    if (game.state !== STATES.PLAYING) return;
    const hay = obstacles.nearestHaystack(turkey.state.x);
    if (hay && turkey.state.onGround) {
      turkey.hide(sound);
      setMessage('Hidden in the hay! The farmer is searching…', 2.0);
    } else {
      turkey.slide();
    }
  }

  function onDash() {
    if (game.state === STATES.PLAYING) turkey.dash(sound);
  }

  function onConfirm() {
    if (game.state === STATES.TITLE || game.state === STATES.CAUGHT || game.state === STATES.ESCAPED) {
      startRun();
    }
  }

  function onClick(x, y) {
    sound.unlock();
    if (game.state === STATES.TITLE || game.state === STATES.CAUGHT || game.state === STATES.ESCAPED) {
      // The big button sits near the bottom centre; anywhere on those screens starts.
      if (y > 480 || game.state !== STATES.TITLE) startRun();
      return;
    }
    if (game.state === STATES.PLAYING) {
      // Click high to jump, low to slide — mouse players get both moves.
      if (y < VIEW_HEIGHT * 0.55) turkey.jump(sound);
      else onSlideOrHide();
    }
  }

  function onPause() {
    if (game.state === STATES.PLAYING) { game.state = STATES.PAUSED; sound.stopMusic(); }
    else if (game.state === STATES.PAUSED) { game.state = STATES.PLAYING; sound.startMusic(); }
  }

  function onMute() {
    const muted = sound.toggleMute();
    setMessage(muted ? 'Sound off' : 'Sound on', 1.2);
  }

  function onHelp() {
    if (game.state === STATES.PLAYING || game.state === STATES.PAUSED) game.showHelp = !game.showHelp;
  }

  return {
    game, turkey, farmer, obstacles, world,
    update, render, startRun, reset,
    onJump, onSlideOrHide, onDash, onConfirm, onClick, onPause, onMute, onHelp,
  };
}
