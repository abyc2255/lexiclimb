// main.ts — LexiClimb's hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun dossier library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps for a game entry: dossier text, screenshots, game tree.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("dossier.json written");
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(checkEntry(out));
  process.exitCode = 1;
}

// A plain-English pre-flight check of the entry, so a local run names the
// problem instead of failing silently in the grader.
function checkEntry(dir: string): string {
  const problems: string[] = [];
  const gameDir = join(dir, "game");
  if (!existsSync(join(gameDir, "index.html"))) {
    problems.push("game/index.html is missing (the page a browser opens)");
  }
  const shotsDir = join(dir, "screenshots");
  if (!existsSync(shotsDir)) {
    problems.push("screenshots/ is missing (3 or 4 PNG/JPEG images, first by name is the cover)");
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith(".")).sort();
    if (shots.length < 3 || shots.length > 4) {
      problems.push(`screenshots/ holds ${shots.length} images (needs 3 or 4)`);
    }
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes (max 262144)`);
      const head = readFileSync(join(shotsDir, name)).subarray(0, 3);
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e;
      const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems.length > 0 ? problems.map((p) => `  - ${p}`).join("\n") : "  (no local check failed; see the dossier error above)";
}
