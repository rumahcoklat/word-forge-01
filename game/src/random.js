// Word Forge — a small seeded random source, so `?seed=N` always deals the same
// tray and the screenshots are reproducible. Mulberry32, nothing fancy.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Integer in [0, n). */
  function int(n) {
    return Math.floor(next() * n);
  }
  /** A shuffled copy of `items`. */
  function shuffle(items) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  /** One random element. */
  function pick(items) {
    return items[int(items.length)];
  }
  return { next, int, shuffle, pick };
}
