# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/sularno67/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/sularno67/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game for the make.fun bounty
`turkey-run-game-01`. Thanksgiving is tonight, the farmer has the oven on
and the carving knife out — and you are the main course. Run 1800 m from
the farmyard, through the barn, past the kitchen oven, and reach the
forest. Don't get caught!

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). No network requests, no build step — every asset
is a file under `game/` or drawn in code, and all sound is synthesised
with WebAudio.

- **← → / A D** — shuffle left and right
- **SPACE / ↑ / W** — jump fences, hay bales and the oven
- **↓ / S** — slide, or hide in a haystack when one is near
- **SHIFT** — dash (short burst, then it needs a rest)
- **Click** — high on the screen to jump, low to slide
- **P** pause · **M** sound on/off · **H** help

## The game

- **Three stages that get harder:** the farmyard, the barn, then the
- kitchen, where the oven itself is an obstacle and the knives fall faster.
- **The farmer chases, searches and corners:** every stumble lets him
- close in; a clean run pushes him back. Hide in a haystack and he paces
- around searching while you slip away. If he reaches you, it's CAUGHT.
- **Dangers:** fences, hay bales, falling carving knives (mind the red X
- marking where they land) and the glowing kitchen oven.
- **Score:** distance, corn (+25 each), stage bonuses (+250), and +500
- for escaping. Three lives (hearts).
- **Screens:** title screen, in-play HUD (score / distance / lives /
- stage / farmer proximity / progress bar to freedom), and caught or
- escaped end screens with restart.

## Structure

One clear job per file, named for what it does, all vanilla JS/canvas:

| File | Job |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/main.js` | Bootstrap and frame loop |
| `game/src/config.js` | Tuning, stages, palette |
| `game/src/game.js` | State machine, scoring, collisions |
| `game/src/turkey.js` | The player: physics and drawing |
| `game/src/farmer.js` | The chaser: chase / search / corner AI |
| `game/src/obstacles.js` | Spawning, knives, oven, corn, haystacks |
| `game/src/world.js` | Parallax farm / barn / kitchen backdrop |
| `game/src/hud.js` | HUD, title, pause, help and end screens |
| `game/src/input.js` | Keyboard and mouse intents |
| `game/src/audio.js` | Synthesised sound and music |
| `game/src/shots.js` | Screenshot staging (`?shot=start\|play\|kitchen\|end`) |

## Screenshots

`shots.json` maps each screenshot to the `?shot=` stage that renders it
from the game's own code. Capture them at 1280×720 from a headless
browser against a local static server.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
