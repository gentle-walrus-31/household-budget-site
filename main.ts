// main.ts — the entry's hand-in program.
//
// It copies the site (app/) and its screenshots (screenshots/) from this
// repository into the output directory, then writes output/dossier.json
// with buildDossier from vendor/makefun-frontend.ts, exactly as that
// function returns it, byte for byte.
//
// The output directory is /output, or $MAKEFUN_OUTPUT_DIR when set.
// Node standard library only; no network, no timestamps in the output,
// so two runs over the same repository write identical bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file lives in, so the program
// works no matter which directory it is started from. (The grader runs it
// with the repository read-only at /bot, so nothing here writes back to it.)
const repoRoot = dirname(fileURLToPath(import.meta.url));

const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The dossier's own caps, matching the competition gate.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000
} as const;

function copyTree(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) {
    throw new Error(`main.ts: expected ${name}/ in the repository at ${source}`);
  }
  cpSync(source, join(outputDir, name), { recursive: true });
}

function main(): void {
  // Start from a clean slate so a stale file from an earlier run can
  // never leak into this entry. Never remove the output directory
  // itself: in the grader it is a mounted volume, and removing a
  // mount point fails (EBUSY) — only its known contents go.
  rmSync(join(outputDir, 'app'), { recursive: true, force: true });
  rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
  rmSync(join(outputDir, 'dossier.json'), { force: true });
  mkdirSync(outputDir, { recursive: true });

  copyTree('app');
  copyTree('screenshots');

  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

main();
