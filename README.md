# The Night Ferry Office — an escape room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/haogeliu/escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/haogeliu/escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape room game in plain static files — no build
step, no libraries, no network requests, no external assets. Open
`game/index.html` in desktop Chrome (or run `node serve.ts` and visit
the printed address) and escape.

You are locked in the night ferry office after hours. The last ferry
sails at 07:42, the office cat is asleep on the crates, and the door
is held by **three locks**:

1. **A brass padlock** on a heavy chain — its key sleeps behind the
   wall vent, which wants a screwdriver, which sits in the locked
   desk drawer, which a bent pin under the rug can persuade.
2. **A keypad** — four digits, hidden in plain sight: the stopped
   wall clock and the tide chart agree on when she sails.
3. **A symbol dial** — three wheels, set to what the stained-glass
   roundels over the window show, left to right.

Everything you need is in the one room, in a single frame: window and
harbour, clock, tide chart, bookshelf, desk and lamp, rug, vent, cat,
and the door with its three locks. Found items collect in the
inventory bar; select one and click where to use it.

## Playing

- **Mouse** — click objects to examine them; click an inventory item
  to select it, then click its target; click the keypad digits and
  the dial arrows.
- **Keyboard** — `H` hint (next step only), `?` help, `Esc` close a
  panel, `R` restart, digits type on the keypad, `1`/`2`/`3` turn
  the dial wheels (`Shift` turns back).
- A hint also surfaces on its own if the room stalls for a while.
- The lamp toggles. The cat judges. Escape before dawn and the ferry
  token in the door frame is yours.

## What's inside

- `game/` — the static game: `index.html` plus ES modules in
  `game/src/`, one clear job each: `puzzles.js` (the lock chain,
  items, hotspots, hints), `room-art.js` (the whole room drawn in
  canvas), `panels.js` (HUD, inventory, keypad/dial/examine panels),
  `audio.js` (synthesised WebAudio clicks, clunks and creaks),
  `shots.js` (screenshot poses), `main.js` (loop and input).
  All art is canvas code; all sound is oscillators. Nothing fetched.
- `screenshots/` — four real browser captures (cover mid-escape,
  keypad, symbol dial, the dawn escape), reproducible via
  `shots.json` (`?shot=cover|keypad|dial|escape`).
- `main.ts` — copies `game/` + `screenshots/` to the output directory
  and writes `dossier.json` with the vendored make.fun library.
  Local check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- `serve.ts` — tiny static server for local play: `node serve.ts`

## Licence

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
