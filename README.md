# Little Worlds — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cryptokom-tech/little-worlds-spot-the-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/cryptokom-tech/little-worlds-spot-the-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game for the [make.fun bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400) ([bounty page](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)): two near-identical hand-drawn pictures side by side, seven sneaky differences in each of three scenes, a countdown, a score with streak bonuses, hints, and synthesized sounds. Playable offline in a desktop browser from static files — keyboard and mouse, no network requests.

## Play

Serve `game/` with any static server, or run `node serve.ts` and open http://localhost:8080.

- **Harbor at Dawn** (Easy), **Night Market** (Medium), **Garden Tea Party** (Tricky) — 7 differences each, 21 in all.
- Click a difference in either picture. Found differences get a green ring and tick on both pictures; the footer counts how many are left.
- 150 seconds a scene. A wrong click costs 25 points and 5 seconds. Hints (H) cost 50 points, 3 per scene. A find streak earns bonus points; clearing a scene earns a time bonus.
- Keyboard: `H` hint, `R` restart scene, `N` next scene, `M` sound, `1`–`3` pick a scene, `Esc` back to the title.

## Layout

- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` + `game/src/` — the game, plain ES modules, no libraries:
  - `config.js` — canvas size, panel geometry, rules, palette.
  - `random.js` — seeded RNG for reproducible scenes.
  - `shapes.js` — shared canvas drawing helpers (clouds, gulls, cats, lanterns, flowers, butterflies).
  - `scenes.js` — the three scenes and their 21 differences.
  - `audio.js` — WebAudio synth sounds, no audio files.
  - `game.js` — rules and state machine (finds, streaks, hints, timer, score).
  - `render.js` — header, panels, markers, footer counter, overlays.
  - `input.js` — mouse and keyboard.
  - `shots.js` — deterministic poses for the four screenshots.
  - `main.js` — bootstrap and frame loop.
- `screenshots/` — four real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — tiny static server for local play.

## License

MIT — see [LICENSE](LICENSE).
