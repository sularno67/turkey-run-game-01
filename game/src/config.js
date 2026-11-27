// Gobble Dash configuration: one place for every tuning number, stage and colour.
// The turkey must run ESCAPE_DISTANCE metres to reach the forest and be free.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 568;
export const ESCAPE_DISTANCE = 1800;
export const START_LIVES = 3;
export const CORN_POINTS = 25;
export const STAGE_BONUS = 250;

// Metres per second the world scrolls at, before stage speed and dash.
export const BASE_SPEED = 300;

export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    to: 600,
    speed: 300,
    spawnEvery: 1.15,
    sky: '#f7b267',
    skyTop: '#e07a4f',
    ground: '#8a5a2b',
    grass: '#7da23c',
    label: 'Stage 1 of 3 — the farmyard',
  },
  {
    name: 'THE BARN',
    from: 600,
    to: 1200,
    speed: 360,
    spawnEvery: 0.95,
    sky: '#c96f3b',
    skyTop: '#7a3b2e',
    ground: '#6b4423',
    grass: '#a8873a',
    label: 'Stage 2 of 3 — through the barn',
  },
  {
    name: 'THE KITCHEN',
    from: 1200,
    to: 1800,
    speed: 425,
    spawnEvery: 0.8,
    sky: '#8d4a2f',
    skyTop: '#4a2430',
    ground: '#5d3a24',
    grass: '#c98f4e',
    label: 'Stage 3 of 3 — the kitchen! The oven is here!',
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyDark: '#6b3f1d',
  turkeyWing: '#a06a33',
  turkeyHead: '#d98e73',
  turkeyBeak: '#f2a541',
  turkeyWattle: '#c0392b',
  tailA: '#b3541e',
  tailB: '#e67e22',
  tailC: '#f4d03f',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b5a7a',
  farmerHat: '#e8d27a',
  farmerSkin: '#e8b88a',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#5b2d1a',
  ovenBody: '#3a3f4a',
  ovenGlow: '#ff7b2f',
  corn: '#f7d154',
  hay: '#e8c85a',
  hayDark: '#c9a83c',
  hudPanel: 'rgba(43, 26, 14, 0.82)',
  cream: '#fff3d6',
  danger: '#e74c3c',
  good: '#7bc950',
};

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexForDistance(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}
