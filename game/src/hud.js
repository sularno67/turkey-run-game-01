// All screens and the HUD for Gobble Dash: the title screen, the in-play
// HUD (score, distance, lives, stage, farmer proximity), the pause/help
// overlay, and the caught / escaped end screens with restart. One job:
// everything the player reads, drawn in the same autumn style.

import { ESCAPE_DISTANCE, PALETTE, VIEW_WIDTH, VIEW_HEIGHT, stageIndexForDistance } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function bigButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#e67e22';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 9);
  return { x, y, w, h };
}

export function drawHud(ctx, game) {
  const { score, distance, lives, farmerGap, stage } = game;
  panel(ctx, 16, 14, 330, 86);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE ${score}`, 32, 44);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(distance)} m / ${ESCAPE_DISTANCE} m`, 32, 70);
  ctx.fillText(`CORN ${game.corn}`, 32, 90);

  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const x = 380 + i * 36;
    ctx.fillStyle = i < lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, 34, 11, 0, Math.PI * 2);
    ctx.arc(x + 18, 34, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 9, 38);
    ctx.lineTo(x + 27, 38);
    ctx.lineTo(x + 9, 56);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LIVES', 380, 76);

  // Stage badge, top centre.
  panel(ctx, VIEW_WIDTH / 2 - 130, 14, 260, 44);
  ctx.fillStyle = '#f2a541';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, VIEW_WIDTH / 2, 42);

  // Farmer proximity: how close dinner is to catching the turkey.
  panel(ctx, VIEW_WIDTH - 316, 14, 300, 86);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', VIEW_WIDTH - 300, 40);
  const danger = 1 - farmerGap / 340;
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(VIEW_WIDTH - 300, 50, 268, 16);
  ctx.fillStyle = danger > 0.66 ? '#e74c3c' : danger > 0.4 ? '#f2a541' : PALETTE.good;
  ctx.fillRect(VIEW_WIDTH - 300, 50, 268 * danger, 16);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(danger > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : danger > 0.4 ? 'He is gaining…' : 'You are pulling away!', VIEW_WIDTH - 300, 84);

  // Progress bar to freedom, bottom.
  ctx.fillStyle = 'rgba(43,26,14,0.7)';
  ctx.fillRect(60, VIEW_HEIGHT - 34, VIEW_WIDTH - 120, 14);
  ctx.fillStyle = PALETTE.good;
  ctx.fillRect(60, VIEW_HEIGHT - 34, (VIEW_WIDTH - 120) * Math.min(1, distance / ESCAPE_DISTANCE), 14);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMYARD ——— BARN ——— KITCHEN ——— FOREST (FREEDOM)', VIEW_WIDTH / 2, VIEW_HEIGHT - 42);
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, VIEW_WIDTH / 2 - 430, 66, 860, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2a541';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_WIDTH / 2, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('The Great Turkey Escape', VIEW_WIDTH / 2, 192);
  ctx.font = '20px sans-serif';
  ctx.fillText('Thanksgiving is tonight. The farmer has the oven on,', VIEW_WIDTH / 2, 240);
  ctx.fillText('the carving knife is out — and YOU are the main course.', VIEW_WIDTH / 2, 268);
  ctx.fillText('Run 1800 m from the farmyard, through the barn,', VIEW_WIDTH / 2, 296);
  ctx.fillText('past the kitchen oven, and reach the forest. Don’t get caught!', VIEW_WIDTH / 2, 324);
  ctx.fillStyle = '#f7d154';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('← → move   •   SPACE / ↑ jump   •   ↓ slide / hide in hay   •   SHIFT dash', VIEW_WIDTH / 2, 372);
  ctx.fillText('Grab corn for points. A stumble lets the farmer close in!', VIEW_WIDTH / 2, 400);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '18px sans-serif';
  if (best > 0) ctx.fillText(`Best score so far: ${best}`, VIEW_WIDTH / 2, 432);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#7bc950';
  ctx.fillText('CLICK or press ENTER to start running!', VIEW_WIDTH / 2, 470);
  ctx.fillStyle = '#f2a541';
  ctx.font = '16px sans-serif';
  ctx.fillText('P pause   •   M sound   •   H help', VIEW_WIDTH / 2, 540);
  // The START button is drawn separately by drawStartButton, so the title
  // screen never carries a zero-height button hit-box.
}

export function drawStartButton(ctx) {
  return bigButton(ctx, VIEW_WIDTH / 2 - 140, 596, 280, 56, '▶  START THE ESCAPE');
}

export function drawEnd(ctx, game, won) {
  ctx.fillStyle = won ? 'rgba(34, 90, 30, 0.6)' : 'rgba(60, 16, 10, 0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, VIEW_WIDTH / 2 - 430, 110, 860, 420);
  ctx.textAlign = 'center';
  if (won) {
    ctx.fillStyle = '#7bc950';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('ESCAPED!', VIEW_WIDTH / 2, 190);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '26px sans-serif';
    ctx.fillText('You made it to the forest — no roast turkey tonight!', VIEW_WIDTH / 2, 236);
    ctx.fillText('The farmer is still searching the haystacks.', VIEW_WIDTH / 2, 270);
  } else {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_WIDTH / 2, 190);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '26px sans-serif';
    ctx.fillText('The farmer got you… but a turkey never gives up.', VIEW_WIDTH / 2, 236);
    ctx.fillText('Thanksgiving dinner will have to wait for another bird.', VIEW_WIDTH / 2, 270);
  }
  ctx.fillStyle = '#f2a541';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${game.score}    •    DISTANCE ${Math.floor(game.distance)} m    •    CORN ${game.corn}`, VIEW_WIDTH / 2, 330);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '20px sans-serif';
  ctx.fillText(`Best score: ${game.best}`, VIEW_WIDTH / 2, 366);
  ctx.fillStyle = '#7bc950';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press ENTER or click to run again!', VIEW_WIDTH / 2, 412);
  return bigButton(ctx, VIEW_WIDTH / 2 - 140, 440, 280, 56, '↻  RUN AGAIN');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, 330);
  ctx.font = '22px sans-serif';
  ctx.fillText('The turkey is catching its breath. Press P to keep running.', VIEW_WIDTH / 2, 372);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.75)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  panel(ctx, VIEW_WIDTH / 2 - 360, 130, 720, 420);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('HOW TO ESCAPE', VIEW_WIDTH / 2, 190);
  ctx.font = '20px sans-serif';
  const lines = [
    'You are the turkey. Thanksgiving dinner is tonight.',
    '',
    '← → / A D — shuffle left and right',
    'SPACE / ↑ / W — jump fences, hay bales and the oven',
    '↓ / S — slide under trouble, or hide in a haystack',
    'SHIFT — dash (a short burst, then it needs a rest)',
    '',
    'Dodge the falling carving knives — mind the red X!',
    'Every stumble lets the farmer close in. If he reaches',
    'you, it is CAUGHT. Reach 1800 m and you are ESCAPED.',
    '',
    'P pause   •   M sound on/off   •   H close this help',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 228 + i * 26));
}

export function drawSpottedFlash(ctx, timer) {
  if (timer <= 0) return;
  ctx.fillStyle = `rgba(231, 76, 60, ${Math.min(0.35, timer * 0.4)})`;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#e74c3c';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPOTTED!', VIEW_WIDTH / 2, 200);
}
