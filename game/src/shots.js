// Screenshot staging for Gobble Dash. The screenshots are real renders of
// the game's own code: opening game/index.html with ?shot=start, ?shot=play,
// ?shot=kitchen or ?shot=end puts the game into that exact moment, draws one
// frame, and freezes it there so a headless browser can capture it.
// No other code path reads the query string; normal play ignores it.

import { STATES } from './game.js';
import { stageForDistance, stageIndexForDistance } from './config.js';

export function applyShot(gameApi, search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const game = gameApi.game;

  if (shot === 'start') {
    gameApi.reset();
    game.state = STATES.TITLE;
    game.best = 2450;
    return 'start';
  }

  if (shot === 'play') {
    gameApi.reset();
    game.state = STATES.PLAYING;
    game.distance = 320;
    game.score = 1240;
    game.corn = 6;
    game.lives = 3;
    game.stage = stageForDistance(320);
    game.stageIndex = stageIndexForDistance(320);
    gameApi.farmer.state.gap = 150;
    gameApi.farmer.state.shout = 'Come back here!';
    gameApi.farmer.state.shoutTimer = 2;
    gameApi.turkey.state.x = 300;
    gameApi.turkey.state.y = 568;
    gameApi.turkey.state.runCycle = 1.2;
    // A fence, a hay bale and corn ahead, mid-run.
    gameApi.obstacles.items.push(
      { kind: 'fence', x: 760, y: 568, w: 46, h: 64, hit: false },
      { kind: 'haybale', x: 980, y: 568, w: 84, h: 62, hit: false },
      { kind: 'corn', x: 620, y: 440, w: 34, h: 34, hit: false },
      { kind: 'corn', x: 672, y: 420, w: 34, h: 34, hit: false },
      { kind: 'haystack', x: 1150, y: 568, w: 110, h: 92, hit: false },
    );
    game.message = 'RUN! The oven is already hot!';
    game.messageTimer = 99;
    return 'play';
  }

  if (shot === 'kitchen') {
    gameApi.reset();
    game.state = STATES.PLAYING;
    game.distance = 1420;
    game.score = 3980;
    game.corn = 14;
    game.lives = 2;
    game.stage = stageForDistance(1420);
    game.stageIndex = stageIndexForDistance(1420);
    gameApi.farmer.state.gap = 82;
    gameApi.farmer.state.mood = 'CORNER';
    gameApi.farmer.state.shout = 'GOTCHA, DINNER!';
    gameApi.farmer.state.shoutTimer = 2;
    gameApi.turkey.state.x = 320;
    gameApi.turkey.state.y = 420;
    gameApi.turkey.state.vy = -200;
    gameApi.turkey.state.onGround = false;
    gameApi.turkey.state.runCycle = 2.4;
    gameApi.obstacles.items.push(
      { kind: 'oven', x: 780, y: 568, w: 150, h: 118, hit: false, glow: 1.5 },
      { kind: 'knife', x: 1020, y: 460, w: 34, h: 110, vy: 0, landed: true, landX: 1020, landTimer: 99, hit: false },
      { kind: 'knife', x: 560, y: -40, w: 34, h: 110, vy: 300, landed: false, landX: 560, hit: false },
      { kind: 'corn', x: 900, y: 400, w: 34, h: 34, hit: false },
    );
    game.message = 'THE KITCHEN! The oven is here!';
    game.messageTimer = 99;
    return 'kitchen';
  }

  if (shot === 'end') {
    gameApi.reset();
    game.state = STATES.ESCAPED;
    game.distance = 1800;
    game.score = 6420;
    game.corn = 21;
    game.lives = 2;
    game.best = 6420;
    return 'end';
  }

  return null;
}
