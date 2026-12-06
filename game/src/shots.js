// Screenshot staging for Letter Thief: ?shot=start|play|end&seed=N.
// The autopilot plays the real rules (finds real words on the board and
// banks them through game.js), then freezes the scene and sets
// window.__shotReady so the capture is stable.

import { bankWord, startRound, tick } from "./game.js";
import { WORDS } from "./words.js";

/** Find tile indexes spelling `word` on the board, or null. */
function findWord(game, word) {
  const used = new Set();
  const picks = [];
  for (const ch of word) {
    const i = game.tiles.findIndex((t, idx) => t.letter === ch && !used.has(idx));
    if (i < 0) return null;
    used.add(i);
    picks.push(i);
  }
  return picks;
}

/** Bank up to `count` real words, preferring long ones and thief tiles. */
export function autopilotBank(game, count) {
  let banked = 0;
  const candidates = [...WORDS].sort((a, b) => b.length - a.length);
  for (const word of candidates) {
    if (banked >= count || game.phase !== "playing") break;
    const picks = findWord(game, word);
    if (!picks) continue;
    game.picked = picks;
    if (bankWord(game).ok) banked++;
  }
  return banked;
}

export function stageShot(game, shot) {
  if (shot === "start") {
    game.phase = "title";
  } else if (shot === "play") {
    startRound(game);
    autopilotBank(game, 3);
    tick(game, 35); // mid-round clock
    game.message = game.message || "Bank words. Gold tiles feed the thief.";
  } else if (shot === "end") {
    startRound(game);
    let guard = 0;
    while (game.phase === "playing" && guard++ < 40) autopilotBank(game, 4);
    if (game.phase === "playing") game.phase = "won";
    tick(game, 0);
  }
  globalThis.__shotReady = true;
}
