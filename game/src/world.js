// The world behind the run: a parallax autumn backdrop that changes with
// the stage — sunny farmyard, dark barn, then the kitchen with its ovens and
// hanging pots — plus the ground the turkey runs on. All canvas shapes.

import { GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT, stageForDistance, stageIndexForDistance } from './config.js';

export function createWorld() {
  let scroll = 0;

  function update(dt, speed) {
    scroll += speed * dt;
  }

  function reset() { scroll = 0; }

  function drawSky(ctx, stage) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(0.62, stage.sky);
    grad.addColorStop(0.63, stage.ground);
    grad.addColorStop(1, stage.ground);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    // Low autumn sun.
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 214, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 70, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCloud(ctx, x, y, scale) {
    ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y, 52 * scale, 20 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34 * scale, y + 4, 36 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 36 * scale, y + 5, 32 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmyard(ctx, stageIndex) {
    // Distant barn and trees, drifting slower than the ground.
    const far = scroll * 0.25;
    ctx.fillStyle = stageIndex === 2 ? '#5d3a24' : '#a03d2d';
    ctx.fillRect(120 - (far % 1500), 330, 190, 150);
    ctx.fillStyle = '#6b2d1a';
    ctx.beginPath();
    ctx.moveTo(100 - (far % 1500), 335);
    ctx.lineTo(215 - (far % 1500), 260);
    ctx.lineTo(330 - (far % 1500), 335);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BARN', 215 - (far % 1500), 400);

    // Trees.
    const mid = scroll * 0.5;
    for (let i = 0; i < 6; i++) {
      const x = ((i * 340 - mid) % 1600 + 1600) % 1600 - 80;
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(x - 6, 400, 12, 80);
      ctx.fillStyle = i % 2 ? '#c96f3b' : '#d98e32';
      ctx.beginPath();
      ctx.arc(x, 380, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 34, 400, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 34, 400, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKitchen(ctx) {
    // Kitchen back wall: tiles, a window, hanging pots and a second oven.
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(0, 60, VIEW_WIDTH, 300);
    ctx.strokeStyle = '#c9b896';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW_WIDTH; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 360); ctx.stroke();
    }
    for (let y = 60; y < 360; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_WIDTH, y); ctx.stroke();
    }
    // Window with the forest outside — freedom, visible already.
    ctx.fillStyle = '#7da23c';
    ctx.fillRect(880, 110, 260, 150);
    ctx.fillStyle = '#8ecae6';
    ctx.fillRect(880, 110, 260, 90);
    ctx.fillStyle = '#2b1a0e';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM →', 1010, 300);
    // Hanging pots.
    for (let i = 0; i < 4; i++) {
      const x = 140 + i * 130;
      ctx.strokeStyle = '#3a3f4a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 110); ctx.stroke();
      ctx.fillStyle = '#6b7280';
      ctx.beginPath(); ctx.arc(x, 135, 26, 0, Math.PI); ctx.fill();
    }
    // "THANKSGIVING DINNER" menu board — the fate the turkey is fleeing.
    ctx.fillStyle = '#2b1a0e';
    ctx.beginPath();
    ctx.roundRect(60, 110, 300, 110, 10);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText("TONIGHT'S MENU:", 210, 140);
    ctx.font = '16px sans-serif';
    ctx.fillText('Roast turkey, stuffing,', 210, 168);
    ctx.fillText('gravy… and ONE turkey', 210, 192);
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('— NOT THIS ONE! —', 210, 212);
  }

  function drawGround(ctx, stage) {
    // Grass strip and dirt, with drifting leaves and fence posts.
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 26);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y + 26, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y - 26);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 10; i++) {
      const x = ((i * 173 - scroll) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 60 + (i % 3) * 26, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Falling autumn leaves.
    ctx.fillStyle = '#e67e22';
    for (let i = 0; i < 8; i++) {
      const x = ((i * 211 - scroll * 0.7 + i * 90) % 1400 + 1400) % 1400 - 60;
      const y = 120 + ((i * 97 + scroll * 0.3) % 380);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i + scroll * 0.001);
      ctx.fillRect(-6, -3, 12, 6);
      ctx.restore();
    }
    // Distance markers every 100 m.
    const metres = Math.floor(scroll / 7);
    for (let m = 100; m <= 1800; m += 100) {
      const x = m * 7 - scroll + 260;
      if (x < -40 || x > VIEW_WIDTH + 40) continue;
      ctx.fillStyle = 'rgba(43,26,14,0.55)';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${m}m`, x, GROUND_Y + 120);
    }
  }

  function draw(ctx, distance) {
    const stage = stageForDistance(distance);
    const stageIndex = stageIndexForDistance(distance);
    drawSky(ctx, stage);
    drawCloud(ctx, 220 - (scroll * 0.12 % 1400), 90, 1);
    drawCloud(ctx, 700 - (scroll * 0.12 % 1400), 150, 0.7);
    if (stageIndex === 2) drawKitchen(ctx);
    else drawFarmyard(ctx, stageIndex);
    drawGround(ctx, stage);
  }

  return { update, reset, draw, get scroll() { return scroll; } };
}
