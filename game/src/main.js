// Gobble Dash game loop: screens, stages, scoring and win/lose flow.

import { HAZARD, SCORE, STAGE_GOALS, TURKEY } from './config.js';
import { consumeFlags, createInput, readMoveVector } from './input.js';
import { createAudio } from './audio.js';
import { buildStage, updateKnives } from './world.js';
import { createFarmer, createTurkey, hurtTurkey, updateFarmer, updateTurkey } from './actors.js';
import { drawEndScreen, drawTitleScreen, drawWorld, pointInButton } from './render.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') || 7);

const state = {
  screen: 'title',
  paused: false,
  escaped: false,
  score: 0,
  distanceMeters: 0,
  stageIndex: 0,
  stageName: STAGE_GOALS[0].name,
  cornGot: 0,
  cornNeeded: STAGE_GOALS[0].cornNeeded,
  feathers: TURKEY.feathers,
  stamina: TURKEY.staminaMax,
  spotted: false,
  muted: false,
  message: '',
  messageLeft: 0,
  turkey: null,
  farmer: null,
  mouseX: 480,
  mouseY: 300,
  dashTrail: [],
  hitStars: 0,
};

let stage = null;
let elapsed = 0;
let lastStamp = 0;
let activeButton = null;
let mouseWasDown = false;
let gateAnnounced = false;

function showMessage(text, seconds = 2.2) {
  state.message = text;
  state.messageLeft = seconds;
}

function loadStage(stageIndex, keepTurkey) {
  state.stageIndex = stageIndex;
  state.stageName = STAGE_GOALS[stageIndex].name;
  state.cornNeeded = STAGE_GOALS[stageIndex].cornNeeded;
  state.cornGot = 0;
  gateAnnounced = false;
  stage = buildStage(stageIndex, seed);
  if (!keepTurkey || !state.turkey) state.turkey = createTurkey(stage.turkeyStart);
  state.turkey.x = stage.turkeyStart.x;
  state.turkey.y = stage.turkeyStart.y;
  state.farmer = createFarmer(stage.farmerStart, stage.patrol, STAGE_GOALS[stageIndex].farmerSpeedBonus);
  updateKnives(stage, 1.2);
}

function startRun() {
  state.score = 0;
  state.distanceMeters = 0;
  state.escaped = false;
  state.paused = false;
  state.screen = 'play';
  loadStage(0, false);
  showMessage('Run, turkey, run! Grab corn to open the gate.');
}

function finishRun(escaped) {
  state.escaped = escaped;
  state.screen = 'end';
  if (escaped) {
    state.score += SCORE.escapeBonus;
    audio.escapedJingle();
  } else {
    audio.caughtJingle();
  }
}

function syncHud() {
  state.feathers = state.turkey.feathers;
  state.stamina = state.turkey.stamina;
  state.distanceMeters = state.turkey.distancePx / 28;
  state.mouseX = input.mouseX;
  state.mouseY = input.mouseY;
}

function applyHurt(fromX, fromY, reason) {
  if (!hurtTurkey(state.turkey, fromX, fromY)) return;
  audio.hurtThud();
  state.hitStars = 0.6;
  if (state.turkey.feathers <= 0) {
    finishRun(false);
  } else {
    showMessage(reason);
  }
}

function updatePlay(dt) {
  elapsed += dt;
  const move = readMoveVector(input);
  const flags = consumeFlags(input);
  if (flags.mute) state.muted = audio.toggleMute();
  if (flags.pause) state.paused = !state.paused;
  if (state.paused) return;

  const dashTarget = { x: input.mouseX, y: input.mouseY };
  const dashWanted = flags.dash || input.mouseDown;
  updateTurkey(stage, state.turkey, move, dashWanted, dashTarget, dt);
  if (state.turkey.dashed) {
    audio.dashWhoosh();
    state.dashTrail.push({ x: state.turkey.x, y: state.turkey.y, left: 0.35 });
  }
  for (const puff of state.dashTrail) puff.left -= dt;
  state.dashTrail = state.dashTrail.filter((puff) => puff.left > 0);
  if (state.hitStars > 0) state.hitStars -= dt;

  const wasSpotted = state.spotted;
  const farmerResult = updateFarmer(stage, state.farmer, state.turkey, dt);
  state.spotted = farmerResult.sees;
  if (state.spotted && !wasSpotted) {
    audio.spottedSting();
    showMessage('Spotted! Break line of sight!', 1.4);
  }
  if (farmerResult.caught) {
    applyHurt(state.farmer.x, state.farmer.y, 'The farmer grabbed a feather!');
    state.farmer.x = stage.farmerStart.x;
    state.farmer.y = stage.farmerStart.y;
    state.farmer.mode = 'patrol';
  }

  updateKnives(stage, elapsed);
  for (const knife of stage.knives) {
    const gap = Math.hypot(state.turkey.x - knife.x, state.turkey.y - knife.y);
    if (gap < HAZARD.knifeRadius + TURKEY.radius - 4) {
      applyHurt(knife.x, knife.y, 'Ouch — carving knife!');
    }
  }

  let nearOven = false;
  for (const box of stage.ovens) {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    if (Math.hypot(state.turkey.x - cx, state.turkey.y - cy) < HAZARD.ovenHeatRadius) nearOven = true;
  }
  if (nearOven) {
    state.turkey.heatLeft += dt;
    if (state.turkey.heatLeft >= HAZARD.ovenTickSeconds) {
      state.turkey.heatLeft = 0;
      applyHurt(state.turkey.x + 1, state.turkey.y, 'Too hot by the oven!');
    }
  } else {
    state.turkey.heatLeft = 0;
  }

  for (const corn of stage.corn) {
    if (corn.taken) continue;
    if (Math.hypot(state.turkey.x - corn.x, state.turkey.y - corn.y) < 30) {
      corn.taken = true;
      state.cornGot += 1;
      state.score += SCORE.corn;
      state.turkey.stamina = Math.min(TURKEY.staminaMax, state.turkey.stamina + 22);
      audio.gobble();
      showMessage(`Corn ${state.cornGot}/${state.cornNeeded} — keep running!`, 1.1);
      if (state.cornGot >= state.cornNeeded && !gateAnnounced) {
        gateAnnounced = true;
        stage.gate.open = true;
        audio.gateOpen();
        showMessage('Gate open — escape to the right!');
      }
    }
  }

  const gate = stage.gate;
  const atGate =
    state.turkey.x > gate.x - 6 &&
    state.turkey.y > gate.y - gate.h / 2 &&
    state.turkey.y < gate.y + gate.h / 2;
  if (atGate && gate.open) {
    state.score += SCORE.stageClear;
    if (state.stageIndex >= STAGE_GOALS.length - 1) {
      finishRun(true);
    } else {
      loadStage(state.stageIndex + 1, true);
      showMessage(`Stage ${state.stageIndex + 1}: ${state.stageName}. Faster farmer!`);
    }
  }

  if (state.messageLeft > 0) {
    state.messageLeft -= dt;
    if (state.messageLeft <= 0) state.message = '';
  }
  syncHud();
}

function handleButtons() {
  const clicked = input.mouseDown && !mouseWasDown;
  mouseWasDown = input.mouseDown;
  const flags = consumeFlags(input);
  if (flags.mute) state.muted = audio.toggleMute();
  if (input.anyGesture) audio.unlock();

  if (state.screen === 'title') {
    if (flags.start || (clicked && pointInButton(activeButton, input.mouseX, input.mouseY))) startRun();
  } else if (state.screen === 'end') {
    if (flags.restart || flags.start || (clicked && pointInButton(activeButton, input.mouseX, input.mouseY))) {
      startRun();
    }
  }
}

function drawFrame() {
  if (state.screen === 'title') {
    activeButton = drawTitleScreen(ctx, elapsed);
  } else if (state.screen === 'end') {
    activeButton = drawEndScreen(ctx, state, elapsed);
  } else {
    drawWorld(ctx, state, stage, elapsed);
    if (state.paused) {
      ctx.fillStyle = 'rgba(58,29,8,0.6)';
      ctx.fillRect(0, 0, 960, 600);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — press P to run again', 480, 310);
    }
    activeButton = null;
  }
}

function frame(stamp) {
  const dt = Math.min(0.05, lastStamp ? (stamp - lastStamp) / 1000 : 0.016);
  lastStamp = stamp;
  if (shotMode) {
    drawFrame();
    return;
  }
  if (state.screen === 'play') {
    updatePlay(dt);
  } else {
    elapsed += dt;
    handleButtons();
  }
  drawFrame();
  requestAnimationFrame(frame);
}

function setupShot() {
  elapsed = 2.5;
  if (shotMode === 'title') {
    state.screen = 'title';
    return;
  }
  if (shotMode === 'end') {
    startRun();
    loadStage(2, true);
    state.score = 685;
    state.turkey.distancePx = 28 * 412;
    state.escaped = true;
    state.screen = 'end';
    syncHud();
    return;
  }
  startRun();
  if (shotMode === 'cover') {
    loadStage(2, true);
    state.turkey.x = 425;
    state.turkey.y = 378;
    state.turkey.facing = 0.2;
    state.turkey.distancePx = 28 * 286;
    state.farmer.x = 315;
    state.farmer.y = 345;
    state.farmer.facing = 0.25;
    state.farmer.mode = 'chase';
    state.farmer.alertFlash = 0.6;
    state.spotted = true;
    state.cornGot = 4;
    state.score = 430;
    state.mouseX = 520;
    state.mouseY = 362;
    state.dashTrail = [
      { x: 388, y: 384, left: 0.3 },
      { x: 404, y: 381, left: 0.2 },
    ];
    showMessage('Spotted! Break line of sight!', 99);
  } else {
    state.turkey.x = 360;
    state.turkey.y = 320;
    state.turkey.facing = 0.1;
    state.turkey.distancePx = 28 * 118;
    state.farmer.x = 560;
    state.farmer.y = 220;
    state.farmer.facing = 2.4;
    state.farmer.mode = 'search';
    state.cornGot = 2;
    state.score = 165;
    state.mouseX = 440;
    state.mouseY = 300;
    showMessage('Grab corn to open the gate!', 99);
  }
  updateKnives(stage, elapsed);
  syncHud();
  state.mouseX = shotMode === 'cover' ? 520 : 440;
  state.mouseY = shotMode === 'cover' ? 362 : 300;
}

if (shotMode) {
  setupShot();
  drawFrame();
} else {
  requestAnimationFrame(frame);
}
