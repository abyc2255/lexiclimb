// letters.js — how LexiClimb builds its letter grid.
// Letters are drawn from a frequency-weighted bag (common letters show up
// more, like Scrabble), and every fresh grid is guaranteed a healthy share
// of vowels so a word is always findable. A seeded RNG makes screenshot
// states reproducible (?shot=...&seed=N).

const VOWELS = "AEIOU";

// Scrabble-style weights: common letters are more likely.
const WEIGHTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4,
  M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1,
  Y: 2, Z: 1,
};

const BAG = [];
for (const [letter, weight] of Object.entries(WEIGHTS)) {
  for (let i = 0; i < weight; i++) BAG.push(letter);
}

// mulberry32: a tiny deterministic RNG so a seed always deals the same grid.
export function rngFromSeed(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

// Build a fresh 5x5 grid (25 letters). Guarantees at least 9 vowels so the
// board is never a consonant desert.
export function newGrid(rng) {
  const grid = [];
  let vowels = 0;
  for (let i = 0; i < 25; i++) {
    const letter = drawLetter(rng);
    grid.push(letter);
    if (VOWELS.includes(letter)) vowels++;
  }
  // Top up vowels if the draw was stingy.
  let guard = 0;
  while (vowels < 9 && guard < 50) {
    const i = Math.floor(rng() * 25);
    if (!VOWELS.includes(grid[i])) {
      grid[i] = VOWELS[Math.floor(rng() * VOWELS.length)];
      vowels++;
    }
    guard++;
  }
  return grid;
}

// After a word is played, its tiles vanish; tiles above fall down and fresh
// letters drop in from the top. `removed` is a Set of grid indexes.
export function refillGrid(grid, removed, rng) {
  const next = grid.slice();
  for (let col = 0; col < 5; col++) {
    // Collect the surviving letters in this column, bottom to top.
    const keep = [];
    for (let row = 4; row >= 0; row--) {
      const idx = row * 5 + col;
      if (!removed.has(idx)) keep.push(next[idx]);
    }
    // Rewrite the column from the bottom up, then fill the top with fresh.
    let row = 4;
    for (const letter of keep) {
      next[row * 5 + col] = letter;
      row--;
    }
    while (row >= 0) {
      next[row * 5 + col] = drawLetter(rng);
      row--;
    }
  }
  return next;
}

// Are two grid indexes neighbours (8 directions, including diagonals)?
export function isNeighbour(a, b) {
  const ar = Math.floor(a / 5), ac = a % 5;
  const br = Math.floor(b / 5), bc = b % 5;
  return Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1 && a !== b;
}
