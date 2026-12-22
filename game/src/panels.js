// HUD, inventory bar and overlay panels: the examine card, the keypad,
// the symbol dial, help and the escape ending. Button geometry lives
// here once, shared by drawing and hit-testing in main.js.

import { rr, drawItemIcon, drawSymbol } from './room-art.js';
import { ITEMS, locksOpen } from './puzzles.js';

const INK = '#f3ead2';
const DIM = '#b9c4c2';
const GOLD = '#e8b64c';

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function hudButtons() {
  return [
    { id: 'hint', label: 'Hint (H)', x: 1032, y: 10, w: 76, h: 34 },
    { id: 'help', label: 'Help (?)', x: 1116, y: 10, w: 76, h: 34 },
    { id: 'sound', label: 'Sound', x: 1200, y: 10, w: 66, h: 34 },
  ];
}

export function inventorySlots() {
  const slots = [];
  for (let i = 0; i < 6; i++) slots.push({ index: i, x: 118 + i * 80, y: 650, w: 70, h: 60 });
  return slots;
}

export function panelButtons(state) {
  const p = state.panel;
  if (!p) return [];
  if (p.kind === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    const btns = keys.map((key, i) => ({
      id: `key:${key}`, label: key,
      x: 520 + (i % 3) * 84, y: 330 + Math.floor(i / 3) * 62, w: 72, h: 52,
    }));
    btns.push({ id: 'close', label: 'Step back (Esc)', x: 520, y: 586, w: 240, h: 38 });
    return btns;
  }
  if (p.kind === 'dial') {
    const btns = [];
    for (let i = 0; i < 3; i++) {
      btns.push({ id: `dial:${i}:1`, label: '▲', x: 470 + i * 130, y: 300, w: 90, h: 40 });
      btns.push({ id: `dial:${i}:-1`, label: '▼', x: 470 + i * 130, y: 452, w: 90, h: 40 });
    }
    btns.push({ id: 'close', label: 'Step back (Esc)', x: 520, y: 516, w: 240, h: 38 });
    return btns;
  }
  if (p.kind === 'escaped') {
    return [{ id: 'restart', label: 'Play again (R)', x: 440, y: 520, w: 240, h: 44 }];
  }
  return [{ id: 'close', label: 'Close (Esc)', x: 560, y: 556, w: 160, h: 38 }];
}

function button(ctx, b, hoverId, primary = false) {
  const hover = hoverId === b.id;
  ctx.fillStyle = primary ? (hover ? '#c9542e' : '#a8431f') : (hover ? '#33505e' : '#22363f');
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = hover ? GOLD : 'rgba(232,182,76,0.45)';
  ctx.lineWidth = hover ? 2.5 : 1.5;
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `bold ${b.h > 44 ? 22 : 15}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

export function drawHud(ctx, state, hoverId, muted) {
  ctx.fillStyle = '#0d1d26';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 54, 1280, 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('⚓ The Night Ferry Office', 18, 28);
  ctx.fillStyle = DIM; ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('one room · three locks · last ferry 07:42', 322, 29);
  // Lock checklist.
  const f = state.flags;
  const locks = [
    ['1 Padlock', f.padlockOpen], ['2 Keypad', f.keypadOpen], ['3 Dial', f.dialOpen],
  ];
  locks.forEach(([label, open], i) => {
    const x = 592 + i * 118;
    ctx.fillStyle = open ? '#1e4a2e' : '#3a2a1a';
    rr(ctx, x, 10, 108, 34, 17); ctx.fill();
    ctx.strokeStyle = open ? '#57d977' : 'rgba(232,182,76,0.6)';
    ctx.lineWidth = 1.8; rr(ctx, x, 10, 108, 34, 17); ctx.stroke();
    ctx.fillStyle = open ? '#a9e8bb' : '#ffd98a';
    ctx.font = 'bold 14.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(`${open ? '✓' : '🔒'} ${label}`, x + 54, 28);
  });
  ctx.fillStyle = INK; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'right';
  ctx.fillText(`⏱ ${formatTime(state.elapsed)}`, 1020, 28);
  for (const b of hudButtons()) {
    button(ctx, b.id === 'sound' ? { ...b, label: muted ? 'Muted' : 'Sound' } : b, hoverId);
  }
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawInventoryBar(ctx, state, hoverSlot) {
  ctx.fillStyle = '#0d1d26';
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 640, 1280, 2);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 16, 664);
  ctx.fillStyle = DIM; ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('click to select,', 16, 686);
  ctx.fillText('then click a target', 16, 702);
  inventorySlots().forEach((slot, i) => {
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    ctx.fillStyle = selected ? '#4a3a14' : '#16262f';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? GOLD : (hoverSlot === i && item ? '#7fa3ad' : 'rgba(185,196,194,0.35)');
    ctx.lineWidth = selected ? 3 : 1.6;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, slot.x + slot.w / 2, slot.y + 24, 1);
      ctx.fillStyle = selected ? '#ffe2a0' : INK;
      ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, slot.x + slot.w / 2, slot.y + 50);
    } else {
      ctx.fillStyle = 'rgba(185,196,194,0.3)';
      ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('·', slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
  });
  // Message / selected-item line.
  const mx = 618;
  ctx.textAlign = 'left';
  if (state.selected && ITEMS[state.selected]) {
    ctx.fillStyle = GOLD; ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`Selected: ${ITEMS[state.selected].name}`, mx, 658);
  }
  ctx.fillStyle = INK; ctx.font = '15.5px Georgia, serif';
  const lines = wrap(ctx, state.message, 1280 - mx - 22).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, mx, 680 + i * 19 - (lines.length - 1) * 4));
}

export function drawHoverLabel(ctx, label, mx, my) {
  if (!label) return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(mx - w / 2, 8), 1280 - w - 8);
  const y = Math.max(my - 46, 62);
  ctx.fillStyle = 'rgba(10,22,30,0.92)';
  rr(ctx, x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, 30, 8); ctx.stroke();
  ctx.fillStyle = '#ffe2a0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 16);
}

function panelCard(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(6,14,20,0.62)';
  ctx.fillRect(0, 54, 1280, 586);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 6, y + 8, w, h, 16); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#21363f'); g.addColorStop(1, '#15262f');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffe2a0'; ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, x + w / 2, y + 36);
  ctx.strokeStyle = 'rgba(232,182,76,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 58); ctx.lineTo(x + w - 40, y + 58); ctx.stroke();
}

export function drawPanel(ctx, state, hoverId) {
  const p = state.panel;
  if (!p) return;
  const buttons = panelButtons(state);

  if (p.kind === 'examine' || p.kind === 'help') {
    panelCard(ctx, 270, 150, 740, 460, p.title);
    ctx.fillStyle = INK; ctx.font = '17.5px Georgia, serif'; ctx.textAlign = 'left';
    p.lines.forEach((line, i) => ctx.fillText(line, 330, 248 + i * 30));
  } else if (p.kind === 'keypad') {
    panelCard(ctx, 450, 120, 380, 520, p.title);
    ctx.fillStyle = DIM; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Four digits. When does she sail?', 640, 222);
    ctx.fillStyle = '#0d1a24'; rr(ctx, 520, 244, 240, 62, 10); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rr(ctx, 520, 244, 240, 62, 10); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const cx = 562 + i * 52;
      const digit = state.keypadEntry[i];
      ctx.fillStyle = digit ? '#ffd98a' : 'rgba(185,196,194,0.4)';
      ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(digit ?? '·', cx, 277);
    }
  } else if (p.kind === 'dial') {
    panelCard(ctx, 380, 150, 520, 430, p.title);
    ctx.fillStyle = DIM; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Three wheels. What does the window show, left to right?', 640, 248);
    state.dial.forEach((symbol, i) => {
      const cx = 515 + i * 130, cy = 396;
      const g = ctx.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, 56);
      g.addColorStop(0, '#f7eac4'); g.addColorStop(1, '#c3a468');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = (t / 12) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(90,64,24,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 45, cy + Math.sin(a) * 45);
        ctx.lineTo(cx + Math.cos(a) * 51, cy + Math.sin(a) * 51);
        ctx.stroke();
      }
      drawSymbol(ctx, symbol, cx, cy - 6, 30, '#4a3410');
      ctx.fillStyle = '#5c451c'; ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(symbol.toUpperCase(), cx, cy + 36);
    });
  } else if (p.kind === 'escaped') {
    panelCard(ctx, 280, 140, 560, 450, '🌅 You are out!');
    ctx.fillStyle = INK; ctx.font = '18px Georgia, serif'; ctx.textAlign = 'center';
    const lines = [
      'Dawn over the harbour, gulls complaining,',
      'and the night ferry blowing her horn for you.',
      'A ferry token was waiting in the door frame —',
      'one crossing, stamped with a wave.',
      '',
      `Escaped in ${formatTime(state.elapsed)} · ${state.clicks} clicks · ` +
        `${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}`,
      locksOpen(state) === 3 ? 'All three locks open. The cat keeps the office.' : '',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 560, 252 + i * 32));
    drawItemIcon(ctx, 'ferryToken', 560, 478, 1.5);
  }
  for (const b of buttons) button(ctx, b, hoverId, b.id === 'restart');
}
