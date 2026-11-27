// Shared tuning for Gobble Dash: sizes, speeds, colours, stage goals.

export const VIEW = { width: 960, height: 600, hudHeight: 54 };

export const PALETTE = {
  skyTop: '#ffd98a',
  skyBottom: '#f2a65a',
  ground: '#e8b25c',
  groundDark: '#d99a3f',
  barnRed: '#a63d2a',
  wood: '#7a4a21',
  leaf: '#b85c1e',
  cream: '#fff3d6',
  ink: '#3a1d08',
  danger: '#c1272d',
  corn: '#ffd23f',
  ovenIron: '#4a4a52',
  flame: '#ff7b1c',
};

export const TURKEY = {
  radius: 17,
  walkSpeed: 215,
  dashSpeed: 430,
  dashSeconds: 0.22,
  staminaMax: 100,
  dashCost: 34,
  staminaRegen: 26,
  feathers: 3,
  hurtGraceSeconds: 1.2,
};

export const FARMER = {
  radius: 19,
  patrolSpeed: 95,
  chaseSpeed: 185,
  searchSpeed: 140,
  sightRange: 250,
  sightHalfAngle: 0.85,
  catchRange: 34,
  loseSightSeconds: 2.4,
};

export const HAZARD = {
  ovenHeatRadius: 74,
  ovenTickSeconds: 0.8,
  knifeRadius: 16,
  knifeSpin: 9,
};

export const STAGE_GOALS = [
  { name: 'Farmyard', cornNeeded: 4, farmerSpeedBonus: 0 },
  { name: 'Barn', cornNeeded: 5, farmerSpeedBonus: 14 },
  { name: 'Kitchen', cornNeeded: 6, farmerSpeedBonus: 28 },
];

export const SCORE = { corn: 25, stageClear: 150, escapeBonus: 400 };
