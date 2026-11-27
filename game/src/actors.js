// Turkey movement and the farmer who patrols, searches and chases.

import { FARMER, TURKEY } from './config.js';
import { clampToArena, collidesWithObstacles } from './world.js';

export function createTurkey(start) {
  return {
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    facing: 0,
    feathers: TURKEY.feathers,
    stamina: TURKEY.staminaMax,
    dashLeft: 0,
    dashDirX: 1,
    dashDirY: 0,
    graceLeft: 0,
    heatLeft: 0,
    distancePx: 0,
    waddle: 0,
  };
}

export function createFarmer(start, patrol, speedBonus) {
  return {
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    facing: Math.PI,
    mode: 'patrol',
    patrol,
    patrolIndex: 0,
    lastSeenX: start.x,
    lastSeenY: start.y,
    unseenFor: 99,
    speedBonus,
    stepPhase: 0,
    alertFlash: 0,
  };
}

function moveActor(stage, actor, dx, dy, radius) {
  const tryX = actor.x + dx;
  if (!collidesWithObstacles(stage, tryX, actor.y, radius)) actor.x = tryX;
  const tryY = actor.y + dy;
  if (!collidesWithObstacles(stage, actor.x, tryY, radius)) actor.y = tryY;
  clampToArena(actor, radius);
}

export function updateTurkey(stage, turkey, move, dashWanted, dashTarget, dt) {
  turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);
  if (turkey.graceLeft > 0) turkey.graceLeft -= dt;

  if (dashWanted && turkey.dashLeft <= 0 && turkey.stamina >= TURKEY.dashCost) {
    let dirX = move.x;
    let dirY = move.y;
    if (dirX === 0 && dirY === 0) {
      dirX = dashTarget.x - turkey.x;
      dirY = dashTarget.y - turkey.y;
      const len = Math.hypot(dirX, dirY) || 1;
      dirX /= len;
      dirY /= len;
    }
    turkey.dashDirX = dirX;
    turkey.dashDirY = dirY;
    turkey.dashLeft = TURKEY.dashSeconds;
    turkey.stamina -= TURKEY.dashCost;
    turkey.dashed = true;
  } else {
    turkey.dashed = false;
  }

  let speedX;
  let speedY;
  if (turkey.dashLeft > 0) {
    turkey.dashLeft -= dt;
    speedX = turkey.dashDirX * TURKEY.dashSpeed;
    speedY = turkey.dashDirY * TURKEY.dashSpeed;
  } else {
    speedX = move.x * TURKEY.walkSpeed;
    speedY = move.y * TURKEY.walkSpeed;
  }

  const beforeX = turkey.x;
  const beforeY = turkey.y;
  moveActor(stage, turkey, speedX * dt, speedY * dt, TURKEY.radius);
  turkey.distancePx += Math.hypot(turkey.x - beforeX, turkey.y - beforeY);
  if (speedX !== 0 || speedY !== 0) {
    turkey.facing = Math.atan2(speedY, speedX);
    turkey.waddle += dt * 11;
  }
}

function angleGap(a, b) {
  let gap = a - b;
  while (gap > Math.PI) gap -= Math.PI * 2;
  while (gap < -Math.PI) gap += Math.PI * 2;
  return Math.abs(gap);
}

export function farmerSeesTurkey(farmer, turkey) {
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const distance = Math.hypot(dx, dy);
  if (distance > FARMER.sightRange) return false;
  if (distance < 70) return true;
  return angleGap(Math.atan2(dy, dx), farmer.facing) <= FARMER.sightHalfAngle;
}

function steerToward(stage, farmer, targetX, targetY, speed, dt) {
  const dx = targetX - farmer.x;
  const dy = targetY - farmer.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 4) return true;
  farmer.facing = Math.atan2(dy, dx);
  moveActor(stage, farmer, (dx / distance) * speed * dt, (dy / distance) * speed * dt, FARMER.radius);
  farmer.stepPhase += dt * 8;
  return distance < 26;
}

export function updateFarmer(stage, farmer, turkey, dt) {
  const sees = farmerSeesTurkey(farmer, turkey);
  if (sees) {
    if (farmer.mode !== 'chase') farmer.alertFlash = 0.7;
    farmer.mode = 'chase';
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    farmer.unseenFor = 0;
  } else {
    farmer.unseenFor += dt;
    if (farmer.mode === 'chase' && farmer.unseenFor > FARMER.loseSightSeconds) farmer.mode = 'search';
  }
  if (farmer.alertFlash > 0) farmer.alertFlash -= dt;

  if (farmer.mode === 'chase') {
    // Cut the corner: aim a little ahead of the turkey's heading.
    const leadX = turkey.x + Math.cos(turkey.facing) * 42;
    const leadY = turkey.y + Math.sin(turkey.facing) * 42;
    steerToward(stage, farmer, leadX, leadY, FARMER.chaseSpeed + farmer.speedBonus, dt);
  } else if (farmer.mode === 'search') {
    const arrived = steerToward(stage, farmer, farmer.lastSeenX, farmer.lastSeenY, FARMER.searchSpeed + farmer.speedBonus, dt);
    if (arrived) {
      farmer.facing += dt * 2.2;
      if (farmer.unseenFor > FARMER.loseSightSeconds + 2.2) farmer.mode = 'patrol';
    }
  } else {
    const waypoint = farmer.patrol[farmer.patrolIndex % farmer.patrol.length];
    const arrived = steerToward(stage, farmer, waypoint.x, waypoint.y, FARMER.patrolSpeed + farmer.speedBonus, dt);
    if (arrived) farmer.patrolIndex += 1;
  }

  const gap = Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y);
  return { sees, caught: gap < FARMER.catchRange };
}

export function hurtTurkey(turkey, fromX, fromY) {
  if (turkey.graceLeft > 0) return false;
  turkey.feathers -= 1;
  turkey.graceLeft = TURKEY.hurtGraceSeconds;
  const dx = turkey.x - fromX;
  const dy = turkey.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  turkey.x += (dx / len) * 46;
  turkey.y += (dy / len) * 46;
  clampToArena(turkey, TURKEY.radius);
  return true;
}
