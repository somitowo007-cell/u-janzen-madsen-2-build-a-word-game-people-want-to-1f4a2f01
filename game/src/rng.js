// Seeded random number generator (mulberry32): the same seed always deals the same board,
// which is what makes the screenshot scenes and the headless tests repeatable.

/** Return a function that yields floats in [0, 1) from the given seed. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer in [0, n). */
export function randomInt(random, n) {
  return Math.floor(random() * n);
}

/** Pick one item of `items` at random. */
export function pick(random, items) {
  return items[randomInt(random, items.length)];
}
