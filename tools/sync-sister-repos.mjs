#!/usr/bin/env node
// Copy the animation database from this repository into the two private sister repositories (one-way, by hand, after a push):
//   Course-materials/Animations/        <- animations/, courses/, themes/, CLAUDE.md
//   graphics-styles/animation-look/     <- animations/STYLE-GUIDE.md, animations/engine/{atoms,plot,vectors,surfaces,bodies,bars}.mjs
// The README of each target names the good-stuff commit it was copied from; this script rewrites that commit and date.
// It copies and edits files only; it never commits or pushes. Run it AFTER committing and pushing good-stuff, so the commit exists.
//   node tools/sync-sister-repos.mjs [--course-materials ../Course-materials] [--graphics-styles ../graphics-styles] [--dry-run]
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const dry = process.argv.includes('--dry-run');
const cm = resolve(root, arg('course-materials', '../Course-materials')), gs = resolve(root, arg('graphics-styles', '../graphics-styles'));
const sh = (c) => execSync(c, { cwd: root, encoding: 'utf8' }).trim();
if (sh('git status --porcelain')) { console.error('good-stuff has uncommitted changes: commit and push first, so the recorded commit is real.'); process.exit(1); }
const hash = sh('git rev-parse --short HEAD'), date = sh('git log -1 --format=%cs');
const log = (m) => console.log((dry ? '[dry run] ' : '') + m);
const stamp = (file) => { let s = readFileSync(file, 'utf8'); s = s.replace(/commit `[0-9a-f]{7,}`( \([0-9-]+\))?/g, 'commit `' + hash + '` (' + date + ')'); writeFileSync(file, s); };

if (existsSync(cm)) {
  const dst = join(cm, 'Animations');
  log('Course-materials/Animations <- animations, courses, themes, CLAUDE.md (commit ' + hash + ')');
  if (!dry) {
    mkdirSync(dst, { recursive: true });
    for (const d of ['animations', 'courses', 'themes']) { rmSync(join(dst, d), { recursive: true, force: true }); cpSync(join(root, d), join(dst, d), { recursive: true }); }
    cpSync(join(root, 'CLAUDE.md'), join(dst, 'CLAUDE.md'));
    if (existsSync(join(dst, 'README.md'))) stamp(join(dst, 'README.md'));
  }
} else console.warn('Course-materials not found at ' + cm + ' (skipped)');

if (existsSync(gs)) {
  const dst = join(gs, 'animation-look');
  log('graphics-styles/animation-look <- STYLE-GUIDE.md, atoms.mjs, plot.mjs, vectors.mjs, surfaces.mjs, bodies.mjs, bars.mjs, arrows.mjs (commit ' + hash + ')');
  if (!dry) {
    mkdirSync(dst, { recursive: true });
    cpSync(join(root, 'animations/STYLE-GUIDE.md'), join(dst, 'STYLE-GUIDE.md'));
    for (const f of ['atoms.mjs', 'plot.mjs', 'vectors.mjs', 'surfaces.mjs', 'bodies.mjs', 'bars.mjs', 'arrows.mjs']) cpSync(join(root, 'animations/engine', f), join(dst, f));
    if (existsSync(join(dst, 'README.md'))) stamp(join(dst, 'README.md'));
  }
} else console.warn('graphics-styles not found at ' + gs + ' (skipped)');
console.log('Now review, commit and push in each repository (git status there shows the changes).');
