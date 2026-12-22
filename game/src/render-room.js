// Canvas rendering: one complete room in a single frame — three locks, a clue in plain
// sight, a keypad, a gravity lever and the inventory bar are always visible together.
import { ROOMS_12, GRAVITY_LABEL } from './rooms-12.js';
import { roomOf, stateOf, looseItem, keyItem, locksOpen } from './engine-gravity.js';

export const W = 1280, H = 720;
const DIR_VEC = { down: [0, 1], left: [-1, 0], up: [0, -1], right: [1, 0] };

// Clickable zones in canvas coordinates; main.js hit-tests these.
export function hotspots(s) {
  const [dx, dy] = DIR_VEC[s.gravity];
  return [
    { id: 'clue', x: 90, y: 150, w: 190, h: 150, label: roomOf(s).clue },
    { id: 'chest', x: 330, y: 440, w: 170, h: 120, label: 'peti terkunci' },
    { id: 'lever', x: 560, y: 400, w: 90, h: 160, label: 'tuas pemberat' },
    { id: 'door', x: 700, y: 170, w: 150, h: 390, label: 'pintu keluar' },
    { id: 'loose', x: 465 + dx * 290, y: 335 + dy * 175, w: 80, h: 80, label: looseItem(s) },
    { id: 'star', x: 95, y: 500, w: 60, h: 60, label: 'bintang tersembunyi' },
    { id: 'keypad', x: 915, y: 300, w: 300, h: 190, label: 'keypad' },
  ];
}

function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(ctx, t, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${bold ? '700 ' : ''}${size}px system-ui, sans-serif`; ctx.fillText(t, x, y);
}
function wrap(ctx, t, x, y, maxW, size, color, lh = 24) {
  ctx.font = `${size}px system-ui, sans-serif`;
  const words = t.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { text(ctx, line, x, yy, size, color); line = w; yy += lh; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) text(ctx, line, x, yy, size, color);
  return yy;
}

function drawRoomScene(ctx, s, t) {
  const room = roomOf(s), r = stateOf(s);
  const [dx, dy] = DIR_VEC[s.gravity];
  // walls + floor band on the gravity side
  rr(ctx, 40, 84, 840, 512, 18, room.wall, '#00000088');
  ctx.save(); ctx.beginPath(); ctx.roundRect(40, 84, 840, 512, 18); ctx.clip();
  ctx.fillStyle = room.floor;
  if (s.gravity === 'down') ctx.fillRect(40, 520, 840, 76);
  if (s.gravity === 'up') ctx.fillRect(40, 84, 840, 76);
  if (s.gravity === 'left') ctx.fillRect(40, 84, 76, 512);
  if (s.gravity === 'right') ctx.fillRect(804, 84, 76, 512);
  // wall panels + window with moon
  ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 140, 84); ctx.lineTo(40 + i * 140, 596); ctx.stroke(); }
  rr(ctx, 330, 120, 170, 150, 70, '#0d1526', room.accent);
  ctx.fillStyle = '#f5eeda'; ctx.beginPath(); ctx.arc(450, 165, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffffcc';
  for (const [sx, sy] of [[360, 150], [390, 210], [470, 230], [355, 245]]) { ctx.beginPath(); ctx.arc(sx, sy, 3, 0, 7); ctx.fill(); }
  // furniture silhouettes: bookcase, table, hanging lamp (lamp swings toward gravity)
  rr(ctx, 90, 330, 190, 120, 8, '#00000044', '#ffffff33');
  for (let i = 0; i < 8; i++) { ctx.fillStyle = ['#c95c5c','#5c8ac9','#5cc98a','#c9b45c'][i % 4]; ctx.fillRect(102 + i * 21, 345, 15, 42); ctx.fillRect(102 + i * 21, 398, 15, 38); }
  text(ctx, room.prop, 185, 468, 15, '#ffffffaa', 'center', true);
  rr(ctx, 520, 300, 150, 18, 6, '#00000055', '#ffffff33');
  ctx.fillStyle = '#00000055'; ctx.fillRect(535, 318, 12, 60); ctx.fillRect(643, 318, 12, 60);
  ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 84); ctx.lineTo(640 + dx * 40, 132 + dy * 18); ctx.stroke();
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(640 + dx * 40, 140 + dy * 18, 14, 0, 7); ctx.fill();
  // clue object on its shelf, code in plain sight once inspected
  rr(ctx, 90, 150, 190, 150, 12, '#00000055', room.accent);
  ctx.fillStyle = room.accent; ctx.beginPath(); ctx.arc(185, 205, 42, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1a1233'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(185, 205); ctx.lineTo(185 + 26, 205 - 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(185, 205); ctx.lineTo(185 - 12, 205 - 30); ctx.stroke();
  text(ctx, room.clue, 185, 272, 18, '#ffffff', 'center', true);
  if (r.clueSeen) text(ctx, room.code.split('').join(' '), 185, 132, 26, room.accent, 'center', true);
  else text(ctx, 'petunjuk di depan mata', 185, 132, 15, '#ffffff99', 'center');
  // chest
  rr(ctx, 330, 440, 170, 120, 12, r.chestOpen ? '#6a4a26' : '#8a5f30', '#3a2712');
  rr(ctx, 330, 440, 170, 34, 12, r.chestOpen ? '#54381c' : '#a8743c', '#3a2712');
  ctx.fillStyle = r.keyTaken ? '#5ce8b3' : '#ffd76a';
  ctx.beginPath(); ctx.arc(415, 505, 17, 0, 7); ctx.fill();
  text(ctx, r.keyTaken ? 'peti terbuka ✓' : 'peti terkunci', 415, 545, 17, '#ffffff', 'center', true);
  // gravity lever + counterweight chain
  ctx.strokeStyle = '#cccccc'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(605, 400); ctx.lineTo(605 + (r.leverPulled ? 34 : -34), 470); ctx.stroke();
  ctx.fillStyle = r.leverPulled ? '#5ce8b3' : '#ff6a6a';
  ctx.beginPath(); ctx.arc(605 + (r.leverPulled ? 34 : -34), 470, 20, 0, 7); ctx.fill();
  rr(ctx, 578, 505, 54, 55, 8, '#555f6e', '#222');
  text(ctx, 'tuas gravitasi', 605, 582, 16, '#ffffff', 'center', true);
  // door with three visible locks
  rr(ctx, 700, 170, 150, 390, 14, r.doorOpen ? '#ffe98a' : '#4a3421', room.accent);
  rr(ctx, 722, 196, 106, 150, 10, '#00000033', '#ffffff44');
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(828, 375, 11, 0, 7); ctx.fill();
  const lockRows = [['KEYPAD', r.keypadOpen], ['BENDA', r.keyTaken], ['TUAS', r.leverPulled]];
  lockRows.forEach(([label, open], i) => {
    const y = 405 + i * 48;
    rr(ctx, 718, y, 114, 38, 9, open ? '#1d5c3a' : '#6e1d1d', '#ffffff66');
    text(ctx, `${open ? '🔓' : '🔒'} ${label}`, 775, y + 19, 16, '#ffffff', 'center', true);
  });
  text(ctx, 'PINTU KELUAR', 775, 150, 18, room.accent, 'center', true);
  // loose item, fallen against the gravity wall
  if (!r.looseTaken) {
    const lx = 505 + dx * 290, ly = 375 + dy * 175 + Math.sin(t / 500) * 3;
    ctx.strokeStyle = room.accent; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(505, 360); ctx.lineTo(lx, ly); ctx.stroke(); ctx.setLineDash([]);
    rr(ctx, lx - 40, ly - 40, 80, 80, 16, '#ffffff', room.accent);
    text(ctx, '🔧', lx, ly - 8, 34, '#222', 'center');
    text(ctx, looseItem(s), lx, ly + 58, 15, '#ffffff', 'center', true);
  }
  // hidden star, only in its gravity
  if (!r.starTaken && s.gravity === room.starGravity) {
    text(ctx, '★', 125, 530, 52, '#ffe98a', 'center', true);
    text(ctx, 'bintang!', 125, 568, 15, '#ffe98a', 'center', true);
  }
  // big gravity arrow
  const ax = 460 + dx * 90, ay = 340 + dy * 90;
  ctx.strokeStyle = room.accent; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(460 - dx * 40, 340 - dy * 40); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.fillStyle = room.accent; ctx.beginPath();
  ctx.moveTo(ax + dx * 34, ay + dy * 34);
  ctx.lineTo(ax - dy * 24, ay - dx * 24); ctx.lineTo(ax + dy * 24, ay + dx * 24);
  ctx.closePath(); ctx.fill();
  text(ctx, `GRAVITASI ${GRAVITY_LABEL[s.gravity]}`, 460, 108, 24, room.accent, 'center', true);
  ctx.restore();
}

function drawSidePanel(ctx, s, ui) {
  const room = roomOf(s), r = stateOf(s);
  rr(ctx, 900, 84, 340, 512, 18, '#17122b', '#ffffff33');
  text(ctx, 'PUTAR RUANGANNYA,', 1070, 122, 25, '#ffe98a', 'center', true);
  text(ctx, 'BUKAN KUNCINYA', 1070, 152, 25, '#ffe98a', 'center', true);
  text(ctx, '12 ruang · 36 teka-teki · 24 benda', 1070, 184, 17, '#ffffff', 'center', true);
  text(ctx, '4 arah gravitasi · 3 akhir · 12 bintang', 1070, 208, 17, '#ffffffcc', 'center');
  text(ctx, `Kunci ruangan ini: ${locksOpen(s)}/3 terbuka`, 1070, 244, 19, room.accent, 'center', true);
  const rows = [
    [`1 Keypad — kode dari ${room.clue}`, r.keypadOpen],
    [`2 Benda — kunci dari peti`, r.keyTaken],
    [`3 Tuas — gravitasi ${GRAVITY_LABEL[room.leverGravity]}`, r.leverPulled],
  ];
  rows.forEach(([label, open], i) => text(ctx, `${open ? '✓' : '○'} ${label}`, 925, 272 + i * 26, 16, open ? '#5ce8b3' : '#ffffff'));
  // keypad
  rr(ctx, 915, 356, 310, 150, 14, '#0d0a1d', room.accent);
  text(ctx, r.keypadOpen ? 'KEYPAD TERBUKA ✓' : `KEYPAD  ${ui.code.padEnd(4, '·')}`, 1070, 382, 22, r.keypadOpen ? '#5ce8b3' : '#ffffff', 'center', true);
  for (let i = 0; i < 10; i++) {
    const kx = 945 + (i % 5) * 58, ky = 408 + Math.floor(i / 5) * 48;
    rr(ctx, kx, ky, 48, 40, 8, '#2c2450', '#ffffff44');
    text(ctx, String(i), kx + 24, ky + 20, 20, '#ffffff', 'center', true);
  }
  // gravity buttons
  const dirs = [['left', '◀ KIRI'], ['down', '▼ BAWAH'], ['up', '▲ ATAS'], ['right', '▶ KANAN']];
  dirs.forEach(([dir, label], i) => {
    const bx = 915 + (i % 2) * 160, by = 522 + Math.floor(i / 2) * 40;
    rr(ctx, bx, by, 150, 34, 9, s.gravity === dir ? room.accent : '#2c2450', '#ffffff44');
    text(ctx, label, bx + 75, by + 17, 17, s.gravity === dir ? '#1a1233' : '#ffffff', 'center', true);
  });
}

function drawAtlas(ctx, s) {
  rr(ctx, 40, 84, 1200, 512, 18, '#17122b', '#ffffff33');
  text(ctx, 'PETA 12 RUANG GRAVITASI', 640, 130, 34, '#ffe98a', 'center', true);
  ROOMS_12.forEach((room, i) => {
    const x = 80 + (i % 4) * 295, y = 175 + Math.floor(i / 4) * 135;
    const done = s.perRoom[i].doorOpen, here = i === s.room;
    rr(ctx, x, y, 270, 115, 14, room.wall, here ? '#ffe98a' : '#ffffff44');
    text(ctx, `${i + 1}. ${room.name}`, x + 135, y + 32, 19, '#ffffff', 'center', true);
    text(ctx, done ? '✓ lolos' : here ? '▶ kamu di sini' : 'terkunci', x + 135, y + 62, 17, done ? '#5ce8b3' : room.accent, 'center');
    text(ctx, s.perRoom[i].starTaken ? '★ bintang ditemukan' : '☆ bintang tersembunyi', x + 135, y + 90, 16, '#ffe98a', 'center');
  });
}

function drawWin(ctx, s) {
  rr(ctx, 40, 84, 1200, 512, 18, '#241a4a', '#ffe98a');
  text(ctx, '🌅 KAMU LOLOS!', 640, 190, 64, '#ffe98a', 'center', true);
  const ending = { cepat: 'Akhir Cepat — Lolos Sebelum Fajar', lengkap: 'Akhir Lengkap — 12 Bintang Gravitasi', rahasia: 'Akhir Rahasia — Sang Pembalik Gravitasi' }[s.ending];
  text(ctx, ending, 640, 265, 32, '#ffffff', 'center', true);
  text(ctx, `12 ruang · 36 teka-teki selesai · ★ ${s.stars.length}/12 bintang · ${s.moves} gerakan · ${s.hints} petunjuk`, 640, 330, 24, '#ffffffcc', 'center');
  text(ctx, '3 akhir: Cepat · Lengkap (12 bintang) · Rahasia (12 bintang, tanpa petunjuk, <15 menit)', 640, 385, 20, '#c99dff', 'center');
  text(ctx, 'Tekan ENTER untuk bermain lagi', 640, 460, 22, '#5ce8b3', 'center', true);
}

export function draw(ctx, s, ui, t = 0) {
  ctx.fillStyle = '#0d0a1d'; ctx.fillRect(0, 0, W, H);
  const room = roomOf(s);
  text(ctx, 'GRAVITASI TERBALIK', 40, 34, 30, '#ffe98a', 'left', true);
  text(ctx, `Ruang ${s.room + 1}/12 — ${room.name}`, 470, 34, 22, '#ffffff', 'left', true);
  const mm = String(Math.floor(s.seconds / 60)).padStart(2, '0'), ss = String(s.seconds % 60).padStart(2, '0');
  text(ctx, `★ ${s.stars.length}/12   ⏱ ${mm}:${ss}   Gerakan ${s.moves}`, 1240, 34, 20, '#ffffff', 'right', true);
  // progress dots
  ROOMS_12.forEach((_, i) => {
    ctx.fillStyle = s.perRoom[i].doorOpen ? '#5ce8b3' : i === s.room ? '#ffe98a' : '#ffffff44';
    ctx.beginPath(); ctx.arc(430 + i * 26, 62, 8, 0, 7); ctx.fill();
  });
  if (ui.view === 'atlas') drawAtlas(ctx, s);
  else if (s.finished) drawWin(ctx, s);
  else { drawRoomScene(ctx, s, t); drawSidePanel(ctx, s, ui); }
  // message + inventory bar
  rr(ctx, 40, 608, 1200, 42, 10, '#ffffff14', '#ffffff33');
  wrap(ctx, s.message, 58, 629, 1160, 18, '#ffffff');
  rr(ctx, 40, 658, 1200, 48, 10, '#17122b', '#ffffff33');
  text(ctx, 'INVENTARIS:', 58, 682, 17, '#ffe98a', 'left', true);
  const inv = s.inventory.length ? s.inventory.slice(-4).join('  ·  ') : '(kosong — jatuhkan benda dengan gravitasi)';
  text(ctx, inv, 190, 682, 17, '#ffffff');
  text(ctx, 'Klik · panah gravitasi · H petunjuk · A peta', 1222, 682, 15, '#ffffff99', 'right');
}
