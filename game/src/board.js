// The Letter Thief board: a 5x5 grid of letter tiles dealt from a seed.
// Vowels are guaranteed so a word is always possible; a few tiles are gold
// "thief" tiles, the game's twist (see game.js).

import { createRandom, pick } from "./rng.js";

export const BOARD_SIZE = 5;
const VOWELS = "aeiou";
const CONSONANTS = "bcdfghjklmnpqrstvwxyz";
const LETTER_BAG = "etaoinshrdlcumwfgypbvkjxqz"; // rough English frequency order

/** Point value of a letter, used when the thief picks its victim. */
export function letterValue(letter) {
  const i = LETTER_BAG.indexOf(letter);
  return i < 0 ? 5 : Math.max(1, 10 - Math.floor(i / 3));
}

function dealLetter(random) {
  // One vowel in three keeps the board playable; the rest follow frequency.
  if (random() < 0.34) return pick(random, VOWELS.split(""));
  return LETTER_BAG[Math.floor(Math.pow(random(), 1.6) * LETTER_BAG.length)];
}

/** Deal a fresh board: 25 tiles {letter, thief}. About 4 are thief tiles. */
export function dealBoard(random) {
  const tiles = [];
  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
    tiles.push({ letter: dealLetter(random), thief: false });
  }
  // Guarantee at least 8 vowels so long words are reachable.
  let vowels = tiles.filter((t) => VOWELS.includes(t.letter)).length;
  for (let i = 0; vowels < 8 && i < tiles.length; i++) {
    if (!VOWELS.includes(tiles[i].letter)) {
      tiles[i].letter = pick(random, VOWELS.split(""));
      vowels++;
    }
  }
  for (let n = 0; n < 4; n++) {
    tiles[Math.floor(random() * tiles.length)].thief = true;
  }
  return tiles;
}

/** Replace one tile with a freshly dealt letter (thief-ness re-rolled). */
export function refillTile(random, tiles, index) {
  tiles[index] = { letter: dealLetter(random), thief: random() < 0.16 };
}

/** Index of the lowest-value tile not in `used`, or -1 if none. */
export function lowestValueTile(tiles, used) {
  let best = -1;
  let bestValue = Infinity;
  tiles.forEach((tile, i) => {
    if (used.has(i)) return;
    const v = letterValue(tile.letter);
    if (v < bestValue) {
      bestValue = v;
      best = i;
    }
  });
  return best;
}
