// The room itself, drawn in canvas: one frame, the whole office —
// window with its stained-glass clue, stopped clock, tide chart, desk,
// rug, vent, and the door with its three locks. All art is code; the
// only animation is rain, lamplight, dust and the cat breathing.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function wood(ctx, x, y, w, h, base, dark, planks = 0) {
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, base], [1, dark]]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(x * 7 + y * 13 + w);
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w / 9; i++) {
    const gx = x + rnd() * w;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.bezierCurveTo(gx + 3, y + h * 0.33, gx - 3, y + h * 0.66, gx + 2, y + h);
    ctx.stroke();
  }
  if (planks > 0) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let i = 1; i < planks; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / planks) * i, y); ctx.lineTo(x + (w / planks) * i, y + h); ctx.stroke();
    }
  }
}

export function drawSymbol(ctx, symbol, cx, cy, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  if (symbol === 'wave') {
    for (const dy of [-0.35, 0.25]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - r + (2 * r * i) / 24;
        const py = cy + dy * r + Math.sin((i / 24) * Math.PI * 2) * r * 0.28;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(cx + r * 0.45, cy, r * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'lantern') {
    rr(ctx, cx - r * 0.55, cy - r * 0.7, r * 1.1, r * 1.45, r * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.95, r * 0.3, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.05, r * 0.28, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.55, cy + r * 0.75); ctx.lineTo(cx + r * 0.55, cy + r * 0.75); ctx.stroke();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (symbol === 'anchor') {
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.7, r * 0.28, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.42); ctx.lineTo(cx, cy + r * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy - r * 0.15); ctx.lineTo(cx + r * 0.6, cy - r * 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 0.78, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (symbol === 'bell') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, cy + r * 0.65);
    ctx.quadraticCurveTo(cx - r * 0.55, cy - r * 0.5, cx, cy - r * 0.75);
    ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.5, cx + r * 0.7, cy + r * 0.65);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.88, r * 0.18, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawItemIcon(ctx, item, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  if (item === 'pin') {
    ctx.strokeStyle = '#d9dee6'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(-16 * s, 14 * s); ctx.lineTo(12 * s, -12 * s); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(15 * s, -15 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(-12 * s, 12 * s); ctx.lineTo(8 * s, -8 * s); ctx.stroke();
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.7);
    ctx.fillStyle = '#b33a2b'; rr(ctx, -6 * s, -20 * s, 12 * s, 22 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#8c2b20'; rr(ctx, -6 * s, -8 * s, 12 * s, 4 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-2.5 * s, 2 * s, 5 * s, 20 * s);
    ctx.fillStyle = '#9aa0ab'; ctx.fillRect(-4 * s, 20 * s, 8 * s, 4 * s);
  } else if (item === 'brassKey') {
    ctx.rotate(0.5);
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.arc(-10 * s, -8 * s, 9 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4 * s, -2 * s); ctx.lineTo(16 * s, 16 * s); ctx.stroke();
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(10 * s, 10 * s); ctx.lineTo(17 * s, 5 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(15 * s, 15 * s); ctx.lineTo(21 * s, 9 * s); ctx.stroke();
  } else if (item === 'ferryToken') {
    ctx.fillStyle = grad(ctx, -18 * s, -18 * s, 18 * s, 18 * s, [[0, '#f2cd72'], [1, '#c8912e']]);
    ctx.beginPath(); ctx.arc(0, 0, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5f14'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.arc(0, 0, 13.5 * s, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, 'wave', 0, 0, 9 * s, '#7a5210');
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx) {
  // Back wall: deep teal wallpaper with a damask dot, wainscot below.
  ctx.fillStyle = grad(ctx, 0, 54, 0, 640, [[0, '#1d3a42'], [0.65, '#17303a'], [1, '#12262e']]);
  ctx.fillRect(0, 54, 1280, 586);
  ctx.fillStyle = 'rgba(232,182,76,0.07)';
  for (let y = 84; y < 470; y += 34) {
    for (let x = 24 + ((y / 34) % 2) * 17; x < 1280; x += 34) {
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Side walls in perspective, darker.
  ctx.fillStyle = grad(ctx, 0, 54, 210, 54, [[0, '#0e2129'], [1, 'rgba(14,33,41,0)']]);
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(210, 92); ctx.lineTo(210, 540); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = grad(ctx, 1280, 54, 1070, 54, [[0, '#0e2129'], [1, 'rgba(14,33,41,0)']]);
  ctx.beginPath(); ctx.moveTo(1280, 54); ctx.lineTo(1070, 92); ctx.lineTo(1070, 540); ctx.lineTo(1280, 640); ctx.closePath(); ctx.fill();
  // Ceiling beams.
  ctx.fillStyle = '#0c1c23'; ctx.fillRect(0, 54, 1280, 38);
  for (const bx of [150, 470, 790, 1110]) { wood(ctx, bx, 54, 34, 44, '#4a3220', '#33200f'); }
  // Wainscot + skirting on the back wall.
  wood(ctx, 210, 470, 860, 70, '#2c4a4a', '#1e3636', 12);
  ctx.fillStyle = '#3d5f5c'; ctx.fillRect(210, 464, 860, 8);
  // Floor: warm planks running away from the viewer.
  ctx.fillStyle = grad(ctx, 0, 540, 0, 640, [[0, '#5a3d24'], [1, '#3c2817']]);
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(210, 540); ctx.lineTo(1070, 540); ctx.lineTo(1280, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const topX = 210 + (860 / 14) * i;
    const botX = (1280 / 14) * i;
    ctx.beginPath(); ctx.moveTo(topX, 540); ctx.lineTo(botX, 640); ctx.stroke();
  }
  for (const fy of [562, 590, 618]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.moveTo(0, fy + 18); ctx.lineTo(1280, fy + 18); ctx.stroke();
  }
}

function drawWindow(ctx, time, lampOn) {
  const x = 296, y = 118, w = 232, h = 268;
  // Moonlit harbour behind glass.
  ctx.save();
  rr(ctx, x, y, w, h, 90); ctx.clip();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#10273f'], [0.55, '#173a56'], [1, '#0d2c3d']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(42);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 46; i++) ctx.fillRect(x + rnd() * w, y + rnd() * 130, 1.8, 1.8);
  // Moon + halo.
  const halo = ctx.createRadialGradient(x + 176, y + 62, 4, x + 176, y + 62, 74);
  halo.addColorStop(0, 'rgba(240,244,214,0.55)'); halo.addColorStop(1, 'rgba(240,244,214,0)');
  ctx.fillStyle = halo; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#eef0d8'; ctx.beginPath(); ctx.arc(x + 176, y + 62, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,190,170,0.5)';
  ctx.beginPath(); ctx.arc(x + 168, y + 56, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 184, y + 70, 3, 0, Math.PI * 2); ctx.fill();
  // Sea, ferry silhouette with lit portholes.
  ctx.fillStyle = '#0a2233'; ctx.fillRect(x, y + 196, w, h - 196);
  ctx.strokeStyle = 'rgba(150,200,220,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const wy = y + 206 + i * 9;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = wy + Math.sin(px * 0.09 + time * 1.6 + i) * 1.6;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#071521';
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 196); ctx.lineTo(x + 168, y + 196); ctx.lineTo(x + 154, y + 212); ctx.lineTo(x + 52, y + 212);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x + 66, y + 172, 66, 24);
  ctx.fillRect(x + 118, y + 148, 10, 26);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + 78 + i * 13, y + 184, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x + 123, y + 144, 3.6, 0, Math.PI * 2); ctx.fill();
  // Rain streaks.
  ctx.strokeStyle = 'rgba(190,220,240,0.28)'; ctx.lineWidth = 1.4;
  const rain = seeded(7);
  for (let i = 0; i < 42; i++) {
    const rx = x + rain() * w;
    const ry = y + ((rain() * h + time * 190) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13); ctx.stroke();
  }
  ctx.restore();
  // Frame + muntins.
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 12;
  rr(ctx, x, y, w, h, 90); ctx.stroke();
  ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 150); ctx.lineTo(x + w - 4, y + 150); ctx.stroke();
  // Stained-glass roundels: wave, moon, lantern — the dial clue.
  const roundels = [['wave', '#2e8fa3'], ['moon', '#e8b64c'], ['lantern', '#c9542e']];
  roundels.forEach(([symbol, colour], i) => {
    const cx = x + 52 + i * 64, cy = y + 44;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40);
    glow.addColorStop(0, colour + 'cc'); glow.addColorStop(1, colour + '00');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, symbol, cx, cy, 14, '#fff7e0');
  });
  // Curtains.
  for (const side of [0, 1]) {
    const cx0 = side === 0 ? x - 26 : x + w - 14;
    ctx.fillStyle = grad(ctx, cx0, y, cx0 + 40, y, [[0, '#6e2430'], [0.5, '#8c3040'], [1, '#5c1d28']]);
    ctx.beginPath();
    ctx.moveTo(cx0, y - 6);
    ctx.quadraticCurveTo(cx0 + 40, y + 90, cx0 + 26, y + 210);
    ctx.quadraticCurveTo(cx0 + 34, y + 250, cx0 + 12, y + h + 4);
    ctx.lineTo(cx0 - 8, y + h + 4);
    ctx.quadraticCurveTo(cx0 + 6, y + 140, cx0, y - 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3a2817'; ctx.fillRect(x - 34, y - 14, w + 68, 9);
  if (!lampOn) { /* moonlight already carries the scene */ }
}

function drawClock(ctx) {
  const cx = 608, cy = 168, r = 50;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 5, cy + 7, r + 4, 0, Math.PI * 2); ctx.fill();
  wood(ctx, cx - r - 4, cy - r - 4, (r + 4) * 2, (r + 4) * 2, '#5d4028', '#3a2817');
  ctx.fillStyle = '#f3ead2'; ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2c2620'; ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
  }
  // Hands frozen at 7:42.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (42 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1e1a16'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36); ctx.stroke();
  ctx.fillStyle = '#b33a2b'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawChart(ctx) {
  const x = 678, y = 126, w = 128, h = 168;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 5, y + 6, w, h, 4); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#efe3c2'], [1, '#ddc99c']]);
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 4); ctx.stroke();
  ctx.fillStyle = '#274b5c'; ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('NIGHT FERRY', x + w / 2, y + 26);
  ctx.font = '11px Georgia, serif'; ctx.fillStyle = '#6b5636';
  ctx.fillText('· tide board ·', x + w / 2, y + 43);
  ctx.strokeStyle = '#2e8fa3'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const px = x + 12 + (i / 32) * (w - 24);
    const py = y + 66 + Math.sin((i / 32) * Math.PI * 2.4) * 9;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#8c2b20'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('LAST 07:42', x + w / 2, y + 104);
  ctx.fillStyle = '#4a3d28'; ctx.font = 'italic 11.5px Georgia, serif';
  ctx.fillText('door code is', x + w / 2, y + 126);
  ctx.fillText('when she sails', x + w / 2, y + 142);
  drawSymbol(ctx, 'wave', x + w / 2, y + 158, 8, '#2e8fa3');
}

function drawShelf(ctx) {
  const x = 96, y = 150, w = 128, h = 330;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 7, y + 9, w, h);
  wood(ctx, x, y, w, h, '#4a3220', '#2e1e10');
  const colours = ['#8c3040', '#2e6b6b', '#c8912e', '#3d5a80', '#6b4a7a', '#a3542e', '#2e8fa3', '#7a8c3a'];
  const rnd = seeded(99);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 14 + shelf * 80;
    let bx = x + 10;
    while (bx < x + w - 22) {
      const bw = 11 + rnd() * 9;
      const bh = 46 + rnd() * 16;
      ctx.fillStyle = colours[Math.floor(rnd() * colours.length)];
      ctx.fillRect(bx, sy + 62 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,240,200,0.55)';
      ctx.fillRect(bx + 2, sy + 62 - bh + 6, bw - 4, 2.5);
      bx += bw + 2.5;
    }
    wood(ctx, x + 4, sy + 62, w - 8, 9, '#5d4028', '#3a2817');
  }
  // Ship's bell on top.
  drawSymbol(ctx, 'bell', x + w / 2, y - 18, 17, '#e8b64c');
}

function drawDesk(ctx, state, time) {
  const f = state.flags;
  // Desk body + top.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(534, 584, 220, 20, 0, 0, Math.PI * 2); ctx.fill();
  wood(ctx, 368, 470, 332, 104, '#5d4028', '#3c2817', 4);
  wood(ctx, 352, 446, 364, 28, '#75532f', '#4f371d');
  ctx.fillStyle = 'rgba(255,220,160,0.14)'; ctx.fillRect(352, 446, 364, 5);
  // Drawer front (the hotspot) with brass pull; open drawer slides out.
  const dy = f.drawerOpen ? 14 : 0;
  wood(ctx, 392, 486 + dy, 250, 62, '#6b4a2a', '#46300f');
  ctx.strokeStyle = '#2e1e10'; ctx.lineWidth = 3;
  ctx.strokeRect(400, 494 + dy, 234, 46);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(517, 512 + dy, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#c8912e';
  ctx.beginPath(); ctx.arc(517, 500 + dy, 5, 0, Math.PI * 2); ctx.fill();
  if (f.drawerOpen) {
    ctx.fillStyle = '#2e1e10'; ctx.fillRect(392, 480, 250, 12);
    ctx.fillStyle = '#efe3c2'; ctx.fillRect(430, 474, 60, 10);
    ctx.fillStyle = '#8c3040'; ctx.fillRect(560, 472, 44, 12);
  }
  // Papers, ink pot, mug, spectacles on the top.
  ctx.save(); ctx.translate(452, 440); ctx.rotate(-0.06);
  ctx.fillStyle = '#efe6cc'; ctx.fillRect(-52, -14, 104, 26);
  ctx.strokeStyle = 'rgba(60,50,40,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-44, -6 + i * 7); ctx.lineTo(38 - i * 9, -6 + i * 7); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#1e2a38'; rr(ctx, 548, 428, 20, 18, 3); ctx.fill();
  ctx.fillStyle = '#2e8fa3'; rr(ctx, 586, 424, 24, 22, 4); ctx.fill();
  ctx.strokeStyle = '#2e8fa3'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(614, 435, 8, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,230,0.75)'; ctx.lineWidth = 2;
  const steam = Math.sin(time * 2.2) * 3;
  ctx.beginPath(); ctx.moveTo(596, 420);
  ctx.quadraticCurveTo(592 + steam, 408, 598 + steam, 398); ctx.stroke();
  // Lamp with a warm cone of light.
  const lx = 658, ly = 446;
  if (f.lampOn) {
    const flicker = 0.92 + Math.sin(time * 13) * 0.02 + Math.sin(time * 7.3) * 0.03;
    const glow = ctx.createRadialGradient(lx, ly - 84, 6, lx, ly - 84, 300 * flicker);
    glow.addColorStop(0, 'rgba(255,205,120,0.5)');
    glow.addColorStop(0.5, 'rgba(255,180,90,0.16)');
    glow.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(lx - 320, ly - 400, 640, 520);
  }
  ctx.strokeStyle = '#22303a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 6, ly - 62); ctx.lineTo(lx - 26, ly - 88); ctx.stroke();
  ctx.fillStyle = '#22303a';
  ctx.beginPath(); ctx.ellipse(lx, ly + 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(lx - 30, ly - 92); ctx.rotate(0.65);
  ctx.fillStyle = f.lampOn ? '#2e6b5e' : '#24443c';
  ctx.beginPath(); ctx.moveTo(-30, 16); ctx.lineTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(30, 16);
  ctx.closePath(); ctx.fill();
  if (f.lampOn) {
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath(); ctx.ellipse(0, 15, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Chair back peeking in front.
  wood(ctx, 452, 540, 16, 66, '#46300f', '#2e1e10');
  wood(ctx, 548, 540, 16, 66, '#46300f', '#2e1e10');
  wood(ctx, 442, 532, 132, 18, '#5d4028', '#3c2817');
}

function drawVentAndRug(ctx, state) {
  const f = state.flags;
  // Vent with four screws; grille swings open once unscrewed.
  const x = 700, y = 452, w = 104, h = 84;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x + 4, y + 5, w, h, 6); ctx.fill();
  ctx.fillStyle = '#10181e'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 6); ctx.stroke();
  if (f.ventOpen) {
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#1c2a33'], [1, '#05090c']]);
    rr(ctx, x + 6, y + 6, w - 12, h - 12, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.75)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 10); ctx.lineTo(x + w / 2, y + 36); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w / 2, y + 42, 6, 0, Math.PI * 2); ctx.stroke();
    // Grille swung down on its hinge, slats and all.
    ctx.save(); ctx.translate(x + 2, y + h - 2); ctx.rotate(0.42);
    ctx.fillStyle = grad(ctx, 0, 0, 0, 44, [[0, '#5a6a76'], [1, '#39454f']]);
    rr(ctx, 0, 0, w - 4, 44, 5); ctx.fill();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2.5; rr(ctx, 0, 0, w - 4, 44, 5); ctx.stroke();
    ctx.fillStyle = '#141d24';
    for (let i = 0; i < 3; i++) { rr(ctx, 10, 8 + i * 12, w - 24, 5, 2.5); ctx.fill(); }
    ctx.restore();
  } else {
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#54626e'], [1, '#39454f']]);
    rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#141d24';
    for (let i = 0; i < 5; i++) rr(ctx, x + 12, y + 14 + i * 13, w - 24, 6, 3), ctx.fill();
    for (const [sx, sy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
      ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a636e'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(sx - 3, sy); ctx.lineTo(sx + 3, sy); ctx.stroke();
    }
  }
  // Rug: deep red, patterned border, one corner lifted after searching.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(430, 572); ctx.lineTo(790, 572); ctx.lineTo(846, 634); ctx.lineTo(374, 634);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 566, 0, 640, [[0, '#7a2a34'], [1, '#571e26']]);
  ctx.fillRect(360, 560, 500, 84);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
  ctx.strokeRect(452, 580, 316, 42);
  ctx.strokeStyle = 'rgba(46,143,163,0.8)';
  ctx.strokeRect(466, 587, 288, 28);
  ctx.fillStyle = 'rgba(232,182,76,0.75)';
  for (let i = 0; i < 9; i++) {
    const dx = 492 + i * 30;
    ctx.save(); ctx.translate(dx, 601); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  ctx.restore();
  if (f.rugLifted) {
    ctx.fillStyle = '#8c3642';
    ctx.beginPath(); ctx.moveTo(374, 634); ctx.lineTo(452, 634); ctx.lineTo(430, 596);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.moveTo(374, 634); ctx.lineTo(430, 596); ctx.lineTo(418, 634);
    ctx.closePath(); ctx.fill();
  }
}

function drawDoor(ctx, state, time) {
  const f = state.flags;
  const x = 824, y = 128, w = 196, h = 428;
  // Dawn light spills in once escaped.
  if (f.escaped) {
    const spill = ctx.createLinearGradient(x, y, x - 320, y + h);
    spill.addColorStop(0, 'rgba(255,214,140,0.55)');
    spill.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 10); ctx.lineTo(x + w - 6, y + 10);
    ctx.lineTo(x + w - 6, y + h); ctx.lineTo(x - 300, y + h + 60);
    ctx.closePath(); ctx.fill();
  }
  // Frame.
  wood(ctx, x - 14, y - 14, w + 28, h + 14, '#46300f', '#2e1e10');
  if (f.escaped) {
    ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#f7d98f'], [0.6, '#e8a860'], [1, '#b36a3a']]);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(90,50,30,0.85)';
    ctx.beginPath(); // ferry mast + hull in the dawn doorway
    ctx.moveTo(x + 26, y + h - 70); ctx.lineTo(x + w - 26, y + h - 70);
    ctx.lineTo(x + w - 44, y + h - 44); ctx.lineTo(x + 44, y + h - 44);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x + w / 2 - 3, y + 120, 6, h - 190);
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 6, y + 130); ctx.lineTo(x + w / 2 + 58, y + h - 96); ctx.lineTo(x + w / 2 + 6, y + h - 96);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,244,214,0.9)'; ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 84, 26, 0, Math.PI * 2); ctx.fill();
    // Door swung open against the wall.
    ctx.save(); ctx.translate(x + w, y); ctx.transform(0.32, 0.06, 0, 1, 0, 0);
    wood(ctx, 0, 0, w, h, '#2e6b5e', '#1e4a40', 3);
    ctx.restore();
    return;
  }
  // Door leaf: deep green planks, panels, brass furniture.
  wood(ctx, x, y, w, h, '#2e6b5e', '#1e4a40', 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 18, y + 22, w - 36, 128);
  ctx.strokeRect(x + 18, y + 300, w - 36, 100);
  ctx.strokeStyle = 'rgba(255,240,200,0.13)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 23, y + 27, w - 46, 118);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(x + w - 30, y + 238, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8912e'; ctx.fillRect(x + w - 34, y + 238, 8, 26);
  // Small round window in the door, dawn beyond.
  ctx.fillStyle = grad(ctx, x, y + 40, x, y + 130, [[0, '#2a4a66'], [1, '#c97a3e']]);
  ctx.beginPath(); ctx.arc(x + w / 2, y + 86, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8912e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 86, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 34, y + 86); ctx.lineTo(x + w / 2 + 34, y + 86); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 52); ctx.lineTo(x + w / 2, y + 120); ctx.stroke();

  // Lock 1: chain + brass padlock across the middle.
  if (!f.padlockOpen) {
    ctx.strokeStyle = '#39454f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 6, y + 196); ctx.quadraticCurveTo(x + w / 2, y + 238, x + w + 6, y + 196); ctx.stroke();
    ctx.strokeStyle = '#5a6a76'; ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(x - 6, y + 196); ctx.quadraticCurveTo(x + w / 2, y + 238, x + w + 6, y + 196); ctx.stroke();
    ctx.setLineDash([]);
    const px = x + w / 2, py = y + 232;
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(px, py - 16, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = grad(ctx, px - 26, py - 18, px + 26, py + 34, [[0, '#f2cd72'], [1, '#b57f22']]);
    rr(ctx, px - 27, py - 18, 54, 52, 9); ctx.fill();
    ctx.strokeStyle = '#7a5210'; ctx.lineWidth = 2.5; rr(ctx, px - 27, py - 18, 54, 52, 9); ctx.stroke();
    ctx.fillStyle = '#3a2a08';
    ctx.beginPath(); ctx.arc(px, py + 4, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 3, py + 4, 6, 13);
    lockTag(ctx, px - 62, py - 44, '1', false);
  } else {
    ctx.strokeStyle = '#39454f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 6, y + 200); ctx.quadraticCurveTo(x + 30, y + 300, x + 16, y + 392); ctx.stroke();
    lockTag(ctx, x + 40, y + 188, '1', true);
  }

  // Lock 2: keypad plate on the frame.
  const kx = 976, ky = 252;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, kx + 4, ky + 5, 62, 118, 9); ctx.fill();
  ctx.fillStyle = grad(ctx, kx, ky, kx, ky + 118, [[0, '#2b3742'], [1, '#18222b']]);
  rr(ctx, kx, ky, 62, 118, 9); ctx.fill();
  ctx.strokeStyle = f.keypadOpen ? '#57d977' : '#e8b64c'; ctx.lineWidth = 2.5;
  rr(ctx, kx, ky, 62, 118, 9); ctx.stroke();
  ctx.fillStyle = f.keypadOpen ? '#12351e' : '#0d1a24';
  rr(ctx, kx + 8, ky + 9, 46, 20, 4); ctx.fill();
  ctx.fillStyle = f.keypadOpen ? '#7df09a' : '#ffd98a';
  ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(f.keypadOpen ? 'OPEN' : '· · · ·', kx + 31, ky + 20);
  ctx.fillStyle = '#46545f';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    rr(ctx, kx + 9 + c * 16, ky + 38 + r * 19, 13, 15, 3); ctx.fill();
  }
  ctx.fillStyle = f.keypadOpen ? '#57d977' : '#e4572e';
  ctx.beginPath(); ctx.arc(kx + 31, ky + 38 + 4 * 19 - 6, 3.4, 0, Math.PI * 2); ctx.fill();
  lockTag(ctx, kx - 4, ky - 22, '2', f.keypadOpen);

  // Lock 3: symbol dial plate low on the door.
  const dx = 836, dy = 428;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, dx + 4, dy + 5, 168, 74, 10); ctx.fill();
  ctx.fillStyle = grad(ctx, dx, dy, dx, dy + 74, [[0, '#4a3a20'], [1, '#2e2210']]);
  rr(ctx, dx, dy, 168, 74, 10); ctx.fill();
  ctx.strokeStyle = f.dialOpen ? '#57d977' : '#c8912e'; ctx.lineWidth = 2.5;
  rr(ctx, dx, dy, 168, 74, 10); ctx.stroke();
  state.dial.forEach((symbol, i) => {
    const cx = dx + 32 + i * 52, cy = dy + 37;
    ctx.fillStyle = grad(ctx, cx - 22, cy - 22, cx + 22, cy + 22, [[0, '#f2e3bc'], [1, '#cbb27e']]);
    ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.stroke();
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(90,64,24,0.6)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19);
      ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
      ctx.stroke();
    }
    drawSymbol(ctx, symbol, cx, cy, 13, '#4a3410');
  });
  lockTag(ctx, dx + 2, dy - 22, '3', f.dialOpen);
}

function lockTag(ctx, x, y, n, open) {
  ctx.fillStyle = open ? '#2e7d46' : '#8c2b20';
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f3ead2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(open ? '✓' : n, x, y + 1);
}

function drawCatAndCrates(ctx, time) {
  // Crates + coiled rope right side, cat asleep on top.
  wood(ctx, 1040, 528, 140, 62, '#6b4a2a', '#46300f', 3);
  ctx.strokeStyle = '#2e1e10'; ctx.lineWidth = 3; ctx.strokeRect(1046, 534, 128, 50);
  ctx.strokeStyle = '#b59a68'; ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(1096, 522 - i * 5, 44 - i * 7, 11, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const breathe = Math.sin(time * 1.7) * 1.6;
  ctx.fillStyle = '#33302e';
  ctx.beginPath(); ctx.ellipse(1112, 500 + breathe * 0.3, 52, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1066, 492, 19, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); // ears
  ctx.moveTo(1054, 480); ctx.lineTo(1052, 464); ctx.lineTo(1066, 474); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1074, 476); ctx.lineTo(1082, 462); ctx.lineTo(1086, 478); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#33302e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1158, 506);
  ctx.quadraticCurveTo(1188, 496 + Math.sin(time * 0.9) * 5, 1180, 472); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,230,210,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1062, 494, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(200,220,240,0.75)';
  ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'left';
  const zz = (time * 0.5) % 1;
  ctx.globalAlpha = 1 - zz;
  ctx.fillText('z', 1046 - zz * 8, 462 - zz * 26);
  ctx.globalAlpha = 1;
  // Plant left foreground.
  ctx.fillStyle = '#8c4a2e';
  ctx.beginPath(); ctx.moveTo(238, 566); ctx.lineTo(292, 566); ctx.lineTo(282, 620); ctx.lineTo(248, 620);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e7d5e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const sway = Math.sin(time * 1.1 + i) * 3;
    ctx.beginPath(); ctx.moveTo(265, 568);
    ctx.quadraticCurveTo(265 + Math.cos(a) * 34, 568 + Math.sin(a) * 40,
      265 + Math.cos(a) * 58 + sway, 568 + Math.sin(a) * 72);
    ctx.stroke();
  }
}

export function drawRoom(ctx, state, time) {
  drawWallsAndFloor(ctx);
  drawShelf(ctx);
  drawWindow(ctx, time, state.flags.lampOn);
  drawClock(ctx);
  drawChart(ctx);
  drawVentAndRug(ctx, state);
  drawDesk(ctx, state, time);
  drawDoor(ctx, state, time);
  drawCatAndCrates(ctx, time);
  // Hanging lantern in the gap between shelf and window.
  const sway = Math.sin(time * 0.8) * 4;
  ctx.strokeStyle = '#141d24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(258, 54); ctx.lineTo(258 + sway, 128); ctx.stroke();
  const lg = ctx.createRadialGradient(258 + sway, 150, 4, 258 + sway, 150, 120);
  lg.addColorStop(0, 'rgba(255,205,120,0.38)'); lg.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(130, 30, 260, 260);
  drawSymbol(ctx, 'lantern', 258 + sway, 150, 20, '#e8b64c');
  // Dust motes in the lamplight.
  const rnd = seeded(1234);
  ctx.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 34; i++) {
    const mx = 330 + rnd() * 620;
    const my = 150 + ((rnd() * 420 + time * (4 + rnd() * 7)) % 420);
    ctx.globalAlpha = 0.12 + rnd() * 0.3;
    ctx.beginPath(); ctx.arc(mx + Math.sin(time + i) * 5, my, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Lamp-off: moonlight wash.
  if (!state.flags.lampOn && !state.flags.escaped) {
    ctx.fillStyle = 'rgba(16,34,58,0.42)';
    ctx.fillRect(0, 54, 1280, 586);
    const moon = ctx.createRadialGradient(412, 240, 30, 412, 240, 430);
    moon.addColorStop(0, 'rgba(170,205,240,0.30)'); moon.addColorStop(1, 'rgba(170,205,240,0)');
    ctx.fillStyle = moon; ctx.fillRect(0, 54, 1280, 586);
  }
  // Vignette.
  const v = ctx.createRadialGradient(640, 350, 330, 640, 350, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 54, 1280, 586);
}
