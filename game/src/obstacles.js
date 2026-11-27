// Obstacles, pickups and hiding spots for Gobble Dash. One job: spawn the
// right danger for the current stage, move everything with the world, draw
// it, and report collisions. Kinds: FENCE (jump it), HAY BALE (jump or slide
// under nothing — jump it), FALLING KNIFE (telegraphed, dodge the landing
// spot), OVEN (kitchen only: a big hot box to jump over), CORN (score) and
// HAYSTACK (press Down beside it to hide from the farmer).

import { GROUND_Y, PALETTE, stageForDistance } from './config.js';

const KINDS = {
  FENCE: 'fence',
  HAY_BALE: 'haybale',
  KNIFE: 'knife',
  OVEN: 'oven',
  CORN: 'corn',
  HAYSTACK: 'haystack',
};

function randomChoice(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function createObstacleField() {
  const items = [];
  let spawnTimer = 0.6;

  function spawn(distance, rng) {
    const stage = stageForDistance(distance);
    const stageIndex = distance < 600 ? 0 : distance < 1200 ? 1 : 2;
    const pool = [KINDS.FENCE, KINDS.HAY_BALE, KINDS.CORN];
    if (stageIndex >= 1) pool.push(KINDS.KNIFE, KINDS.HAYSTACK);
    if (stageIndex >= 2) pool.push(KINDS.OVEN, KINDS.KNIFE);
    if (stageIndex === 0) pool.push(KINDS.HAYSTACK);
    const kind = randomChoice(rng, pool);
    const x = 1360;

    if (kind === KINDS.FENCE) {
      items.push({ kind, x, y: GROUND_Y, w: 46, h: 64, hit: false });
    } else if (kind === KINDS.HAY_BALE) {
      items.push({ kind, x, y: GROUND_Y, w: 84, h: 62, hit: false });
    } else if (kind === KINDS.KNIFE) {
      // Falls from the sky onto a marked spot: dodge the shadow.
      const landX = 700 + rng() * 420;
      items.push({ kind, x: landX, y: -80, w: 34, h: 110, vy: 0, landed: false, landX, hit: false });
    } else if (kind === KINDS.OVEN) {
      items.push({ kind, x, y: GROUND_Y, w: 150, h: 118, hit: false, glow: rng() * 6 });
    } else if (kind === KINDS.CORN) {
      // A little arc of three cobs, worth grabbing mid-jump.
      const baseY = GROUND_Y - 90 - rng() * 90;
      for (let i = 0; i < 3; i++) {
        items.push({ kind, x: x + i * 52, y: baseY - Math.abs(i - 1) * -28, w: 34, h: 34, hit: false });
      }
    } else if (kind === KINDS.HAYSTACK) {
      items.push({ kind, x, y: GROUND_Y, w: 110, h: 92, hit: false });
    }
  }

  function update(dt, speed, distance, rng) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn(distance, rng);
      spawnTimer = stageForDistance(distance).spawnEvery * (0.85 + rng() * 0.4);
    }
    for (const item of items) {
      if (item.kind === KINDS.KNIFE && !item.landed) {
        item.vy += 2600 * dt;
        item.y += item.vy * dt;
        if (item.y >= GROUND_Y - 108) {
          item.y = GROUND_Y - 108;
          item.landed = true;
          item.landTimer = 1.6;
        }
      } else if (item.kind === KINDS.KNIFE && item.landed) {
        item.landTimer -= dt;
        item.x -= speed * dt;
      } else {
        item.x -= speed * dt;
      }
      if (item.kind === KINDS.OVEN) item.glow += dt;
    }
    // Drop anything far behind the screen.
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      if (item.x < -220 || (item.kind === KINDS.KNIFE && item.landed && item.landTimer <= 0)) {
        items.splice(i, 1);
      }
    }
  }

  function nearestHaystack(turkeyX) {
    let best = null;
    let bestDist = 1e9;
    for (const item of items) {
      if (item.kind !== KINDS.HAYSTACK) continue;
      const d = Math.abs(item.x - turkeyX);
      if (d < bestDist) { bestDist = d; best = item; }
    }
    return bestDist < 110 ? best : null;
  }

  // Returns { hit: obstacle|null, corn: number } for this frame.
  function checkCollisions(turkeyBounds, turkeyHidden) {
    let hit = null;
    let corn = 0;
    for (const item of items) {
      if (item.hit) continue;
      const overlap =
        turkeyBounds.x < item.x + item.w / 2 &&
        turkeyBounds.x + turkeyBounds.w > item.x - item.w / 2 &&
        turkeyBounds.y < item.y + (item.kind === KINDS.CORN ? 20 : 0) &&
        turkeyBounds.y + turkeyBounds.h > item.y - (item.kind === KINDS.CORN ? item.h : item.h);
      // Corn floats: use a friendlier box.
      if (item.kind === KINDS.CORN) {
        const cx = item.x;
        const cy = item.y;
        if (
          turkeyBounds.x < cx + 22 && turkeyBounds.x + turkeyBounds.w > cx - 22 &&
          turkeyBounds.y < cy + 22 && turkeyBounds.y + turkeyBounds.h > cy - 22
        ) {
          item.hit = true;
          corn++;
        }
        continue;
      }
      if (item.kind === KINDS.HAYSTACK) continue; // shelter, never a hit
      if (item.kind === KINDS.KNIFE && !item.landed) continue; // only dangerous once stuck
      if (turkeyHidden) continue;
      // A landed knife is a thin blade: shrink its box so jumping clean
      // over it is fair, instead of the full drawn height catching the bird.
      if (item.kind === KINDS.KNIFE) {
        const bladeTop = item.y - 30;
        const bladeBottom = item.y + 110;
        const hitBlade =
          turkeyBounds.x + turkeyBounds.w > item.x - 12 &&
          turkeyBounds.x < item.x + 12 &&
          turkeyBounds.y + turkeyBounds.h > bladeTop &&
          turkeyBounds.y < bladeBottom;
        if (hitBlade) { item.hit = true; hit = item; }
        continue;
      }
      if (overlap) {
        item.hit = true;
        hit = item;
      }
    }
    return { hit, corn };
  }

  function drawKnifeWarning(ctx) {
    for (const item of items) {
      if (item.kind !== KINDS.KNIFE || item.landed) continue;
      // Telegraph: a red X and shadow where the knife will land.
      ctx.fillStyle = 'rgba(231, 76, 60, 0.25)';
      ctx.beginPath();
      ctx.ellipse(item.landX, GROUND_Y + 6, 42, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e74c3c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(item.landX - 18, GROUND_Y - 34);
      ctx.lineTo(item.landX + 18, GROUND_Y - 6);
      ctx.moveTo(item.landX + 18, GROUND_Y - 34);
      ctx.lineTo(item.landX - 18, GROUND_Y - 6);
      ctx.stroke();
    }
  }

  function draw(ctx) {
    drawKnifeWarning(ctx);
    for (const item of items) {
      const cx = item.x;
      if (item.kind === KINDS.FENCE) {
        ctx.fillStyle = '#7a4a21';
        ctx.fillRect(cx - 23, GROUND_Y - 64, 8, 64);
        ctx.fillRect(cx + 15, GROUND_Y - 64, 8, 64);
        ctx.fillRect(cx - 26, GROUND_Y - 58, 52, 8);
        ctx.fillRect(cx - 26, GROUND_Y - 32, 52, 8);
      } else if (item.kind === KINDS.HAY_BALE) {
        ctx.fillStyle = PALETTE.hay;
        ctx.beginPath();
        ctx.arc(cx, GROUND_Y - 26, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.hayDark;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, GROUND_Y - 26, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, GROUND_Y - 26, 12, 0, Math.PI * 2);
        ctx.stroke();
      } else if (item.kind === KINDS.KNIFE) {
        ctx.save();
        ctx.translate(cx, item.y + 55);
        ctx.rotate(item.landed ? 0.12 : 0);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(-8, -55);
        ctx.lineTo(8, -55);
        ctx.lineTo(0, 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.fillRect(-10, 20, 20, 30);
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        if (!item.landed) ctx.fillText('!', 0, -62);
        ctx.restore();
      } else if (item.kind === KINDS.OVEN) {
        const glow = 0.55 + Math.sin(item.glow * 5) * 0.25;
        ctx.fillStyle = PALETTE.ovenBody;
        ctx.beginPath();
        ctx.roundRect(cx - 75, GROUND_Y - 118, 150, 118, 10);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 123, 47, ${glow})`;
        ctx.beginPath();
        ctx.roundRect(cx - 55, GROUND_Y - 88, 110, 62, 8);
        ctx.fill();
        ctx.fillStyle = '#2b1a0e';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('OVEN', cx, GROUND_Y - 100);
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('HOT! JUMP IT!', cx, GROUND_Y - 52);
        // Little flame licks on top.
        ctx.fillStyle = PALETTE.ovenGlow;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.ellipse(cx + i * 42, GROUND_Y - 122, 8, 12 + Math.sin(item.glow * 6 + i) * 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (item.kind === KINDS.CORN) {
        ctx.fillStyle = PALETTE.corn;
        ctx.beginPath();
        ctx.ellipse(cx, item.y, 12, 17, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7da23c';
        ctx.fillRect(cx - 3, item.y + 14, 6, 10);
        ctx.strokeStyle = '#d4a017';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - 8, item.y - 8);
        ctx.lineTo(cx + 8, item.y - 8);
        ctx.moveTo(cx - 9, item.y);
        ctx.lineTo(cx + 9, item.y);
        ctx.stroke();
      } else if (item.kind === KINDS.HAYSTACK) {
        ctx.fillStyle = PALETTE.hay;
        ctx.beginPath();
        ctx.moveTo(cx - 55, GROUND_Y);
        ctx.quadraticCurveTo(cx - 50, GROUND_Y - 92, cx, GROUND_Y - 92);
        ctx.quadraticCurveTo(cx + 50, GROUND_Y - 92, cx + 55, GROUND_Y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = PALETTE.hayDark;
        ctx.lineWidth = 3;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + i * 20, GROUND_Y - 88);
          ctx.lineTo(cx + i * 24, GROUND_Y - 8);
          ctx.stroke();
        }
        ctx.fillStyle = '#2b1a0e';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HIDE! ↓', cx, GROUND_Y - 100);
      }
    }
  }

  function clear() { items.length = 0; spawnTimer = 0.6; }

  return { items, update, checkCollisions, nearestHaystack, draw, clear, KINDS };
}
