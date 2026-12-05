// Word Forge — the screenshot scenes behind ?shot=start|play|end. Each one plays
// the real rules forward from a fresh forge with a fixed seed, so the frame is
// what a short game really looks like and the same seed always gives the same
// frame. The play scene forges six words, leaves one tile selected and the
// clock half run down; the end scene forges a few more, then lets the clock
// run out, so the round-over screen shows a real score and real words.
import { forgeableIn } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Forge one real word from the tray, if any pair is there. */
function forgeOne(forge) {
  const state = forge.state;
  const pairs = forgeableIn(state.tray.map((t) => t.half));
  if (pairs.length === 0) return false;
  const pair = pairs[0];
  const a = state.tray.find((t) => t.half === pair.a);
  const b = state.tray.find((t) => t.half === pair.b);
  if (a === undefined || b === undefined) return false;
  forge.select(a.id);
  forge.select(b.id);
  return forge.forge() !== 'none';
}

/** Run the clock forward `seconds`, in small steps. */
function runClock(forge, seconds) {
  for (let t = 0; t < seconds; t += 1 / 30) forge.step(1 / 30);
}

/**
 * Set `forge` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, forge) {
  forge.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const forges = name === 'end' ? 9 : 6;
  for (let i = 0; i < forges; i += 1) {
    forgeOne(forge);
    runClock(forge, 4.5);
  }
  if (name === 'end') {
    // A last hint, then the clock runs out: the over screen shows the score,
    // the streak and the words this run actually forged.
    forge.hint();
    runClock(forge, 999);
    // The staged run beat its own best: show the NEW BEST badge, as a real
    // first round that sets a best score would.
    forge.state.newBest = forge.state.score > 0;
    return { screen: SCREEN_OVER, best: forge.state.score };
  }
  // Leave one tile selected, so the play shot shows the selection state too.
  const first = forge.state.tray[0];
  if (first !== undefined) forge.select(first.id);
  return { screen: SCREEN_PLAY, best: forge.state.score };
}
