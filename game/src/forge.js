// Word Forge — the forge itself: the tray of word-part tiles, the clock, the
// score, the streak and the level. Pure rules, no drawing and no input: the
// renderer paints whatever this holds, and main.js feeds it clicks and keys.
//
// Dealing: the tray always holds TRAY_SIZE tiles and always has at least one
// forgeable pair. Forging a word spends its two halves; fresh halves drop in
// to refill the tray — a new pair's halves first, then decoys (halves whose
// partner is not on the tray). Each level adds one more decoy, so the tray
// gets harder to read as the forge heats up.
import {
  HINT_COST,
  LEVEL_TIME_BONUS,
  LEVEL_UP_EVERY,
  POINTS_PER_LETTER,
  ROUND_SECONDS,
  START_DECOYS,
  STREAK_BONUS,
  TRAY_SIZE,
  WRONG_PENALTY,
} from './config.js';
import { ALL_HALVES, COMPOUNDS, findCompound, forgeableIn } from './words.js';

export const EVENT_LEVEL = 1;
export const EVENT_OVER = 2;

/** One tile on the tray. `half` is its text; `id` stays unique as tiles come and go. */
let nextTileId = 1;
function tile(half) {
  return { id: nextTileId++, half, fresh: true };
}

/** A tile's halves, in tray order. */
function halvesOf(tray) {
  return tray.map((t) => t.half);
}

export function createForge(random) {
  const state = {
    tray: [],
    selected: [], // tile ids, at most two
    score: 0,
    streak: 0,
    bestStreak: 0,
    forged: [], // compounds forged this round, newest first
    forgedCount: 0,
    level: 1,
    timeLeft: ROUND_SECONDS,
    over: false,
    message: '', // feedback line under the tray ("FIREFLY forged! +70")
    messageKind: '', // 'good' | 'bad' | 'info'
    messageAt: 0, // seconds left when the message was set (for fading)
    hint: '', // the current hint clue, or ''
    hintAt: 0,
    shakeAt: 0, // seconds left when a wrong forge shook the tray
    newBest: false,
  };

  /** How many decoys the tray should carry at the current level. */
  function decoyCount() {
    return Math.min(START_DECOYS + state.level - 1, 5);
  }

  /** Halves already on the tray, as a set. */
  function onTray() {
    return new Set(halvesOf(state.tray));
  }

  /**
   * Pick a compound whose halves are both missing from the tray. Words forged
   * in the last few turns are skipped, so the same word does not come straight
   * back — but any word may return later in the round, so a long round can
   * never run out of pairs. Prefers halves that fit two words (the twist),
   * so the tray keeps its tricky choices.
   */
  function pickFreshCompound() {
    const have = onTray();
    const recent = new Set(state.forged.slice(0, 5).map((c) => c.word));
    const missing = COMPOUNDS.filter((c) => !have.has(c.a) && !have.has(c.b));
    const fresh = missing.filter((c) => !recent.has(c.word));
    const pool = fresh.length > 0 ? fresh : missing;
    if (pool.length === 0) return null;
    const tricky = pool.filter((c) => COMPOUNDS.some((o) => o !== c && (o.a === c.a || o.b === c.a || o.a === c.b || o.b === c.b)));
    const pickFrom = tricky.length > 0 && random.next() < 0.7 ? tricky : pool;
    return random.pick(pickFrom);
  }

  /** A decoy half: one whose partner is not on the tray (and not itself). */
  function pickDecoy() {
    const have = onTray();
    const options = ALL_HALVES.filter((half) => {
      if (have.has(half)) return false;
      return !COMPOUNDS.some((c) => (c.a === half && have.has(c.b)) || (c.b === half && have.has(c.a)));
    });
    return options.length > 0 ? random.pick(options) : random.pick(ALL_HALVES);
  }

  /** Fill the tray back to TRAY_SIZE, keeping at least one forgeable pair. */
  function refill() {
    while (state.tray.length < TRAY_SIZE) {
      const forgeable = forgeableIn(halvesOf(state.tray));
      const decoys = state.tray.filter((t) => {
        const halves = halvesOf(state.tray);
        return !forgeableIn(halves).some((c) => c.a === t.half || c.b === t.half);
      }).length;
      if (forgeable.length === 0) {
        const pair = pickFreshCompound();
        if (pair === null) break;
        state.tray.push(tile(pair.a));
        if (state.tray.length < TRAY_SIZE) state.tray.push(tile(pair.b));
      } else if (decoys < decoyCount() && random.next() < 0.45) {
        state.tray.push(tile(pickDecoy()));
      } else {
        const pair = pickFreshCompound();
        if (pair === null) {
          state.tray.push(tile(pickDecoy()));
        } else {
          state.tray.push(tile(pair.a));
          if (state.tray.length < TRAY_SIZE) state.tray.push(tile(pair.b));
        }
      }
    }
    // Shuffle only the fresh tiles' positions a little, so new halves do not
    // always land at the end of the tray.
    const fresh = state.tray.filter((t) => t.fresh);
    const spots = state.tray.map((t, i) => (t.fresh ? i : -1)).filter((i) => i >= 0);
    const shuffled = random.shuffle(fresh);
    spots.forEach((spot, i) => { state.tray[spot] = shuffled[i]; });
    for (const t of state.tray) t.fresh = false;
  }

  function reset() {
    nextTileId = 1;
    state.tray = [];
    state.selected = [];
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.forged = [];
    state.forgedCount = 0;
    state.level = 1;
    state.timeLeft = ROUND_SECONDS;
    state.over = false;
    state.message = 'Pick two halves and forge a word!';
    state.messageKind = 'info';
    state.messageAt = ROUND_SECONDS;
    state.hint = '';
    state.hintAt = 0;
    state.shakeAt = 0;
    state.newBest = false;
    refill();
  }

  function tileById(id) {
    return state.tray.find((t) => t.id === id) ?? null;
  }

  /** Toggle a tile's selection; returns true when the click changed anything. */
  function select(id) {
    if (state.over) return false;
    const at = state.selected.indexOf(id);
    if (at >= 0) {
      state.selected.splice(at, 1);
      return true;
    }
    if (state.selected.length >= 2) state.selected.shift();
    state.selected.push(id);
    return true;
  }

  /** Forge the two selected halves. Returns 'good' | 'bad' | 'none'. */
  function forge() {
    if (state.over || state.selected.length < 2) return 'none';
    const [a, b] = state.selected.map((id) => tileById(id));
    state.selected = [];
    if (a === null || b === null) return 'none';
    const compound = findCompound(a.half, b.half);
    if (compound === null) {
      state.streak = 0;
      state.score = Math.max(0, state.score - WRONG_PENALTY);
      state.message = `${a.half} + ${b.half} is not a word. −${WRONG_PENALTY} points.`;
      state.messageKind = 'bad';
      state.messageAt = state.timeLeft;
      state.shakeAt = state.timeLeft;
      return 'bad';
    }
    const points = compound.word.length * POINTS_PER_LETTER + state.streak * STREAK_BONUS;
    state.score += points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.forgedCount += 1;
    state.forged.unshift(compound);
    state.tray = state.tray.filter((t) => t.id !== a.id && t.id !== b.id);
    state.message = `${compound.word} forged! +${points}${state.streak > 1 ? ` — streak ×${state.streak}` : ''}`;
    state.messageKind = 'good';
    state.messageAt = state.timeLeft;
    state.hint = '';
    refill();
    if (state.forgedCount % LEVEL_UP_EVERY === 0) {
      state.level += 1;
      state.timeLeft += LEVEL_TIME_BONUS;
      state.message = `Level ${state.level}! +${LEVEL_TIME_BONUS}s on the clock. ${compound.word} forged! +${points}`;
      return 'level';
    }
    return 'good';
  }

  /** Spend HINT_COST for a clue to one word that can be forged right now. */
  function hint() {
    if (state.over) return false;
    const forgeable = forgeableIn(halvesOf(state.tray));
    if (forgeable.length === 0) return false;
    const compound = random.pick(forgeable);
    state.score = Math.max(0, state.score - HINT_COST);
    state.hint = `Hint (−${HINT_COST}): ${compound.clue} — ${compound.word.length} letters.`;
    state.hintAt = state.timeLeft;
    return true;
  }

  /** Advance the clock by `dt` seconds; returns EVENT_OVER when time runs out. */
  function step(dt) {
    if (state.over) return 0;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      return EVENT_OVER;
    }
    return 0;
  }

  reset();
  return { state, reset, select, forge, hint, step, tileById };
}
