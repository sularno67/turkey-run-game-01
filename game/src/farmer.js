// The farmer: the chaser. He starts behind the turkey and closes in whenever
// the turkey stumbles; a clean run pushes him back. He has three moods —
// CHASE (running after the bird), SEARCH (poking haystacks when the turkey
// hides) and CORNER (a sprint when the gap gets small) — and he draws himself
// with straw hat, apron and pitchfork, all canvas shapes.

import { GROUND_Y, PALETTE } from './config.js';

export function createFarmer() {
  const farmer = {
    gap: 210, // pixels behind the turkey; 0 means caught
    mood: 'CHASE',
    moodTimer: 0,
    runCycle: 0,
    searchX: 0,
    shoutTimer: 0,
    shout: '',
  };

  function update(dt, turkeyX, turkeyHidden, stumbling) {
    farmer.runCycle += dt * 16;
    if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
    if (farmer.moodTimer > 0) farmer.moodTimer -= dt;

    if (turkeyHidden && farmer.mood !== 'SEARCH') {
      farmer.mood = 'SEARCH';
      farmer.moodTimer = 2.4;
      farmer.shout = 'Where\'d that bird go?!';
      farmer.shoutTimer = 2.0;
    }
    if (farmer.mood === 'SEARCH') {
      // He paces back and forth, poking hay — and loses ground.
      farmer.gap = Math.min(320, farmer.gap + 26 * dt);
      if (farmer.moodTimer <= 0) {
        farmer.mood = 'CHASE';
        farmer.shout = 'THERE you are!';
        farmer.shoutTimer = 1.2;
      }
      return;
    }

    // Chase: stumbling pulls him closer, clean running pushes him back.
    if (stumbling) farmer.gap -= 90 * dt;
    else farmer.gap += 14 * dt;
    farmer.gap = Math.max(0, Math.min(340, farmer.gap));

    if (farmer.gap < 90 && farmer.mood !== 'CORNER') {
      farmer.mood = 'CORNER';
      farmer.shout = 'GOTCHA, DINNER!';
      farmer.shoutTimer = 1.4;
    } else if (farmer.gap >= 130 && farmer.mood === 'CORNER') {
      farmer.mood = 'CHASE';
    }
    if (farmer.mood === 'CORNER') farmer.gap -= 34 * dt;
  }

  // Called when the turkey is hit: the farmer lunges a big step closer.
  function lunge(amount) {
    farmer.gap = Math.max(0, farmer.gap - amount);
    farmer.shout = 'Come back here!';
    farmer.shoutTimer = 1.2;
  }

  function rewardEscape(amount) {
    farmer.gap = Math.min(340, farmer.gap + amount);
  }

  function draw(ctx, turkeyX) {
    const x = turkeyX - farmer.gap;
    const y = GROUND_Y;
    const legSwing = Math.sin(farmer.runCycle) * 12;
    const lean = farmer.mood === 'CORNER' ? 0.18 : 0.08;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);

    // Legs and boots.
    ctx.strokeStyle = '#2d2d2d';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-18, -78, 36, 48);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-20, -96, 40, 24);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-4, -96, 8, 44); // braces

    // Head and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(4, -110, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(4, -120, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -138, 28, 20);
    // Angry moustache and brows.
    ctx.fillStyle = '#5b3a1a';
    ctx.fillRect(-4, -104, 18, 4);
    ctx.fillRect(-2, -118, 7, 3);
    ctx.fillRect(10, -118, 7, 3);

    // Pitchfork, held high.
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(20, -70);
    ctx.lineTo(34, -140);
    ctx.stroke();
    ctx.strokeStyle = '#c0c8ce';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(34 + i * 7, -140);
      ctx.lineTo(34 + i * 7, -156);
      ctx.stroke();
    }

    // Shout bubble.
    if (farmer.shoutTimer > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#2b1a0e';
      ctx.lineWidth = 2;
      const w = ctx.measureText(farmer.shout).width + 18;
      ctx.beginPath();
      ctx.roundRect(-10, -196, w, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1a0e';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(farmer.shout, -1, -175);
    }
    ctx.restore();
  }

  return { state: farmer, update, lunge, rewardEscape, draw };
}
