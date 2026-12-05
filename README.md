[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rumahcoklat/word-forge-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rumahcoklat/word-forge-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Forge

**Two halves. One word. Forge them.** A small, complete word game for the
[make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## How to play

The tray holds word halves — SUN, FLOWER, FIRE, FLY … Pick two halves and
forge them into a real compound word before the 90-second clock runs out.

1. **Click two halves** (or press their number keys 1–0), then press **FORGE**
   (or Enter). A real compound word scores points: 10 per letter, plus a
   streak bonus. A dud costs 5 points and shakes the tray.
2. **Forged halves vanish** and fresh ones drop in, so the tray is always
   full. Every 4 words you level up: +8 seconds on the clock, and one more
   decoy half joins the tray.
3. **The twist:** some halves fit **two** words — FIRE makes FIREFLY *and*
   FIREWORK, SUN makes SUNFLOWER *and* SUNSHINE. Spend a half on the wrong
   partner and its other half is stranded. Choose which word to forge.
4. **HINT (H, −5 points)** shows a clue for one word you can forge right now.
   **P** pauses, **R** restarts after a round, **Backspace** clears a pick.

Your best score is kept in the browser. One round, start to finish, in about
90 seconds — no install, no network, no account.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Or open `game/index.html` straight from disk — every script, word and style
is a file under `game/`, so it plays fully offline.

## Layout

- `game/index.html` — the page (one canvas, one status line)
- `game/src/main.js` — boot, the loop, the four screens (title / play / paused / round over)
- `game/src/forge.js` — the rules: the tray, forging, scoring, levels, the clock
- `game/src/words.js` — the compound-word list (70 words, each with a hint clue)
- `game/src/render.js` — everything painted on the canvas, plus hit-testing
- `game/src/input.js` — keyboard and mouse input
- `game/src/random.js` — the seeded random source (`?seed=N` replays a tray)
- `game/src/shots.js` — the staged screenshot scenes (`?shot=start|play|end`)
- `game/src/config.js` — the tuning numbers (clock, tray size, points)
- `main.ts` — the make.fun hand-in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
- `screenshots/` — 3 screenshots of the game, taken from its own code

## License

MIT — see [LICENSE](LICENSE).
