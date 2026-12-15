# lantern-harbor-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idx8888/lantern-harbor-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/idx8888/lantern-harbor-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Lantern Harbor: a cozy spot-the-difference game across three hand-drawn harbor scenes — a fishing harbor at dusk, a lantern-lit night market, and a lighthouse cove at dawn. Each scene hides exactly seven quiet changes between its two pictures. Every scene is painted procedurally on canvas (vector shapes, gradients and glow), so the game is fully original and plays offline with no assets and no network.

## How to play

- Click a difference in **either** picture — it is ringed in gold, with a check badge and sparkles, on **both** panels at once.
- The counter always shows how many you found and how many remain, with a progress dot per difference.
- Chain finds to raise your combo multiplier (up to ×5); a wrong click resets the combo, costs 25 points and 5 seconds, and shakes the panel with a red X.
- You have 3:00 per scene. The clock turns amber under a minute and pulses red under 30 seconds.
- Three hints per scene pulse a ring around a still-hidden difference, at a cost of 150 points.
- Clear all three scenes (21 differences) for the Harbor Master screen: final score, total time, accuracy and mistakes. Time left converts to bonus points at each scene's end.

Controls: mouse to click · `H` hint · `R` restart scene · `1`/`2`/`3` jump to a scene · `M` mute · `Enter` confirm. Sound is synthesized with WebAudio — find chimes rise with your combo.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server works too: serve the `game/` folder and open `index.html`. No build step, no dependencies, no network requests.

Screenshot states are built in for reproducibility: `?shot=play`, `?shot=market`, `?shot=lighthouse` and `?shot=complete` (see `shots.json`).

## Layout

- `game/index.html` + `game/src/` — the game: `levels.js` (the 21 designed-in differences), one painter per scene (`scene-harbor.js`, `scene-market.js`, `scene-lighthouse.js`), shared `primitives.js`, `render.js` (HUD, panels, markers), `audio.js` (WebAudio synth) and `game.js` (state, timer, scoring, input).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play.
- `screenshots/` — four real renders of the game; the first is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?ref=9nd3wb6c&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
