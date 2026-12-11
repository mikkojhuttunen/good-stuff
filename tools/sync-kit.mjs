// One-way sync graphics-styles -> kit/. Fail-closed: copies an entry only if graphics-styles'
// own reuse gate clears it at the exact current revision of its source paths.
// Usage: node tools/sync-kit.mjs --source ../graphics-styles [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, dirname, join, posix } from 'node:path';
import { globToRegExp } from './check-public.mjs';

const git = (dir, args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const sha = buf => createHash('sha256').update(buf).digest('hex');

export async function sync({ sourceDir, repoRoot, dryRun = false }) {
  const map = JSON.parse(readFileSync(join(repoRoot, 'kit/sync-map.json'), 'utf8'));
  const registry = JSON.parse(readFileSync(join(sourceDir, 'rights/figure-rights.json'), 'utf8'));
  const { canReuse } = await import(pathToFileURL(join(sourceDir, 'rights/reuse-gate.mjs')).href);
  const results = [], manifestEntries = [];

  for (const ent of map.entries) {
    if (!/^kit\/[A-Za-z0-9._/-]+$/.test(ent.dest) || ent.dest.includes('..')) throw new Error('dest must stay inside kit/: ' + ent.dest);
    const record = registry.entries.find(e => e.id === ent.rightsId);
    const paths = record?.source?.paths || [];
    let reason = null, revision = null;
    if (!record) reason = 'no rights record in graphics-styles';
    else if (!paths.length) reason = 'rights record names no source paths';
    else {
      revision = git(sourceDir, ['log', '-1', '--format=%H', '--', ...paths]);
      const dirty = git(sourceDir, ['status', '--porcelain', '--', ...paths]);
      if (dirty) reason = 'uncommitted changes in the source paths';
      else if (!canReuse(registry, ent.rightsId, revision)) {
        reason = `gate says blocked: source changed since the cleared revision (record ${String(record.reviewedRevision).slice(0, 7)}, source now ${revision.slice(0, 7)}), or record not cleared/open`;
      }
    }
    const destAbs = join(repoRoot, ent.dest);
    if (reason) {
      // Fail closed: stale previously-synced files of a no-longer-cleared entry are removed.
      if (!dryRun && existsSync(destAbs)) rmSync(destAbs, { recursive: true, force: true });
      results.push({ rightsId: ent.rightsId, ok: false, reason });
      continue;
    }
    const res = ent.include.map(globToRegExp);
    const names = readdirSync(join(sourceDir, ent.from)).filter(n => res.some(r => r.test(n))).sort();
    const files = names.map(n => {
      const buf = readFileSync(join(sourceDir, ent.from, n));
      const repoPath = posix.join(ent.dest, n);
      return { path: posix.relative('kit', repoPath), repoPath, sha256: sha(buf), bytes: buf.length, license: ent.license, from: posix.join(ent.from, n) };
    });
    if (!dryRun) {
      rmSync(destAbs, { recursive: true, force: true });
      mkdirSync(destAbs, { recursive: true });
      for (const f of files) copyFileSync(join(sourceDir, f.from), join(repoRoot, f.repoPath));
    }
    manifestEntries.push({ rightsId: ent.rightsId, gate: 'passed', rightsLicense: record.license, sourceRepo: map.sourceRepo, sourceRevision: revision, reviewedRevision: record.reviewedRevision, files: files.map(({ from, ...f }) => ({ ...f, source: from })) });
    results.push({ rightsId: ent.rightsId, ok: true, files: files.length });
  }
  if (!dryRun) {
    mkdirSync(join(repoRoot, 'kit'), { recursive: true });
    writeFileSync(join(repoRoot, 'kit/MANIFEST.json'), JSON.stringify({ schemaVersion: 1, generatedBy: 'tools/sync-kit.mjs', entries: manifestEntries }, null, 2) + '\n');
  }
  return results;
}

async function main() {
  const i = process.argv.indexOf('--source');
  if (i < 0 || !process.argv[i + 1]) { console.error('usage: node tools/sync-kit.mjs --source <path to graphics-styles> [--dry-run]'); process.exit(64); }
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const results = await sync({ sourceDir: resolve(process.argv[i + 1]), repoRoot, dryRun: process.argv.includes('--dry-run') });
  for (const r of results) console.log(r.ok ? `OK      ${r.rightsId}: ${r.files} files` : `BLOCKED ${r.rightsId}: ${r.reason}`);
  process.exit(results.every(r => r.ok) ? 0 : 2);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
