// GRAVITASI TERBALIK — data tables: 12 rooms, 36 puzzles, 24 items, 12 hidden stars.
// Every count claimed on the cover and README is counted from these tables by the test script.
export const GRAVITY_DIRS = ['down', 'left', 'up', 'right'];
export const GRAVITY_LABEL = { down: 'BAWAH ▼', left: 'KIRI ◀', up: 'ATAS ▲', right: 'KANAN ▶' };

// 24 inventory items: two per room. The loose item only falls into reach in one gravity;
// the key item hides in the chest that the loose item opens, and unlocks the door.
export const ITEMS_24 = [
  'obeng kuningan', 'kunci perpustakaan', 'sendok perak', 'kunci dapur',
  'lensa teleskop', 'kunci observatorium', 'kait jangkar', 'kunci kabin',
  'roda gigi kecil', 'kunci menara jam', 'tabung reagen', 'kunci laboratorium',
  'tiket emas', 'kunci gerbong', 'gunting kebun', 'kunci rumah kaca',
  'pegas mainan', 'kunci gudang', 'sikat pasir', 'kunci kuil',
  'koin token', 'kunci stasiun', 'prisma langit', 'kunci pintu langit',
];

// 12 rooms. code: keypad code hidden in plain sight on the clue object.
// looseGravity: gravity that drops the loose item into reach.
// leverGravity: gravity that lets the counterweight pull the third bolt.
// starGravity: gravity that reveals the hidden star.
export const ROOMS_12 = [
  { name: 'Perpustakaan Terbalik', wall: '#3b2d4f', floor: '#241a33', accent: '#e8b34b', clue: 'jam dinding', clueHint: 'Jarum jam berhenti di angka-angka ini', code: '3141', looseGravity: 'left', leverGravity: 'up', starGravity: 'right', prop: 'rak buku raksasa' },
  { name: 'Dapur Langit', wall: '#4f2d2d', floor: '#331a1a', accent: '#ff9d5c', clue: 'resep di kulkas', clueHint: 'Takaran resep ditulis besar-besar', code: '2507', looseGravity: 'up', leverGravity: 'right', starGravity: 'left', prop: 'panci melayang' },
  { name: 'Observatorium', wall: '#1d2b4f', floor: '#121c33', accent: '#7fd4ff', clue: 'peta bintang', clueHint: 'Empat bintang paling terang berurutan', code: '1984', looseGravity: 'right', leverGravity: 'down', starGravity: 'up', prop: 'teleskop kuningan' },
  { name: 'Kabin Kapal Karam', wall: '#1d4038', floor: '#122a24', accent: '#5ce8b3', clue: 'kompas retak', clueHint: 'Arah mata angin terukir di bingkai', code: '0420', looseGravity: 'down', leverGravity: 'left', starGravity: 'right', prop: 'roda kemudi kapal' },
  { name: 'Menara Jam', wall: '#4a3a1d', floor: '#2e2412', accent: '#ffd76a', clue: 'lonceng kecil', clueHint: 'Ukiran di lonceng: dentang terakhir', code: '1212', looseGravity: 'left', leverGravity: 'down', starGravity: 'up', prop: 'pendulum raksasa' },
  { name: 'Laboratorium', wall: '#23402a', floor: '#162a1b', accent: '#9dff6a', clue: 'tabung ukur', clueHint: 'Ketinggian cairan berwarna berurutan', code: '7351', looseGravity: 'up', leverGravity: 'left', starGravity: 'right', prop: 'mesin gelembung' },
  { name: 'Kereta Malam', wall: '#33244a', floor: '#201631', accent: '#c99dff', clue: 'jadwal kereta', clueHint: 'Jam keberangkatan dilingkari merah', code: '2305', looseGravity: 'right', leverGravity: 'up', starGravity: 'down', prop: 'kursi beludru' },
  { name: 'Rumah Kaca', wall: '#1f4a3a', floor: '#143025', accent: '#a8ff7f', clue: 'bunga matahari', clueHint: 'Kelopak yang mekar menghitung sendiri', code: '8642', looseGravity: 'down', leverGravity: 'right', starGravity: 'left', prop: 'pohon jeruk kerdil' },
  { name: 'Gudang Mainan', wall: '#4a2440', floor: '#2e1628', accent: '#ff8fd4', clue: 'kotak musik', clueHint: 'Nada terakhir terukir di tutupnya', code: '1357', looseGravity: 'left', leverGravity: 'right', starGravity: 'down', prop: 'kuda kayu' },
  { name: 'Kuil Pasir', wall: '#54401d', floor: '#362812', accent: '#ffcf7f', clue: 'hieroglif dinding', clueHint: 'Empat simbol terbesar di dinding', code: '9021', looseGravity: 'up', leverGravity: 'down', starGravity: 'left', prop: 'patung kucing batu' },
  { name: 'Stasiun Bawah Tanah', wall: '#26303d', floor: '#171e27', accent: '#6ab8ff', clue: 'papan rute', clueHint: 'Nomor jalur yang menyala bergantian', code: '5566', looseGravity: 'right', leverGravity: 'left', starGravity: 'up', prop: 'bangku besi panjang' },
  { name: 'Pintu Langit', wall: '#2a1d4f', floor: '#1a1233', accent: '#ffe98a', clue: 'cermin awan', clueHint: 'Pantulan terakhir sebelum fajar', code: '2026', looseGravity: 'down', leverGravity: 'up', starGravity: 'right', prop: 'tangga awan' },
];

// 36 puzzles: three chained locks per room (clue->keypad, item->chest->key, gravity->lever).
export const PUZZLES_36 = ROOMS_12.flatMap((room, i) => [
  { room: i, kind: 'observasi-keypad', name: `Baca ${room.clue}, buka kunci keypad ${room.name}` },
  { room: i, kind: 'benda-peti-kunci', name: `Jatuhkan ${ITEMS_24[i * 2]} dengan gravitasi, buka peti, ambil ${ITEMS_24[i * 2 + 1]}` },
  { room: i, kind: 'gravitasi-tuas', name: `Putar gravitasi ke ${GRAVITY_LABEL[room.leverGravity]}, tarik tuas pemberat ${room.name}` },
]);

export const ENDINGS_3 = [
  { id: 'cepat', name: 'Akhir Cepat — Lolos Sebelum Fajar', need: 'Selesaikan 12 ruang' },
  { id: 'lengkap', name: 'Akhir Lengkap — 12 Bintang Gravitasi', need: 'Selesaikan 12 ruang dan temukan 12 bintang tersembunyi' },
  { id: 'rahasia', name: 'Akhir Rahasia — Sang Pembalik Gravitasi', need: '12 bintang, tanpa petunjuk, di bawah 15 menit' },
];

export const MODES_3 = [
  { id: 'kampanye', name: 'Kampanye 12 Ruang' },
  { id: 'kilat', name: 'Kilat 10 Menit' },
  { id: 'zen', name: 'Zen Tanpa Timer' },
];
