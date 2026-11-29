# Lullock — the bedtime puzzle that dims you to sleep
[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Kiowayyy2109/makefun-lullock-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Kiowayyy2109/makefun-lullock-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
Lullock is one slow rotating puzzle for the end of the day. Drag the moon dial, gently, and settle each of six crescent moons into its nest. As they find their homes the scene gradually dims, the soft pad underneath gradually quiets, and the session closes on three slow breaths — in for four, out for six — then good night. No score, no timer, no fail state, no fast action: a calm wind-down for an adult who plays to switch off.
## Run it
Serve `game/` with any static server and open `index.html` in desktop Chrome. For example:
```sh
cd game && python3 -m http.server 8080
```
Then open http://localhost:8080. No install, no network: every script, sound and image is a file under `game/` or made in code. Drag the dial with the mouse (or turn it with the arrow keys), and press Space to begin. Sound starts on the first click or keypress; the `sound on/off` button mutes it.
## How a session goes
1. **Title** — the dial sits bright under a soft moon. Click or press Space.
2. **The puzzle** — drag the dial slowly. A crescent settles only when it lingers, unhurried, inside its nest's window, so hurrying never settles anything. Each settled crescent deepens the dusk a little and quiets the pad a little, smoothly — never in a jump.
3. **The breathing cue** — when all six crescents are home, a circle breathes with you: in for four seconds, a short hold, out for six, three times. Then: good night.
## Files
- `game/index.html` + `game/styles.css` — the page and its calm styling
- `game/src/config.js` — every tuning number and colour
- `game/src/puzzle.js` — the dial, the drag, and the settling rule
- `game/src/render.js` — the night sky, the dial, and the dimming
- `game/src/audio.js` — the pad, the chimes and the breathing tone (Web Audio, made in code)
- `game/src/breath.js` — the closing breathing cue
- `game/src/shots.js` — the screenshot scenes (`?shot=start|dim|breath`)
- `game/src/main.js` — boot and the one loop
- `main.ts` — hands the app in: copies `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — three real renders: the bright opening, the dimmed middle, the breathing cue
---
<sub>Entered on [make.fun](https://make.fun/?ref=8b9bbsfs&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
---
