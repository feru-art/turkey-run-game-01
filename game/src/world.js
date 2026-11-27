// Stage layouts: obstacles, ovens, carving knives, corn and exit gates.

import { VIEW } from './config.js';

function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const ARENA = { left: 24, top: VIEW.hudHeight + 16, right: VIEW.width - 24, bottom: VIEW.height - 24 };

export function arenaBounds() {
  return ARENA;
}

function fence(x, y, w, h) {
  return { x, y, w, h, kind: 'fence' };
}
function crate(x, y) {
  return { x, y, w: 52, h: 52, kind: 'crate' };
}
function counter(x, y, w) {
  return { x, y, w, h: 34, kind: 'counter' };
}
function oven(x, y) {
  return { x, y, w: 64, h: 54 };
}
function knifePatrol(x1, y1, x2, y2, speed, phase) {
  return { x1, y1, x2, y2, speed, phase, x: x1, y: y1, spin: 0 };
}
function cornAt(x, y) {
  return { x, y, taken: false, bob: 0 };
}

export function buildStage(stageIndex, seed) {
  const rng = makeRng(seed + stageIndex * 7919);
  const gate = { x: ARENA.right - 46, y: 300, w: 40, h: 110, open: false };
  const turkeyStart = { x: 90, y: 330 };
  const farmerStart = { x: 820, y: 140 };

  if (stageIndex === 0) {
    return {
      gate,
      turkeyStart,
      farmerStart,
      patrol: [
        { x: 820, y: 140 },
        { x: 500, y: 180 },
        { x: 300, y: 420 },
        { x: 700, y: 470 },
      ],
      obstacles: [
        fence(220, 180, 150, 18),
        fence(560, 300, 18, 150),
        fence(300, 470, 180, 18),
        crate(700, 210),
        crate(160, 430),
      ],
      ovens: [oven(430, 380)],
      knives: [knifePatrol(380, 130, 640, 130, 0.5, 0)],
      corn: [cornAt(180, 150), cornAt(480, 260), cornAt(760, 420), cornAt(330, 540), cornAt(860, 300)],
      decorSeed: Math.floor(rng() * 100000),
    };
  }

  if (stageIndex === 1) {
    return {
      gate,
      turkeyStart,
      farmerStart,
      patrol: [
        { x: 820, y: 140 },
        { x: 620, y: 480 },
        { x: 260, y: 200 },
        { x: 480, y: 330 },
      ],
      obstacles: [
        crate(300, 170),
        crate(352, 170),
        crate(560, 380),
        crate(612, 380),
        fence(150, 320, 18, 160),
        fence(720, 180, 150, 18),
      ],
      ovens: [oven(460, 140), oven(240, 480)],
      knives: [
        knifePatrol(200, 260, 520, 260, 0.65, 0.3),
        knifePatrol(760, 240, 760, 500, 0.55, 0.7),
      ],
      corn: [
        cornAt(140, 140),
        cornAt(500, 320),
        cornAt(850, 460),
        cornAt(420, 530),
        cornAt(680, 140),
        cornAt(240, 380),
      ],
      decorSeed: Math.floor(rng() * 100000),
    };
  }

  return {
    gate,
    turkeyStart,
    farmerStart,
    patrol: [
      { x: 820, y: 140 },
      { x: 480, y: 160 },
      { x: 200, y: 470 },
      { x: 660, y: 430 },
      { x: 480, y: 320 },
    ],
    obstacles: [
      counter(240, 220, 200),
      counter(560, 220, 200),
      counter(240, 420, 200),
      counter(560, 420, 200),
      crate(462, 300),
    ],
    ovens: [oven(120, 150), oven(820, 470), oven(462, 130)],
    knives: [
      knifePatrol(160, 320, 800, 320, 0.8, 0.1),
      knifePatrol(480, 180, 480, 520, 0.7, 0.6),
    ],
    corn: [
      cornAt(150, 280),
      cornAt(810, 220),
      cornAt(480, 250),
      cornAt(300, 520),
      cornAt(660, 520),
      cornAt(860, 340),
      cornAt(120, 500),
    ],
    decorSeed: Math.floor(rng() * 100000),
  };
}

export function updateKnives(stage, elapsed) {
  for (const knife of stage.knives) {
    const wave = 0.5 + 0.5 * Math.sin(elapsed * knife.speed * Math.PI * 2 + knife.phase * Math.PI * 2);
    knife.x = knife.x1 + (knife.x2 - knife.x1) * wave;
    knife.y = knife.y1 + (knife.y2 - knife.y1) * wave;
    knife.spin += 0.16;
  }
}

export function collidesWithObstacles(stage, x, y, radius) {
  for (const block of stage.obstacles) {
    const nearX = Math.max(block.x, Math.min(x, block.x + block.w));
    const nearY = Math.max(block.y, Math.min(y, block.y + block.h));
    if (Math.hypot(x - nearX, y - nearY) < radius) return true;
  }
  for (const box of stage.ovens) {
    const nearX = Math.max(box.x, Math.min(x, box.x + box.w));
    const nearY = Math.max(box.y, Math.min(y, box.y + box.h));
    if (Math.hypot(x - nearX, y - nearY) < radius) return true;
  }
  return false;
}

export function clampToArena(actor, radius) {
  actor.x = Math.max(ARENA.left + radius, Math.min(ARENA.right - radius, actor.x));
  actor.y = Math.max(ARENA.top + radius, Math.min(ARENA.bottom - radius, actor.y));
}
