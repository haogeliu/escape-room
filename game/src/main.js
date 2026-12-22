// The Night Ferry Office — main loop and input.
// One room, three locks: click to examine, collect into the inventory,
// select an item and click its target, turn the dial, punch the keypad.

import { drawRoom } from './room-art.js';
import { drawHud, drawInventoryBar, drawHoverLabel, drawPanel, hudButtons, inventorySlots, panelButtons } from './panels.js';
import { HOTSPOTS, freshState, interact, pressKeypad, turnDial, nextHint } from './puzzles.js';
import { playSound, setMuted, isMuted } from './audio.js';
import { applyShotPose } from './shots.js';

const W = 1280;
const H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = freshState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShotPose(state, shot);

let mouse = { x: -100, y: -100 };
let hoverHotspot = null;
let hoverButton = null;
let hoverSlot = -1;
let lastFrame = performance.now();
let stallHintShown = false;

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.style.margin = `${Math.round((innerHeight - H * scale) / 2)}px auto`;
}
addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function hit(rects, x, y) {
  return rects.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) || null;
}

function refreshHover() {
  hoverButton = null;
  hoverHotspot = null;
  hoverSlot = -1;
  const panelHit = hit(panelButtons(state), mouse.x, mouse.y);
  const hudHit = hit(hudButtons(), mouse.x, mouse.y);
  if (panelHit) hoverButton = panelHit.id;
  else if (hudHit) hoverButton = hudHit.id;
  const slot = inventorySlots().findIndex(
    (s) => mouse.x >= s.x && mouse.x <= s.x + s.w && mouse.y >= s.y && mouse.y <= s.y + s.h);
  if (slot >= 0) hoverSlot = slot;
  if (!state.panel && mouse.y > 54 && mouse.y < 640) {
    // Door is the backdrop; its three locks win where they overlap.
    hoverHotspot = hit(HOTSPOTS, mouse.x, mouse.y);
  }
  canvas.style.cursor = (hoverButton || hoverHotspot || (hoverSlot >= 0 && state.inventory[hoverSlot]))
    ? 'pointer' : 'default';
}

function announce() {
  if (statusEl) statusEl.textContent = state.message;
}

function restart() {
  const keepShot = state.shotMode;
  state = freshState();
  state.shotMode = keepShot;
  stallHintShown = false;
  playSound('click');
  announce();
}

function useHint() {
  state.hintsUsed += 1;
  state.message = nextHint(state);
  playSound('bell');
  announce();
}

function activateButton(id) {
  if (id === 'close') { state.panel = null; playSound('click'); }
  else if (id === 'restart') restart();
  else if (id === 'hint') useHint();
  else if (id === 'sound') { setMuted(!isMuted()); if (!isMuted()) playSound('click'); }
  else if (id === 'help') {
    state.panel = {
      kind: 'help',
      title: 'How to escape',
      lines: [
        'You are locked in the night ferry office. The door has',
        'three locks: a brass padlock, a keypad and a symbol dial.',
        '',
        '• Click anything in the room to examine it.',
        '• Found items go to the inventory bar below.',
        '• Click an item to select it, then click where to use it.',
        '• Every answer is hidden in plain sight in this room:',
        '  the stained glass, the stopped clock, the tide chart.',
        '',
        'Keys: H hint · ? help · Esc close · R restart · digits type',
        'on the keypad. A hint appears if the room stalls.',
      ],
    };
    playSound('click');
  } else if (id.startsWith('key:')) {
    playSound(pressKeypad(state, id.slice(4)));
    announce();
  } else if (id.startsWith('dial:')) {
    const [, index, dir] = id.split(':');
    playSound(turnDial(state, Number(index), Number(dir)));
    announce();
  }
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toLogical(event);
  refreshHover();
});

canvas.addEventListener('pointerdown', (event) => {
  mouse = toLogical(event);
  refreshHover();
  if (!state.startedAt) state.startedAt = performance.now();

  const panelHit = hit(panelButtons(state), mouse.x, mouse.y);
  if (panelHit) { activateButton(panelHit.id); return; }
  if (state.panel) return; // panels are modal; Esc or Close leaves them

  const hudHit = hit(hudButtons(), mouse.x, mouse.y);
  if (hudHit) { activateButton(hudHit.id); return; }

  const slot = inventorySlots().findIndex(
    (s) => mouse.x >= s.x && mouse.x <= s.x + s.w && mouse.y >= s.y && mouse.y <= s.y + s.h);
  if (slot >= 0 && state.inventory[slot]) {
    const item = state.inventory[slot];
    state.selected = state.selected === item ? null : item;
    playSound('click');
    announce();
    return;
  }

  const spot = hit(HOTSPOTS, mouse.x, mouse.y);
  if (spot && mouse.y > 54 && mouse.y < 640) {
    playSound(interact(state, spot.id));
    announce();
  }
});

addEventListener('keydown', (event) => {
  if (!state.startedAt) state.startedAt = performance.now();
  const key = event.key;
  if (key === 'Escape') { state.panel = null; playSound('click'); }
  else if (key === 'h' || key === 'H') useHint();
  else if (key === '?') activateButton('help');
  else if (key === 'r' || key === 'R') restart();
  else if (state.panel?.kind === 'keypad' && /^[0-9]$/.test(key)) {
    playSound(pressKeypad(state, key)); announce();
  } else if (state.panel?.kind === 'keypad' && key === 'Backspace') {
    playSound(pressKeypad(state, '⌫')); announce();
  } else if (state.panel?.kind === 'dial' && ['1', '2', '3'].includes(key)) {
    playSound(turnDial(state, Number(key) - 1, event.shiftKey ? -1 : 1)); announce();
  }
});

function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  if (state.startedAt && !state.flags.escaped && !state.shotMode) state.elapsed += dt;
  // A gentle nudge only once the room has truly stalled.
  if (!stallHintShown && !state.shotMode && state.elapsed - state.lastProgressAt > 150
      && !state.flags.escaped) {
    stallHintShown = true;
    state.message = `${nextHint(state)} (Press H any time for the next step.)`;
    announce();
  }

  const scale = canvas.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#0b1620';
  ctx.fillRect(0, 0, W, H);
  drawRoom(ctx, state, now / 1000);
  if (hoverHotspot && !state.panel) {
    ctx.strokeStyle = 'rgba(255,226,160,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(hoverHotspot.x, hoverHotspot.y, hoverHotspot.w, hoverHotspot.h);
    ctx.setLineDash([]);
  }
  drawHud(ctx, state, hoverButton, isMuted());
  drawInventoryBar(ctx, state, hoverSlot);
  drawPanel(ctx, state, hoverButton);
  if (hoverHotspot && !state.panel) drawHoverLabel(ctx, hoverHotspot.label, mouse.x, mouse.y);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
