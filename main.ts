// Mothlight — The Lantern Keeper's Evening.
// main.ts hands the entry in (Node 22, standard library only). The game
// is plain static files under game/, the screenshots are real renders of
// it under screenshots/, and this program copies both to /output and
// writes /output/dossier.json with the vendored make.fun library, which
// the scorer runs again on the same files and compares byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The scorer's own caps, from this competition's gate: the dossier text
// is capped at 160 KiB, at most 4 screenshots of 256 KiB each, and game/
// holds at most 993 entries and 48 MiB, so that game/, screenshots/ and
// dossier.json together stay under the grader's 1,000-entry /output cap.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function main(): void {
  mkdirSync(out, { recursive: true });
  copyTree(join(here, 'game'), join(out, 'game'));
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(describeRefusal(out, err));
    process.exitCode = 1;
  }
}

/**
 * Why buildDossier refused, in plain lines: every broken rule this
 * program can see by reading the copied tree, then the library's own
 * words. It only reads directory listings and each screenshot's first
 * 8 bytes, so it stays fast enough for the grader's 10-second run.
 */
function describeRefusal(dir: string, err: Error): string {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }
  let gameEntries = 0;
  let gameBytes = 0;
  const walk = (path: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      gameEntries++;
      const full = join(path, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) gameBytes += lstatSync(full).size;
      else problems.push(`dossier: game/${entry.name} is a symbolic link or special file`);
    }
  };
  try {
    walk(gameDir);
  } catch {
    problems.push('dossier: game/ cannot be read');
  }
  if (gameEntries > CAPS.game_max_files) {
    problems.push(`dossier cap: game/ has ${gameEntries} files and directories (max ${CAPS.game_max_files})`);
  }
  if (gameBytes > CAPS.game_max_bytes) {
    problems.push(`dossier cap: game/'s files come to ${gameBytes} bytes (max ${CAPS.game_max_bytes})`);
  }
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > 4) problems.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > 262144) problems.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max 262144)`);
    }
  } else {
    problems.push('dossier: screenshots/ is missing or not a directory');
  }
  const lines = [
    'main.ts: no dossier.json written: buildDossier refuses this entry',
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ];
  return lines.join('\n');
}

main();
