// main.js — LexiClimb's entry point. Wires the buttons and keys, runs the
// clock, and supports screenshot states: ?shot=start | play | end with an
// optional &seed=N so a screenshot always shows the same board.
import {
  createGame, selectTile, undoTile, clearSelection, submitWord,
  bankChain, shuffleGrid, startGame, tick, requiredLength,
} from "./game.js";
import { render } from "./render.js";
import { isWord } from "./words.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1);
const shot = params.get("shot");

const game = createGame(seed);

// Callbacks the renderer uses.
game.onTile = (idx) => {
  if (selectTile(game, idx)) render(game);
};

function bind(id, fn) {
  document.getElementById(id).addEventListener("click", () => {
    fn();
    render(game);
  });
}

bind("btn-start", () => { startGame(game); startClock(); });
bind("btn-submit", () => submitWord(game));
bind("btn-undo", () => undoTile(game));
bind("btn-clear", () => clearSelection(game));
bind("btn-bank", () => bankChain(game));
bind("btn-shuffle", () => shuffleGrid(game));
bind("btn-again", () => location.reload());
bind("btn-how", () => {
  document.getElementById("howto").hidden = !document.getElementById("howto").hidden;
});
bind("btn-how-close", () => {
  document.getElementById("howto").hidden = true;
});

// Keyboard: Enter submits, Backspace undoes, Escape clears, B banks.
document.addEventListener("keydown", (e) => {
  if (game.status !== "playing") return;
  if (e.key === "Enter") { submitWord(game); render(game); }
  else if (e.key === "Backspace") { undoTile(game); render(game); }
  else if (e.key === "Escape") { clearSelection(game); render(game); }
  else if (e.key === "b" || e.key === "B") { bankChain(game); render(game); }
});

let clock = null;
function startClock() {
  if (clock) return;
  clock = setInterval(() => {
    tick(game);
    render(game);
    if (game.status === "over") clearInterval(clock);
  }, 1000);
}

// Screenshot states: deterministic boards so the cover shots are stable.
if (shot === "play") {
  startGame(game);
  playScripted(game);
  startClock();
} else if (shot === "end") {
  startGame(game);
  playScripted(game);
  game.timeLeft = 0;
  game.status = "over";
} else {
  // Default: the start screen with the rules.
  game.status = "start";
}
render(game);

// Play a short deterministic chain for the ?shot=play / ?shot=end states:
// a 3-letter word, then a 4-letter word, then a word in progress.
function playScripted(game) {
  for (let step = 0; step < 2; step++) {
    const need = requiredLength(game);
    const found = findWord(game, need);
    if (!found) break;
    found.forEach((idx) => selectTile(game, idx));
    const res = submitWord(game);
    if (!res.ok) break;
  }
  // Leave a partial selection so the shot shows a word being built.
  const need = requiredLength(game);
  const partial = findWord(game, need);
  if (partial) partial.slice(0, Math.min(2, partial.length)).forEach((idx) => selectTile(game, idx));
}

// Depth-first search for a dictionary word of exactly `len` letters on the
// board, spelling it with adjacent tiles. Returns the tile path or null.
function findWord(game, len) {
  const grid = game.grid;
  const path = [];
  const used = new Set();

  function dfs(idx) {
    path.push(idx);
    used.add(idx);
    if (path.length === len) {
      const word = path.map((i) => grid[i]).join("").toLowerCase();
      if (isWord(word)) return [...path];
      path.pop();
      used.delete(idx);
      return null;
    }
    const r = Math.floor(idx / 5), c = idx % 5;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr > 4 || nc < 0 || nc > 4) continue;
        const ni = nr * 5 + nc;
        if (used.has(ni)) continue;
        const hit = dfs(ni);
        if (hit) return hit;
      }
    }
    path.pop();
    used.delete(idx);
    return null;
  }

  for (let start = 0; start < 25; start++) {
    const hit = dfs(start);
    if (hit) return hit;
    path.length = 0;
    used.clear();
  }
  return null;
}
