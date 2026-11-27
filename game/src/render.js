// Canvas drawing: autumn farmyard, turkey, farmer, hazards, HUD, screens.

import { PALETTE, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop(ctx, stageIndex, elapsed) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = stageIndex === 2 ? '#e9c98f' : PALETTE.ground;
  ctx.fillRect(16, VIEW.hudHeight + 8, VIEW.width - 32, VIEW.height - VIEW.hudHeight - 24);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 4;
  ctx.strokeRect(16, VIEW.hudHeight + 8, VIEW.width - 32, VIEW.height - VIEW.hudHeight - 24);
  ctx.fillStyle = 'rgba(122,74,33,0.18)';
  for (let i = 0; i < 26; i += 1) {
    const x = 40 + ((i * 137) % 880);
    const y = 100 + ((i * 89) % 440);
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 5, (i % 5) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.leaf;
  for (let i = 0; i < 12; i += 1) {
    const x = 30 + ((i * 173 + Math.floor(elapsed * 14)) % 900);
    const y = 84 + ((i * 61) % 480);
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 3.5, i, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObstacle(ctx, block) {
  if (block.kind === 'fence') {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(block.x, block.y, block.w, block.h);
    ctx.fillStyle = '#96622e';
    const horizontal = block.w > block.h;
    const posts = Math.max(2, Math.floor((horizontal ? block.w : block.h) / 26));
    for (let i = 0; i <= posts; i += 1) {
      if (horizontal) ctx.fillRect(block.x + i * 26, block.y - 3, 6, block.h + 6);
      else ctx.fillRect(block.x - 3, block.y + i * 26, block.w + 6, 6);
    }
  } else if (block.kind === 'counter') {
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, block.x, block.y, block.w, block.h, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(block.x + 6, block.y + 5, block.w - 12, 8);
  } else {
    ctx.fillStyle = '#b07a35';
    roundRect(ctx, block.x, block.y, block.w, block.h, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.strokeRect(block.x + 5, block.y + 5, block.w - 10, block.h - 10);
    ctx.beginPath();
    ctx.moveTo(block.x + 5, block.y + 5);
    ctx.lineTo(block.x + block.w - 5, block.y + block.h - 5);
    ctx.stroke();
  }
}

function drawOven(ctx, box, elapsed) {
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
  glow.addColorStop(0, 'rgba(255,123,28,0.4)');
  glow.addColorStop(1, 'rgba(255,123,28,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 80, cy - 80, 160, 160);
  ctx.fillStyle = PALETTE.ovenIron;
  roundRect(ctx, box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2e35';
  roundRect(ctx, box.x + 10, box.y + 14, box.w - 20, box.h - 24, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.flame;
  for (let i = 0; i < 3; i += 1) {
    const fx = box.x + 18 + i * 14;
    const fh = 12 + Math.sin(elapsed * 9 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(fx, box.y + box.h - 12);
    ctx.quadraticCurveTo(fx + 5, box.y + box.h - 12 - fh, fx + 10, box.y + box.h - 12);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', cx, box.y + 12);
}

function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.spin);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(0, -9, 20, -3);
  ctx.quadraticCurveTo(6, 5, -18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d8a99';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(-26, -3, 10, 6);
  ctx.restore();
  ctx.strokeStyle = 'rgba(193,39,45,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(knife.x, knife.y, 24, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCorn(ctx, corn, elapsed) {
  if (corn.taken) return;
  const bob = Math.sin(elapsed * 3 + corn.x * 0.05) * 3;
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.fillStyle = '#6a9a3f';
  ctx.beginPath();
  ctx.ellipse(-6, 8, 5, 10, 0.5, 0, Math.PI * 2);
  ctx.ellipse(6, 8, 5, 10, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9930a';
  ctx.lineWidth = 1.4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -11);
    ctx.lineTo(i * 5, 11);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGate(ctx, gate, stageIndex) {
  ctx.fillStyle = gate.open ? '#5f9e3e' : '#8c4a1f';
  roundRect(ctx, gate.x, gate.y - gate.h / 2, gate.w, gate.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(gate.x + gate.w / 2, gate.y);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(gate.open ? 'ESCAPE GATE' : 'LOCKED', 0, 5);
  ctx.restore();
  if (gate.open) {
    ctx.fillStyle = 'rgba(255,243,214,0.85)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(stageIndex === 2 ? 'FREEDOM!' : 'NEXT STAGE', gate.x + gate.w / 2, gate.y - gate.h / 2 - 10);
  }
}

export function drawTurkey(ctx, turkey, elapsed) {
  const blink = turkey.graceLeft > 0 && Math.floor(elapsed * 12) % 2 === 0;
  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  ctx.globalAlpha = blink ? 0.45 : 1;
  ctx.rotate(turkey.facing);
  // Tail fan.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(Math.PI + i * 0.34);
    ctx.fillStyle = i % 2 === 0 ? '#8a4b1d' : '#b06a28';
    ctx.beginPath();
    ctx.ellipse(20, 0, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a05c24';
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c07a33';
  ctx.beginPath();
  ctx.ellipse(2, 2, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle.
  ctx.fillStyle = '#7d9bb3';
  ctx.beginPath();
  ctx.arc(17, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a41f';
  ctx.beginPath();
  ctx.moveTo(23, -3);
  ctx.lineTo(31, 0);
  ctx.lineTo(23, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.danger;
  ctx.beginPath();
  ctx.ellipse(20, 6, 3, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(19, -3, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(19.8, -3, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, elapsed) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  // Sight cone.
  ctx.save();
  ctx.rotate(farmer.facing);
  ctx.fillStyle = farmer.mode === 'chase' ? 'rgba(193,39,45,0.09)' : 'rgba(255,210,63,0.08)';
  if (farmer.showCone === false) ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 250, -0.85, 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.rotate(farmer.facing);
  // Overalls body.
  ctx.fillStyle = '#3f5f8a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.beginPath();
  ctx.ellipse(-4, 0, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f5f8a';
  ctx.fillRect(2, -11, 8, 22);
  // Head and straw hat.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath();
  ctx.arc(16, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(13, 0, 11, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a53a';
  ctx.beginPath();
  ctx.arc(13, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath();
  ctx.arc(19, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Net.
  ctx.strokeStyle = '#5d3a17';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, 12);
  ctx.lineTo(28, 20);
  ctx.stroke();
  ctx.strokeStyle = '#d9d9d9';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(33, 22, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  if (farmer.alertFlash > 0 || farmer.mode === 'chase') {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', farmer.x, farmer.y - 30);
  } else if (farmer.mode === 'search') {
    ctx.fillStyle = '#b85c1e';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', farmer.x, farmer.y - 30);
  }
}

function drawFeatherIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.fillStyle = filled ? '#b06a28' : 'rgba(90,60,30,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.lineTo(0, -11);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  ctx.fillStyle = '#4a2408';
  ctx.fillRect(0, 0, VIEW.width, VIEW.hudHeight);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 18, 34);
  ctx.fillText(`Distance ${Math.floor(state.distanceMeters)} m`, 190, 34);
  ctx.fillText(`Stage ${state.stageIndex + 1}: ${state.stageName}`, 430, 34);
  ctx.fillText(`Corn ${state.cornGot}/${state.cornNeeded}`, 700, 34);
  for (let i = 0; i < 3; i += 1) {
    drawFeatherIcon(ctx, 862 + i * 30, 27, i < state.feathers);
  }
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.fillRect(18, 42, 180, 7);
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(18, 42, 180 * Math.max(0, Math.min(1, state.stamina / 100)), 7);
  if (state.spotted) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('SPOTTED!', 430, 50);
  }
  if (state.muted) {
    ctx.fillStyle = '#f3cf8a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('MUTED (M)', 800, 50);
  }
}

export function drawWorld(ctx, state, stage, elapsed) {
  drawBackdrop(ctx, state.stageIndex, elapsed);
  for (const block of stage.obstacles) drawObstacle(ctx, block);
  for (const box of stage.ovens) drawOven(ctx, box, elapsed);
  for (const corn of stage.corn) drawCorn(ctx, corn, elapsed);
  drawGate(ctx, stage.gate, state.stageIndex);
  for (const knife of stage.knives) drawKnife(ctx, knife);
  // Dash trail puffs left behind the turkey.
  for (const puff of state.dashTrail || []) {
    ctx.fillStyle = 'rgba(255,243,214,0.55)';
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, 10 + (0.35 - puff.left) * 22, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTurkey(ctx, state.turkey, elapsed);
  drawFarmer(ctx, state.farmer, elapsed);
  // Mouse dash target: click dashes the turkey toward this ring.
  ctx.strokeStyle = '#3a1d08';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(state.mouseX, state.mouseY, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(state.mouseX - 16, state.mouseY);
  ctx.lineTo(state.mouseX + 16, state.mouseY);
  ctx.moveTo(state.mouseX, state.mouseY - 16);
  ctx.lineTo(state.mouseX, state.mouseY + 16);
  ctx.stroke();
  if (state.hitStars > 0) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('* * *', state.turkey.x, state.turkey.y - 34);
  }
  if (state.message) {
    ctx.fillStyle = 'rgba(58,29,8,0.82)';
    roundRect(ctx, 280, 86, 400, 42, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, 480, 114);
  }
  drawHud(ctx, state);
}

function drawButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#5f9e3e';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  return { x, y, w, h };
}

export function drawTitleScreen(ctx, elapsed) {
  drawBackdrop(ctx, 0, elapsed);
  ctx.fillStyle = 'rgba(58,29,8,0.78)';
  roundRect(ctx, 150, 70, 660, 430, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', 480, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Thanksgiving Breakout', 480, 188);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('You are the turkey. Dinner is at six — be somewhere else.', 480, 230);
  ctx.fillText('Dodge the farmer, the ovens and the carving knives.', 480, 258);
  ctx.fillText('Grab corn to open each escape gate: Farmyard, Barn, Kitchen.', 480, 286);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('WASD / Arrows: run    Click / Shift: dash    P: pause', 480, 330);
  drawTurkey(ctx, { x: 330, y: 385, facing: 0, graceLeft: 0 }, elapsed);
  drawFarmer(ctx, { x: 620, y: 385, facing: Math.PI, mode: 'patrol', alertFlash: 0, showCone: false }, elapsed);
  return drawButton(ctx, 380, 425, 200, 54, 'START RUN');
}

export function drawEndScreen(ctx, state, elapsed) {
  drawBackdrop(ctx, state.stageIndex, elapsed);
  ctx.fillStyle = 'rgba(58,29,8,0.82)';
  roundRect(ctx, 180, 110, 600, 380, 18);
  ctx.fill();
  ctx.strokeStyle = state.escaped ? '#8fd45e' : PALETTE.danger;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = state.escaped ? '#b8f28a' : '#ffb3ab';
  ctx.font = 'bold 50px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.escaped ? 'ESCAPED!' : 'CAUGHT!', 480, 190);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '21px Georgia, serif';
  ctx.fillText(
    state.escaped ? 'The turkey lives to gobble another day.' : 'The farmer wins this Thanksgiving.',
    480,
    232,
  );
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`Final score: ${state.score}`, 480, 290);
  ctx.fillText(`Distance escaped: ${Math.floor(state.distanceMeters)} m`, 480, 328);
  ctx.fillText(`Stage reached: ${state.stageIndex + 1} (${state.stageName})`, 480, 366);
  drawTurkey(ctx, { x: 480, y: 415, facing: state.escaped ? -0.4 : 2.6, graceLeft: 0 }, elapsed);
  return drawButton(ctx, 380, 445, 200, 54, 'RUN AGAIN');
}

export function pointInButton(button, x, y) {
  return button && x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}
