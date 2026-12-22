// Pure escape-room engine: gravity rotation, three chained locks per room, inventory, stars.
// No DOM here, so the headless autopilot plays the exact same rules as the browser.
import { ROOMS_12, ITEMS_24, GRAVITY_DIRS, GRAVITY_LABEL } from './rooms-12.js';

export function newGame(mode = 'kampanye') {
  return {
    mode, room: 0, gravity: 'down', moves: 0, hints: 0, seconds: 0,
    inventory: [], stars: [], finished: false, ending: null,
    perRoom: ROOMS_12.map(() => ({
      clueSeen: false, looseTaken: false, chestOpen: false, keyTaken: false,
      keypadOpen: false, leverPulled: false, doorOpen: false, starTaken: false,
    })),
    message: 'Putar ruangannya, bukan kuncinya. Klik objek untuk memeriksa.',
  };
}

export const roomOf = (s) => ROOMS_12[s.room];
export const stateOf = (s) => s.perRoom[s.room];
export const looseItem = (s) => ITEMS_24[s.room * 2];
export const keyItem = (s) => ITEMS_24[s.room * 2 + 1];
export const locksOpen = (s) => {
  const r = stateOf(s);
  return (r.keypadOpen ? 1 : 0) + (r.keyTaken ? 1 : 0) + (r.leverPulled ? 1 : 0);
};

function say(s, msg) { s.message = msg; return msg; }

export function setGravity(s, dir) {
  if (!GRAVITY_DIRS.includes(dir) || s.finished) return s.message;
  if (dir === s.gravity) return say(s, `Gravitasi sudah ke ${GRAVITY_LABEL[dir]}.`);
  s.gravity = dir; s.moves++;
  const room = roomOf(s), r = stateOf(s);
  if (!r.looseTaken && dir === room.looseGravity)
    return say(s, `Benda lepas jatuh ke ${GRAVITY_LABEL[dir]}: ${looseItem(s)} kini terjangkau! Klik untuk mengambil.`);
  if (!r.starTaken && dir === room.starGravity)
    return say(s, 'Sesuatu berkilau di sudut ruangan… bintang tersembunyi terlihat!');
  return say(s, `Gravitasi berputar ke ${GRAVITY_LABEL[dir]}. Perabot bergeser, benda lepas jatuh.`);
}

export function rotateGravity(s, step) {
  const i = GRAVITY_DIRS.indexOf(s.gravity);
  return setGravity(s, GRAVITY_DIRS[(i + step + 4) % 4]);
}

export function inspectClue(s) {
  const room = roomOf(s), r = stateOf(s); s.moves++;
  r.clueSeen = true;
  return say(s, `${room.clueHint}: ${room.code.split('').join(' · ')} — petunjuk tersembunyi di depan mata.`);
}

export function takeLooseItem(s) {
  const room = roomOf(s), r = stateOf(s); s.moves++;
  if (r.looseTaken) return say(s, `${looseItem(s)} sudah di inventaris.`);
  if (s.gravity !== room.looseGravity)
    return say(s, `${looseItem(s)} masih menempel jauh di dinding. Benda lepas hanya jatuh ke arah gravitasi yang tepat.`);
  r.looseTaken = true; s.inventory.push(looseItem(s));
  return say(s, `Diambil: ${looseItem(s)}. Peti terkunci di ruangan ini mungkin membutuhkannya.`);
}

export function openChest(s) {
  const r = stateOf(s); s.moves++;
  if (r.keyTaken) return say(s, 'Peti sudah kosong.');
  if (!r.looseTaken) return say(s, `Peti terkunci rapat. Lubangnya berbentuk ${looseItem(s)}.`);
  r.chestOpen = true; r.keyTaken = true; s.inventory.push(keyItem(s));
  return say(s, `Peti terbuka dengan ${looseItem(s)}! Di dalamnya: ${keyItem(s)} — kunci kedua terbuka.`);
}

export function enterCode(s, code) {
  const room = roomOf(s), r = stateOf(s); s.moves++;
  if (r.keypadOpen) return say(s, 'Kunci keypad sudah terbuka.');
  if (code !== room.code) return say(s, 'Keypad berbunyi salah. Petunjuknya ada di ruangan ini, di depan mata.');
  r.keypadOpen = true;
  return say(s, 'Klik! Baut pertama terbuka — kunci keypad selesai.');
}

export function pullLever(s) {
  const room = roomOf(s), r = stateOf(s); s.moves++;
  if (r.leverPulled) return say(s, 'Tuas pemberat sudah tertarik.');
  if (s.gravity !== room.leverGravity)
    return say(s, `Pemberat tidak bergerak. Tuas hanya bekerja saat gravitasi ke ${GRAVITY_LABEL[room.leverGravity]}.`);
  r.leverPulled = true;
  return say(s, 'Pemberat jatuh, rantai berderak — baut ketiga terbuka!');
}

export function takeStar(s) {
  const room = roomOf(s), r = stateOf(s); s.moves++;
  if (r.starTaken) return say(s, 'Bintang ruangan ini sudah diambil.');
  if (s.gravity !== room.starGravity) return say(s, 'Tidak ada kilau di sudut itu sekarang.');
  r.starTaken = true; s.stars.push(s.room);
  return say(s, `Bintang Gravitasi ${s.stars.length}/12 ditemukan!`);
}

export function openDoor(s) {
  const r = stateOf(s); s.moves++;
  const missing = [];
  if (!r.keypadOpen) missing.push('kunci keypad');
  if (!r.keyTaken) missing.push(`kunci benda (${keyItem(s)})`);
  if (!r.leverPulled) missing.push('tuas pemberat gravitasi');
  if (missing.length) return say(s, `Pintu masih terkunci: ${missing.join(', ')}.`);
  r.doorOpen = true;
  if (s.room === ROOMS_12.length - 1) {
    s.finished = true;
    s.ending = s.stars.length === 12 && s.hints === 0 && s.seconds <= 900 ? 'rahasia'
      : s.stars.length === 12 ? 'lengkap' : 'cepat';
    return say(s, 'Pintu Langit terbuka. Kamu lolos!');
  }
  s.room++; s.gravity = 'down';
  return say(s, `Pintu terbuka! Ruang ${s.room + 1}/12: ${roomOf(s).name}. Gravitasi kembali ke bawah.`);
}

export function useHint(s) {
  const room = roomOf(s), r = stateOf(s); s.hints++;
  if (!r.clueSeen) return say(s, `Petunjuk: periksa ${room.clue}.`);
  if (!r.looseTaken) return say(s, `Petunjuk: putar gravitasi ke ${GRAVITY_LABEL[room.looseGravity]} lalu ambil ${looseItem(s)}.`);
  if (!r.keyTaken) return say(s, `Petunjuk: pakai ${looseItem(s)} pada peti.`);
  if (!r.keypadOpen) return say(s, `Petunjuk: kode keypad ada di ${room.clue}.`);
  if (!r.leverPulled) return say(s, `Petunjuk: gravitasi ke ${GRAVITY_LABEL[room.leverGravity]}, lalu tarik tuas.`);
  return say(s, `Petunjuk: semua baut terbuka — klik pintu dengan ${keyItem(s)}.`);
}

// Headless autopilot: solves every room through the public actions only.
export function autopilotSolve(s, { stars = true } = {}) {
  const trace = [];
  for (let guard = 0; guard < 500 && !s.finished; guard++) {
    const room = roomOf(s);
    trace.push(inspectClue(s));
    trace.push(setGravity(s, room.looseGravity));
    trace.push(takeLooseItem(s));
    trace.push(openChest(s));
    trace.push(enterCode(s, room.code));
    trace.push(setGravity(s, room.leverGravity));
    trace.push(pullLever(s));
    if (stars) { trace.push(setGravity(s, room.starGravity)); trace.push(takeStar(s)); }
    trace.push(openDoor(s));
  }
  return trace;
}
