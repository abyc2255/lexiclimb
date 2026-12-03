# LexiClimb — the word chain that only goes up

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/abyc2255/lexiclimb/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/abyc2255/lexiclimb/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun ($100, top 10 share the pot).

## The game

LexiClimb is a small, complete word game you play in a desktop browser. No install, no network, no setup: serve `game/` and open `index.html`.

**The twist — every word must be longer than the last one.** You spell words on a 5×5 letter grid by clicking adjacent tiles. Your chain climbs 3 → 4 → 5 → 6 … and the points multiplier climbs with it: a word scores its length × 10 × its place in the chain. Played letters vanish, new ones drop in, and the board keeps changing under you.

**The tension is the game.** Push for a longer word and a bigger multiplier, or press **Bank** to lock in your chain and start a fresh climb at 3 letters? **Shuffle** (3 per game) redeals the board when you are stuck. Two minutes on the clock; the longest chains pay the most.

## Rules

- Click adjacent letters (up, down, sideways, diagonal) to spell a word. Each tile once per word.
- Words need at least 3 letters and must be in the built-in dictionary (2,500+ common English words).
- Each new word must be longer than the previous word in your chain.
- A word scores length × 10 × its position in the chain (1st word ×1, 2nd ×2, 3rd ×3 …).
- **Bank** keeps your points and restarts the chain at 3 letters. **Shuffle** redeals the grid (3 per game).
- 2-minute rounds. Game over shows your score, best word, longest chain and every climb you banked.

## Controls

- Mouse: click tiles to pick letters.
- `Enter` submit word · `Backspace` undo last tile · `Esc` clear · `B` bank chain.

## Play it

```sh
# serve game/ on localhost, then open http://localhost:8080
python3 -m http.server 8080 --directory game
# or with node:
npx --yes serve game
```

## Files

- `game/index.html` — the page; `game/style.css` — the look.
- `game/src/words.js` — the dictionary (common words, 3–8 letters).
- `game/src/letters.js` — the letter bag and grid dealing/refill.
- `game/src/game.js` — the rules: chain, scoring, bank, shuffle, timer.
- `game/src/render.js` — draws the game into the DOM.
- `game/src/main.js` — wires buttons and keys; `?shot=start|play|end&seed=N` renders a fixed state for screenshots.
- `main.ts` — hands the entry in (copies `game/` and `screenshots/`, writes `dossier.json`).
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit.
- `screenshots/` — 3 real renders of the game in a browser.

## License

MIT — see [LICENSE](LICENSE).
