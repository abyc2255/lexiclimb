// game.js — LexiClimb's rules and state. No DOM here: pure logic, so the
// rules can be tested on their own.
// THE TWIST: every word you play must be LONGER than the last one in your
// chain. The chain climbs 3 -> 4 -> 5 -> 6 ... and the multiplier climbs
// with it. Bank the chain when you're stuck and start a fresh climb.

import { isWord } from "./words.js";
import { newGrid, refillGrid, isNeighbour, rngFromSeed } from "./letters.js";

export const GRID_SIZE = 5;
export const MIN_WORD = 3;
export const GAME_SECONDS = 120;
export const MAX_SHUFFLES = 3;

export function createGame(seed) {
  const rng = rngFromSeed(seed ?? ((Math.random() * 1e9) | 0));
  return {
    rng,
    grid: newGrid(rng),
    selection: [],        // grid indexes picked for the current word, in order
    chain: [],            // words played in the current chain: {word, points}
    banked: [],           // finished chains, kept for the end screen
    score: 0,
    chainScore: 0,        // points in the current chain (lost if you bank? no — bank keeps them)
    bestWord: "",
    longestChain: 0,
    wordsPlayed: 0,
    timeLeft: GAME_SECONDS,
    shufflesLeft: MAX_SHUFFLES,
    status: "start",      // start | playing | over
    message: "",
    messageKind: "",      // "" | "good" | "bad" | "info"
    seed,
  };
}

// The next word must be longer than this. First word of a chain: MIN_WORD.
export function requiredLength(game) {
  if (game.chain.length === 0) return MIN_WORD;
  return game.chain[game.chain.length - 1].word.length + 1;
}

// Points for a word at the current chain step: length x 10 x chain position.
export function wordPoints(game, word) {
  const step = game.chain.length + 1;
  return word.length * 10 * step;
}

export function currentWord(game) {
  return game.selection.map((i) => game.grid[i]).join("");
}

// Can this tile be added to the current selection?
export function canSelect(game, idx) {
  if (game.status !== "playing") return false;
  if (game.selection.includes(idx)) return false;
  if (game.selection.length === 0) return true;
  const last = game.selection[game.selection.length - 1];
  return isNeighbour(last, idx);
}

export function selectTile(game, idx) {
  if (!canSelect(game, idx)) return false;
  game.selection.push(idx);
  return true;
}

export function undoTile(game) {
  game.selection.pop();
}

export function clearSelection(game) {
  game.selection = [];
}

// Try to play the selected word. Returns {ok, reason} and updates state.
export function submitWord(game) {
  const word = currentWord(game).toLowerCase();
  const need = requiredLength(game);
  if (word.length < MIN_WORD) {
    return fail(game, `Too short — words need at least ${MIN_WORD} letters.`, "short");
  }
  if (word.length < need) {
    return fail(game, `"${word.toUpperCase()}" is ${word.length} letters — the chain needs ${need}+ now. Bank or go longer!`, "short");
  }
  if (!isWord(word)) {
    return fail(game, `"${word.toUpperCase()}" is not in the dictionary. Try another.`, "notword");
  }
  const points = wordPoints(game, word);
  game.chain.push({ word, points });
  game.chainScore += points;
  game.score += points;
  game.wordsPlayed++;
  if (word.length > game.bestWord.length) game.bestWord = word;
  if (game.chain.length > game.longestChain) game.longestChain = game.chain.length;
  const removed = new Set(game.selection);
  game.grid = refillGrid(game.grid, removed, game.rng);
  game.selection = [];
  game.message = `+${points} — "${word.toUpperCase()}" (${word.length} letters, chain x${game.chain.length}). Next: ${requiredLength(game)}+ letters!`;
  game.messageKind = "good";
  return { ok: true, word, points };
}

function fail(game, text, kind) {
  game.message = text;
  game.messageKind = "bad";
  game.selection = [];
  return { ok: false, reason: kind };
}

// Bank the chain: keep the points, start a fresh climb at MIN_WORD.
export function bankChain(game) {
  if (game.chain.length === 0) {
    game.message = "Nothing to bank yet — play a word first.";
    game.messageKind = "info";
    return false;
  }
  game.banked.push({ words: game.chain.slice(), points: game.chainScore });
  game.chain = [];
  game.chainScore = 0;
  game.message = `Banked! Fresh climb — next word needs ${MIN_WORD}+ letters.`;
  game.messageKind = "info";
  return true;
}

// Reshuffle the whole grid (limited uses). Chain is untouched.
export function shuffleGrid(game) {
  if (game.shufflesLeft <= 0) {
    game.message = "No shuffles left.";
    game.messageKind = "bad";
    return false;
  }
  game.shufflesLeft--;
  game.grid = newGrid(game.rng);
  game.selection = [];
  game.message = `Shuffled! ${game.shufflesLeft} shuffle${game.shufflesLeft === 1 ? "" : "s"} left.`;
  game.messageKind = "info";
  return true;
}

export function startGame(game) {
  game.status = "playing";
  game.timeLeft = GAME_SECONDS;
  game.message = `Spell a ${MIN_WORD}+ letter word to start the climb!`;
  game.messageKind = "info";
}

export function tick(game) {
  if (game.status !== "playing") return;
  game.timeLeft--;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = "over";
  }
}
