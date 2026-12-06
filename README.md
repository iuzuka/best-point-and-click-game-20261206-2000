# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/iuzuka/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/iuzuka/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Keeper's Last Light** — a point-and-click adventure in a lighthouse lamp room on a stormy night. Old Tomas, the keeper, has one night to put the light back: fit the spare lens from the sea chest into the great lamp, then strike a match to it before dawn. A painted scene with a character, three hotspots that look usable, a dialogue line, and an inventory strip with two objects — a brass key and a box of matches.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — click the lamp, the chest and the window to explore; click an inventory item, then click where to use it. Keys: 1 / 2 select items, Esc pauses, R restarts after the win.

## How it is built

Plain static files, no library and no network request: `game/index.html` with ES modules under `game/src/` — `config.js` (tuning and layout), `world.js` (state and verbs), `dialogue.js` (the keeper's lines), `render.js` (the painted lamp room), `input.js`, `sound.js` (WebAudio chimes) and `shots.js` (deterministic screenshot scenes). `main.ts` hands the game in with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9p6337rb&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
