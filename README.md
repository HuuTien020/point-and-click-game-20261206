# point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/HuuTien020/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/HuuTien020/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lighthouse Keeper's Last Night** — a complete original point-and-click game in one painted scene. Elias the lighthouse keeper works his last night on the rock: read the tide chart, open the iron safe with the brass key, and light the lamp with the oil can before the relief boat comes at dawn. One scene, three hotspots, one talking keeper, two inventory items, one chain of puzzles solved from the story.

## Run it

```sh
python3 -m http.server --directory game 8080
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: every file the game loads lives under `game/`. Click things, pick up items with keys `1`/`2`, press `Esc` to close a panel, `R` to restart after the ending.

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `game/index.html` — the page shell (canvas + module script, nothing else).
- `game/src/config.js` — constants: palette, hotspot geometry, dialogue, tide data.
- `game/src/state.js` — the game's state, pure data.
- `game/src/world.js` — the puzzle logic: hotspots, items, the key → safe → oil → lamp chain.
- `game/src/render.js` — every pixel, drawn in code (sky, sea, lighthouse, keeper, panels).
- `game/src/input.js` — mouse + keyboard.
- `game/src/audio.js` — tiny synthesized sounds, no audio files.
- `game/src/shots.js` — screenshot mode (`?shot=start|chart|safe|end`) for the game's own captures.
- `screenshots/` — 4 real renders of the game, the first one the cover.
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged from the kit.
- `shots.json` — the screenshot list and the query that renders each one.

## Screenshots

1. `1-start.jpg` — the scene at dusk: lighthouse, keeper, three hotspots, opening line, inventory with key and oil can.
2. `2-chart.jpg` — the tide chart panel open.
3. `3-safe.jpg` — the safe open, the keeper's note.
4. `4-end.jpg` — the lamp lit, beam sweeping, relief boat on the horizon.

---

<sub>Entered on [make.fun](https://make.fun/?ref=huu-tien-nguyen&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
