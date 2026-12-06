// Letter Thief rules: bank words off the tile board before the clock runs
// out. Banking a word that uses a gold thief tile makes the thief steal the
// board's lowest-value tile (+5 bonus) — the board changes under you.

import { createRandom } from "./rng.js";
import { dealBoard, refillTile, lowestValueTile } from "./board.js";
import { isWord } from "./words.js";

export const ROUND_SECONDS = 120;
export const TARGET_SCORE = 200;
export const MIN_WORD = 3;
export const THIEF_BONUS = 5;

export function newGame(seed) {
  const random = createRandom(seed);
  return {
    seed,
    random,
    tiles: dealBoard(random),
    picked: [], // tile indexes in the current word, in order
    score: 0,
    banked: [], // {word, points, stole}
    secondsLeft: ROUND_SECONDS,
    phase: "title", // title | playing | won | lost
    message: "",
    bestWord: "",
  };
}

export function currentWord(game) {
  return game.picked.map((i) => game.tiles[i].letter).join("");
}

export function toggleTile(game, index) {
  if (game.phase !== "playing") return;
  const at = game.picked.indexOf(index);
  if (at >= 0) game.picked.splice(at, 1);
  else game.picked.push(index);
}

/** Type a letter: pick the first unpicked tile showing it. */
export function typeLetter(game, letter) {
  if (game.phase !== "playing") return;
  const i = game.tiles.findIndex(
    (t, idx) => t.letter === letter && !game.picked.includes(idx),
  );
  if (i >= 0) game.picked.push(i);
}

export function clearPicked(game) {
  game.picked = [];
}

/**
 * Bank the current word. Returns {ok, points, stole} — stole is the letter
 * the thief took, or null. Invalid words cost nothing but the attempt.
 */
export function bankWord(game) {
  if (game.phase !== "playing") return { ok: false };
  const word = currentWord(game);
  if (word.length < MIN_WORD) {
    game.message = `Words need at least ${MIN_WORD} letters.`;
    return { ok: false };
  }
  if (!isWord(word)) {
    game.message = `"${word.toUpperCase()}" is not in the vault's dictionary.`;
    clearPicked(game);
    return { ok: false };
  }
  const usedThief = game.picked.some((i) => game.tiles[i].thief);
  let points = word.length * word.length;
  let stole = null;
  if (usedThief) {
    points += THIEF_BONUS;
    const victim = lowestValueTile(game.tiles, new Set(game.picked));
    if (victim >= 0) {
      stole = game.tiles[victim].letter;
      refillTile(game.random, game.tiles, victim);
    }
  }
  for (const i of game.picked) refillTile(game.random, game.tiles, i);
  game.score += points;
  game.banked.push({ word, points, stole });
  if (word.length > game.bestWord.length) game.bestWord = word;
  game.message = stole
    ? `Banked ${word.toUpperCase()} +${points}. Thief stole the ${stole.toUpperCase()}!`
    : `Banked ${word.toUpperCase()} +${points}.`;
  clearPicked(game);
  if (game.score >= TARGET_SCORE) game.phase = "won";
  return { ok: true, points, stole };
}

/** Advance the clock by dt seconds; returns true when the round ends. */
export function tick(game, dt) {
  if (game.phase !== "playing") return false;
  game.secondsLeft = Math.max(0, game.secondsLeft - dt);
  if (game.secondsLeft <= 0) {
    game.phase = game.score >= TARGET_SCORE ? "won" : "lost";
    return true;
  }
  return false;
}

export function startRound(game) {
  game.phase = "playing";
  game.message = "Bank words. Gold tiles feed the thief.";
}
