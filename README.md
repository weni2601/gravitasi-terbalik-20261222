# 🌀 GRAVITASI TERBALIK — 12 ruang · 36 teka-teki · 24 benda · 4 arah gravitasi · 3 akhir · 12 bintang tersembunyi

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/weni2601/gravitasi-terbalik-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/weni2601/gravitasi-terbalik-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

**Twist — PUTAR RUANGANNYA, BUKAN KUNCINYA.** You rotate the room's gravity
(down / left / up / right) and loose objects fall to the new wall: the tool you
need, the counterweight lever and the hidden star are each only reachable in
one gravity. Every room is one complete frame with **three chained locks** —
a **keypad** whose code hides in plain sight on a clock, star map or recipe;
an **item lock** (gravity-drop a tool, open the chest, take the key); and a
**gravity lever** that only moves when the room falls the right way.

Escape 12 rooms from Perpustakaan Terbalik to Pintu Langit: click objects,
rotate gravity with arrow keys / Q / E, type the keypad code, collect the
inventory, and hunt the 12 hidden gravity stars.

## Depth (all implemented, counted from the data tables in `game/src/rooms-12.js`)

- **12 ruang (rooms)**, each its own palette, clue object and gravity solution
- **36 teka-teki (puzzles)** — 3 chained locks per room: observasi-keypad, benda-peti-kunci, gravitasi-tuas
- **24 benda inventaris (items)** — 2 per room, every one actually used
- **4 arah gravitasi** in every room; loose items, lever and star each answer to a different one
- **12 bintang tersembunyi**, one per room, visible only in its star gravity
- **3 akhir (endings)** — Cepat, Lengkap (12 stars), Rahasia (12 stars, no hints, under 15 minutes)
- **3 mode** — Kampanye 12 Ruang, Kilat 10 Menit, Zen Tanpa Timer
- Tiered hints, timer, move counter, progress map (A), synthesized sound (M mute)

## Controls

Click objects / keypad / gravity buttons · `←↑↓→` or `Q`/`E` rotate gravity ·
`0-9` keypad code · `H` hint · `A` map of 12 rooms · `M` mute · `ENTER` replay.

## Measured playthrough (headless autopilot, same engine as the browser)

The autopilot in `game/src/engine-gravity.js` solves all 12 rooms through the
public actions only — clue, gravity drop, chest, keypad, lever, star, door —
finishing with 12/12 stars. Depth counts verified from the data tables by
script; all JS passes `node --check`; no network calls in `game/`.

## Run

Open `game/index.html` in a browser (static, no build step, no dependencies),
or run the entry program: `node main.ts` copies `game/` + `screenshots/` to
the output directory and writes `dossier.json`.

MIT licensed — see `LICENSE`.
