// Lantern Quay: Twin Tales — hand-in program for make.fun (program/v1).
// The game itself is the static bundle under game/ (open game/index.html
// in a browser and play). This program's one job is delivery: copy game/
// and screenshots/ into the output directory exactly as they sit in the
// repository, then write dossier.json with the vendored make.fun library
// so the grader can rebuild it byte for byte and compare.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps mirror the competition's gate: at most four screenshots of
// 256 KiB each, a game tree of at most 993 entries and 48 MiB, and a
// dossier text window of 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });

const shotsSource = join(repoRoot, "screenshots");
if (existsSync(shotsSource)) {
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  cpSync(shotsSource, join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, gateCaps);
writeFileSync(join(outputDir, "dossier.json"), dossier);
