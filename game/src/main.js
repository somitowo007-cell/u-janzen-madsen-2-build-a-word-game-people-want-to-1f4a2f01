// Letter Thief entry point: wires rules, rendering, input and the clock.

import { newGame, startRound, toggleTile, typeLetter, clearPicked, bankWord, tick } from "./game.js";
import { render } from "./render.js";
import { bindKeys } from "./input.js";
import { blip, toggleMute } from "./audio.js";
import { stageShot } from "./shots.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
const shot = params.get("shot");

let game = newGame(seed);
let paused = false;
let last = performance.now();

const handlers = {
  onTile(i) { toggleTile(game, i); blip("pick"); draw(); },
  onType(ch) { typeLetter(game, ch); blip("pick"); draw(); },
  onBackspace() { game.picked.pop(); draw(); },
  onBank() {
    const r = bankWord(game);
    blip(r.ok ? (r.stole ? "steal" : "bank") : "bad");
    if (game.phase === "won") blip("win");
    draw();
  },
  onClear() { clearPicked(game); draw(); },
  onPause() { paused = !paused; game.message = paused ? "Paused." : ""; draw(); },
  onRestart() { game = newGame(seed); startRound(game); paused = false; draw(); },
  onMute() { game.message = toggleMute() ? "Muted." : "Sound on."; draw(); },
  onStart() { if (game.phase !== "playing") { startRound(game); draw(); } },
};

function draw() { render(game, root, handlers); }

function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!paused && !shot && game.phase === "playing") {
    if (tick(game, dt)) blip(game.phase === "won" ? "win" : "bad");
    draw();
  }
  requestAnimationFrame(loop);
}

bindKeys(handlers);
if (shot) stageShot(game, shot);
draw();
requestAnimationFrame(loop);
