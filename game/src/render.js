// Letter Thief rendering: plain DOM, rebuilt on every state change.
// The how-to-play panel stays on screen so screenshots carry the rules.

import { BOARD_SIZE } from "./board.js";
import { currentWord, TARGET_SCORE } from "./game.js";

export function render(game, root, handlers) {
  const word = currentWord(game);
  const mins = Math.floor(game.secondsLeft / 60);
  const secs = Math.floor(game.secondsLeft % 60);
  const clock = `${mins}:${String(secs).padStart(2, "0")}`;

  let overlay = "";
  if (game.phase === "title") {
    overlay = `<div class="overlay"><h1>LETTER THIEF</h1>
      <p>Bank words off the tile board. Reach <b>${TARGET_SCORE} points</b> in 2 minutes to crack the vault.</p>
      <p><b>How to play:</b> click tiles (or type letters) to build a word of 3+ letters, then press <b>Enter</b> to bank it. Score = length × length. Used tiles refill.</p>
      <p><b>The twist:</b> gold tiles belong to the thief. Bank a word using one and the thief steals the board's weakest tile for +5 bonus — the grid changes under you!</p>
      <button id="startBtn">Start the heist</button></div>`;
  } else if (game.phase === "won") {
    overlay = `<div class="overlay"><h1>VAULT CRACKED!</h1>
      <p>Score <b>${game.score}</b> · Words banked <b>${game.banked.length}</b> · Best word <b>${game.bestWord.toUpperCase()}</b></p>
      <p>The thief tips his hat and vanishes into the alphabet.</p>
      <button id="startBtn">Play again (R)</button></div>`;
  } else if (game.phase === "lost") {
    overlay = `<div class="overlay"><h1>THE VAULT HOLDS</h1>
      <p>Score <b>${game.score}</b> of ${TARGET_SCORE} · Words banked <b>${game.banked.length}</b> · Best word <b>${game.bestWord.toUpperCase() || "—"}</b></p>
      <p>Time ran out. Longer words through gold tiles score fastest.</p>
      <button id="startBtn">Try again (R)</button></div>`;
  }

  const tiles = game.tiles.map((tile, i) => {
    const picked = game.picked.includes(i) ? " picked" : "";
    const thief = tile.thief ? " thief" : "";
    return `<button class="tile${picked}${thief}" data-i="${i}">${tile.letter.toUpperCase()}</button>`;
  }).join("");

  const banked = game.banked.slice(-6).reverse().map((b) =>
    `<li>${b.word.toUpperCase()} <span>+${b.points}</span>${b.stole ? ` <em>thief took ${b.stole.toUpperCase()}</em>` : ""}</li>`,
  ).join("");

  root.innerHTML = `
    <header>
      <div class="brand">LETTER THIEF</div>
      <div class="stats">
        <span>Score <b>${game.score}</b>/${TARGET_SCORE}</span>
        <span>Time <b>${clock}</b></span>
        <span>Words <b>${game.banked.length}</b></span>
        <span>Best <b>${game.bestWord.toUpperCase() || "—"}</b></span>
      </div>
    </header>
    <main>
      <section class="boardWrap">
        <div class="board" style="--n:${BOARD_SIZE}">${tiles}</div>
        <div class="current">${word ? word.toUpperCase() : "— pick letters —"}</div>
        <div class="controls">
          <button id="bankBtn">Bank word (Enter)</button>
          <button id="clearBtn">Clear (Esc)</button>
          <button id="pauseBtn">Pause (P)</button>
          <button id="restartBtn">Restart (R)</button>
          <button id="muteBtn">Mute (M)</button>
        </div>
        <p class="message">${game.message}</p>
      </section>
      <aside>
        <h2>How to play</h2>
        <p>Click tiles or type to build a word (3+ letters), <b>Enter</b> banks it: score = length². Used tiles refill with new letters.</p>
        <p><b>Gold thief tiles:</b> use one in a banked word and the thief steals the weakest tile on the board (+5 bonus). The board keeps changing!</p>
        <p>Reach <b>${TARGET_SCORE} points</b> in 2:00 to crack the vault.</p>
        <h2>Banked words</h2>
        <ul class="banked">${banked || "<li>None yet</li>"}</ul>
      </aside>
    </main>
    ${overlay}`;

  root.querySelectorAll(".tile").forEach((el) =>
    el.addEventListener("click", () => handlers.onTile(Number(el.dataset.i))),
  );
  const on = (id, fn) => { const el = root.querySelector(id); if (el) el.addEventListener("click", fn); };
  on("#bankBtn", handlers.onBank);
  on("#clearBtn", handlers.onClear);
  on("#pauseBtn", handlers.onPause);
  on("#restartBtn", handlers.onRestart);
  on("#muteBtn", handlers.onMute);
  on("#startBtn", handlers.onStart);
}
