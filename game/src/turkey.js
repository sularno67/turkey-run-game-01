// The turkey: the player. Owns its physics (run, jump, slide, dash, hide),
// its animation state, and draws itself — a plump brown bird with a fanned
// tail, red wattle and a look of pure panic — entirely with canvas shapes.

import { GROUND_Y, PALETTE } from './config.js';

export function createTurkey() {
  const turkey = {
    x: 260,
    y: GROUND_Y,
    width: 86,
    height: 74,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    hidden: false,
    hideTimer: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    runCycle: 0,
    hurtTimer: 0,
    gobbleTimer: 0,
    faceRight: true,
  };

  function jump(sound) {
    if (turkey.hidden) return false;
    if (!turkey.onGround) return false;
    turkey.vy = -760;
    turkey.onGround = false;
    turkey.sliding = false;
    if (sound) sound.jump();
    return true;
  }

  function slide() {
    if (!turkey.onGround || turkey.hidden) return false;
    turkey.sliding = true;
    turkey.slideTimer = 0.55;
    return true;
  }

  function dash(sound) {
    if (turkey.dashCooldown > 0 || turkey.hidden) return false;
    turkey.dashing = true;
    turkey.dashTimer = 0.35;
    turkey.dashCooldown = 2.2;
    if (sound) sound.dash();
    return true;
  }

  function hide(sound) {
    if (turkey.hidden || !turkey.onGround) return false;
    turkey.hidden = true;
    turkey.hideTimer = 2.4;
    if (sound) sound.hide();
    return true;
  }

  function update(dt, input, speed) {
    turkey.runCycle += dt * (turkey.dashing ? 26 : 15);
    if (turkey.hurtTimer > 0) turkey.hurtTimer -= dt;
    if (turkey.gobbleTimer > 0) turkey.gobbleTimer -= dt;
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

    if (turkey.hidden) {
      turkey.hideTimer -= dt;
      if (turkey.hideTimer <= 0) turkey.hidden = false;
      return;
    }
    if (turkey.slideTimer > 0) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (turkey.dashTimer > 0) {
      turkey.dashTimer -= dt;
      if (turkey.dashTimer <= 0) turkey.dashing = false;
    }

    // Free left/right shuffling inside a pocket of the screen.
    if (input.moveLeft()) turkey.x = Math.max(90, turkey.x - 260 * dt);
    if (input.moveRight()) turkey.x = Math.min(520, turkey.x + 260 * dt);

    // Gravity and landing.
    turkey.vy += 2100 * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }

  function hurt() {
    turkey.hurtTimer = 0.9;
    turkey.gobbleTimer = 0.9;
  }

  // Bounding box used by collision checks; smaller while sliding or hiding.
  function bounds() {
    if (turkey.hidden) return { x: turkey.x, y: turkey.y, w: 10, h: 10 };
    if (turkey.sliding) return { x: turkey.x - 30, y: turkey.y - 34, w: 76, h: 34 };
    return { x: turkey.x - 30, y: turkey.y - 66, w: 72, h: 66 };
  }

  function draw(ctx) {
    if (turkey.hidden) return; // tucked inside the haystack — invisible on purpose
    const bob = turkey.onGround ? Math.sin(turkey.runCycle) * 3 : 0;
    const y = turkey.y + bob;
    const blink = turkey.hurtTimer > 0 && Math.floor(turkey.hurtTimer * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    ctx.save();
    ctx.translate(turkey.x, y);
    if (turkey.sliding) ctx.scale(1.25, 0.62);

    // Fanned tail feathers.
    const tailColors = [PALETTE.tailA, PALETTE.tailB, PALETTE.tailC, PALETTE.tailB, PALETTE.tailA];
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.34 - 0.5);
      ctx.fillStyle = tailColors[i + 2];
      ctx.beginPath();
      ctx.ellipse(-38, -34, 10, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath();
      ctx.ellipse(-38, -56, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Plump body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -28, 36, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(-4, -26, 22, 16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Wing feather lines.
    ctx.strokeStyle = PALETTE.turkeyDark;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-18, -34 + i * 7);
      ctx.lineTo(2, -30 + i * 7);
      ctx.stroke();
    }

    // Legs, mid-stride.
    const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 10 : 8;
    ctx.strokeStyle = '#f2a541';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-12 + legSwing, 0);
    ctx.moveTo(12, -4);
    ctx.lineTo(12 - legSwing, 0);
    ctx.stroke();

    // Head, beak and wattle.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(30, -58, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(42, -62);
    ctx.lineTo(58, -56);
    ctx.lineTo(42, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(40, -46, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Wide panicked eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(34, -62, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(36, -62, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // "GOBBLE!" burst when hurt or startled.
    if (turkey.gobbleTimer > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('GOBBLE!', 44, -84);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  return { state: turkey, jump, slide, dash, hide, update, hurt, bounds, draw };
}
