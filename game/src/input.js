// Keyboard and mouse state for Gobble Dash.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    mouseX: 480,
    mouseY: 300,
    mouseDown: false,
    dashQueued: false,
    startQueued: false,
    restartQueued: false,
    pauseQueued: false,
    muteQueued: false,
    anyGesture: false,
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
    }
    input.anyGesture = true;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Space') input.dashQueued = true;
    if (code === 'Enter') input.startQueued = true;
    if (code === 'KeyR') input.restartQueued = true;
    if (code === 'KeyP') input.pauseQueued = true;
    if (code === 'KeyM') input.muteQueued = true;
    keys.add(code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseDown = true;
    input.dashQueued = true;
    input.anyGesture = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });

  return input;
}

export function readMoveVector(input) {
  let dx = 0;
  let dy = 0;
  if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) dx -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) dx += 1;
  if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) dy -= 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) dy += 1;
  const length = Math.hypot(dx, dy);
  if (length === 0) return { x: 0, y: 0 };
  return { x: dx / length, y: dy / length };
}

export function consumeFlags(input) {
  const flags = {
    dash: input.dashQueued,
    start: input.startQueued,
    restart: input.restartQueued,
    pause: input.pauseQueued,
    mute: input.muteQueued,
  };
  input.dashQueued = false;
  input.startQueued = false;
  input.restartQueued = false;
  input.pauseQueued = false;
  input.muteQueued = false;
  return flags;
}
