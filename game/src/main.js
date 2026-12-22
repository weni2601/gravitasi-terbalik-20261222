// GRAVITASI TERBALIK — entry point: input, keypad, screenshot presets, autopilot demo.
// Twist: putar gravitasi ruangan (bawah/kiri/atas/kanan); benda lepas jatuh, kunci terjangkau.
import { ROOMS_12 } from './rooms-12.js';
import * as E from './engine-gravity.js';
import { draw, hotspots, W, H } from './render-room.js';
import { sfx, toggleMute } from './audio-synth.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
let s = E.newGame();
const ui = { view: 'room', code: '' };
const params = new URLSearchParams(location.search);

// Screenshot presets (?shot=cover|keypad|atlas|win): real game states, played by the engine.
function preset(name) {
  if (name === 'cover') {
    E.inspectClue(s); E.setGravity(s, ROOMS_12[0].looseGravity); E.takeLooseItem(s);
    E.openChest(s); E.setGravity(s, 'left');
    s.seconds = 134;
    s.message = 'Kunci benda terbuka! Gravitasi KIRI: perabot menempel di dinding. Tinggal keypad + tuas.';
  } else if (name === 'keypad') {
    for (let i = 0; i < 2; i++) { // finish rooms 1-2, stand in room 3
      const room = ROOMS_12[s.room];
      E.inspectClue(s); E.setGravity(s, room.looseGravity); E.takeLooseItem(s); E.openChest(s);
      E.enterCode(s, room.code); E.setGravity(s, room.leverGravity); E.pullLever(s); E.openDoor(s);
    }
    E.inspectClue(s); E.setGravity(s, 'up'); ui.code = ROOMS_12[s.room].code.slice(0, 2);
    s.seconds = 402;
    s.message = 'Observatorium terbalik: gravitasi ATAS, kode dari peta bintang masuk ke keypad…';
  } else if (name === 'atlas') {
    for (let i = 0; i < 5; i++) {
      const room = ROOMS_12[s.room];
      E.inspectClue(s); E.setGravity(s, room.looseGravity); E.takeLooseItem(s); E.openChest(s);
      E.enterCode(s, room.code); E.setGravity(s, room.leverGravity); E.pullLever(s);
      E.setGravity(s, room.starGravity); E.takeStar(s); E.openDoor(s);
    }
    ui.view = 'atlas'; s.seconds = 655;
    s.message = 'Peta progres: 5 dari 12 ruang lolos, 5 bintang gravitasi ditemukan.';
  } else if (name === 'win') {
    s.seconds = 812; E.autopilotSolve(s);
  }
}
if (params.has('shot')) preset(params.get('shot'));
if (params.has('demo')) { // headless verification: autopilot must finish all 12 rooms
  const t0 = performance.now();
  E.autopilotSolve(s);
  window.__demo = { finished: s.finished, ending: s.ending, stars: s.stars.length, moves: s.moves, ms: Math.round(performance.now() - t0) };
  console.log('DEMO', JSON.stringify(window.__demo));
}

function act(fn, sound) { const before = s.message; fn(); if (sound) sound(); if (s.finished) sfx.win(); return before; }

function clickAt(x, y) {
  if (ui.view === 'atlas') { ui.view = 'room'; return; }
  if (s.finished) return;
  // gravity buttons (side panel)
  const dirs = ['left', 'down', 'up', 'right'];
  for (let i = 0; i < 4; i++) {
    const bx = 915 + (i % 2) * 160, by = 522 + Math.floor(i / 2) * 40;
    if (x >= bx && x <= bx + 150 && y >= by && y <= by + 34) return act(() => E.setGravity(s, dirs[i]), sfx.gravity);
  }
  // keypad digits
  for (let i = 0; i < 10; i++) {
    const kx = 945 + (i % 5) * 58, ky = 408 + Math.floor(i / 5) * 48;
    if (x >= kx && x <= kx + 48 && y >= ky && y <= ky + 40) {
      ui.code = (ui.code + i).slice(-4); sfx.click();
      if (ui.code.length === 4) {
        const ok = ui.code === ROOMS_12[s.room].code;
        act(() => E.enterCode(s, ui.code), ok ? sfx.unlock : sfx.wrong);
        ui.code = '';
      }
      return;
    }
  }
  for (const h of hotspots(s)) {
    if (x < h.x || x > h.x + h.w || y < h.y || y > h.y + h.h) continue;
    if (h.id === 'clue') return act(() => E.inspectClue(s), sfx.click);
    if (h.id === 'loose') return act(() => E.takeLooseItem(s), sfx.pickup);
    if (h.id === 'chest') return act(() => E.openChest(s), sfx.unlock);
    if (h.id === 'lever') return act(() => E.pullLever(s), sfx.lock);
    if (h.id === 'star') return act(() => E.takeStar(s), sfx.star);
    if (h.id === 'door') return act(() => E.openDoor(s), sfx.unlock);
    if (h.id === 'keypad') { s.message = 'Ketik 4 digit kode pada keypad (atau keyboard). Petunjuknya di ruangan ini.'; return; }
  }
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  clickAt((e.clientX - rect.left) * W / rect.width, (e.clientY - rect.top) * H / rect.height);
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'q') act(() => E.rotateGravity(s, -1), sfx.gravity);
  else if (k === 'e') act(() => E.rotateGravity(s, 1), sfx.gravity);
  else if (['1', '2', '3', '4'].includes(k) && ui.code === '' && e.shiftKey === false && params.get('keys') === 'gravity')
    act(() => E.setGravity(s, ['down', 'left', 'up', 'right'][Number(k) - 1]), sfx.gravity);
  else if (/^[0-9]$/.test(k)) { // digits go to the keypad
    ui.code = (ui.code + k).slice(-4); sfx.click();
    if (ui.code.length === 4) { const ok = ui.code === ROOMS_12[s.room].code; act(() => E.enterCode(s, ui.code), ok ? sfx.unlock : sfx.wrong); ui.code = ''; }
  }
  else if (k === 'arrowleft') act(() => E.setGravity(s, 'left'), sfx.gravity);
  else if (k === 'arrowright') act(() => E.setGravity(s, 'right'), sfx.gravity);
  else if (k === 'arrowup') act(() => E.setGravity(s, 'up'), sfx.gravity);
  else if (k === 'arrowdown') act(() => E.setGravity(s, 'down'), sfx.gravity);
  else if (k === 'h') act(() => E.useHint(s), sfx.click);
  else if (k === 'a') ui.view = ui.view === 'atlas' ? 'room' : 'atlas';
  else if (k === 'm') s.message = toggleMute() ? 'Suara mati.' : 'Suara hidup.';
  else if (k === 'enter' && s.finished) { s = E.newGame(s.mode); ui.code = ''; ui.view = 'room'; }
});

let last = performance.now(), acc = 0;
function frame(now) {
  acc += now - last; last = now;
  if (acc >= 1000 && !s.finished && !params.has('shot')) { s.seconds++; acc = 0; }
  draw(ctx, s, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__game = { get state() { return s; }, clickAt };
