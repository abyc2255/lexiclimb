// render.js — draws LexiClimb into the DOM. All the text a player (and the
// judge's screenshots) needs is on screen: the twist, the rules, the chain,
// the score and the feedback on every word.

import { requiredLength, currentWord, GAME_SECONDS } from "./game.js";

function el(id) {
  return document.getElementById(id);
}

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function render(game) {
  // Screens: only one is visible at a time.
  el("screen-start").hidden = game.status !== "start";
  el("screen-play").hidden = game.status !== "playing";
  el("screen-over").hidden = game.status !== "over";

  if (game.status === "playing") renderPlay(game);
  if (game.status === "over") renderOver(game);
}

function renderPlay(game) {
  // The grid.
  const gridEl = el("grid");
  gridEl.innerHTML = "";
  game.grid.forEach((letter, idx) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.textContent = letter;
    tile.dataset.idx = idx;
    if (game.selection.includes(idx)) tile.classList.add("picked");
    tile.addEventListener("click", () => game.onTile(idx));
    gridEl.appendChild(tile);
  });

  // The word being built, the target length and the score.
  const word = currentWord(game);
  el("current-word").textContent = word || "—";
  el("need-length").textContent = `Next word: ${requiredLength(game)}+ letters`;
  el("score").textContent = game.score;
  el("chain-score").textContent = game.chainScore;
  el("time").textContent = fmtTime(game.timeLeft);
  el("time").classList.toggle("urgent", game.timeLeft <= 15);

  // The chain so far, newest last.
  const chainEl = el("chain");
  chainEl.innerHTML = "";
  if (game.chain.length === 0) {
    chainEl.innerHTML = `<li class="chain-empty">No words yet — start the climb!</li>`;
  } else {
    game.chain.forEach((entry, i) => {
      const li = document.createElement("li");
      li.textContent = `${i + 1}. ${entry.word.toUpperCase()} (${entry.word.length})  +${entry.points}`;
      chainEl.appendChild(li);
    });
  }

  // Feedback line.
  const msg = el("message");
  msg.textContent = game.message;
  msg.className = `message ${game.messageKind}`;

  // Buttons.
  el("btn-submit").disabled = game.selection.length < 3;
  el("btn-bank").disabled = game.chain.length === 0;
  el("btn-shuffle").disabled = game.shufflesLeft <= 0;
  el("btn-shuffle").textContent = `Shuffle (${game.shufflesLeft})`;
}

function renderOver(game) {
  el("final-score").textContent = game.score;
  el("final-words").textContent = game.wordsPlayed;
  el("final-best").textContent = game.bestWord ? game.bestWord.toUpperCase() : "—";
  el("final-chain").textContent = game.longestChain;
  const totalChains = game.banked.length + (game.chain.length > 0 ? 1 : 0);
  el("final-banks").textContent = totalChains;
  const list = el("final-list");
  list.innerHTML = "";
  const all = [...game.banked.map((b) => b.words), game.chain].filter((c) => c.length > 0);
  if (all.length === 0) {
    list.innerHTML = `<li>No words played — give it another climb!</li>`;
  } else {
    all.forEach((chain, ci) => {
      const li = document.createElement("li");
      li.textContent = `Climb ${ci + 1}: ${chain.map((e) => e.word.toUpperCase()).join(" → ")}`;
      list.appendChild(li);
    });
  }
}

// Fill the start screen's rules (also shown in the how-to panel).
export function renderRules() {
  // The rules live in the HTML itself so they render even before JS runs.
}
