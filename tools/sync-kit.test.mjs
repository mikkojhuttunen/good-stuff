import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sync } from './sync-kit.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const git = (d, ...a) => execFileSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { encoding: 'utf8' }).trim();

function fixture(reviewedRevisionFn) {
  const src = mkdtempSync(join(tmpdir(), 'gs-src-')), repo = mkdtempSync(join(tmpdir(), 'gs-kit-'));
  git(src, 'init', '-q');
  mkdirSync(join(src, 'rights')); mkdirSync(join(src, 'docs/f'), { recursive: true });
  // Same gate logic as graphics-styles/rights/reuse-gate.mjs (copied by the real repo; reduced here).
  writeFileSync(join(src, 'rights/reuse-gate.mjs'), `export function canReuse(r,id,rev){const e=r.entries.filter(x=>x.id===id);return e.length===1&&e[0].rightsStatus==='cleared'&&e[0].reusePolicy==='open'&&e[0].license==='CC-BY-4.0'&&e[0].reviewedRevision===rev;}`);
  writeFileSync(join(src, 'docs/f/a.ttf'), 'FONT'); writeFileSync(join(src, 'docs/f/OFL-a.txt'), 'OFL'); writeFileSync(join(src, 'docs/f/skip.png'), 'PNG');
  git(src, 'add', '-A'); git(src, 'commit', '-qm', 'one');
  const rev = git(src, 'log', '-1', '--format=%H', '--', 'docs/f');
  const record = { id: 'r1', source: { paths: ['docs/f'] }, rightsStatus: 'cleared', reusePolicy: 'open', license: 'CC-BY-4.0', reviewedRevision: reviewedRevisionFn(rev) };
  writeFileSync(join(src, 'rights/figure-rights.json'), JSON.stringify({ schemaVersion: 1, entries: [record] }));
  mkdirSync(join(repo, 'kit'));
  writeFileSync(join(repo, 'kit/sync-map.json'), JSON.stringify({ sourceRepo: 'gs', entries: [{ rightsId: 'r1', license: 'OFL-1.1', dest: 'kit/fonts', from: 'docs/f', include: ['*.ttf', 'OFL-*.txt'] }] }));
  return { src, repo };
}

test('cleared at current revision: copies matching files and writes manifest', async () => {
  const { src, repo } = fixture(r => r);
  const [res] = await sync({ sourceDir: src, repoRoot: repo });
  assert.equal(res.ok, true);
  assert.equal(readFileSync(join(repo, 'kit/fonts/a.ttf'), 'utf8'), 'FONT');
  assert.ok(!existsSync(join(repo, 'kit/fonts/skip.png')));
  const m = JSON.parse(readFileSync(join(repo, 'kit/MANIFEST.json'), 'utf8'));
  assert.equal(m.entries[0].gate, 'passed'); assert.equal(m.entries[0].files.length, 2);
});

test('stale clearance blocks and removes previously synced files', async () => {
  const { src, repo } = fixture(r => r);
  await sync({ sourceDir: src, repoRoot: repo });
  writeFileSync(join(src, 'docs/f/a.ttf'), 'CHANGED'); git(src, 'commit', '-qam', 'two');
  const [res] = await sync({ sourceDir: src, repoRoot: repo });
  assert.equal(res.ok, false);
  assert.ok(!existsSync(join(repo, 'kit/fonts')));
  assert.deepEqual(JSON.parse(readFileSync(join(repo, 'kit/MANIFEST.json'), 'utf8')).entries, []);
});

test('uncommitted changes in the source block', async () => {
  const { src, repo } = fixture(r => r);
  writeFileSync(join(src, 'docs/f/a.ttf'), 'DIRTY');
  const [res] = await sync({ sourceDir: src, repoRoot: repo });
  assert.match(res.reason, /uncommitted/);
});

test('dest outside kit/ is refused', async () => {
  const { src, repo } = fixture(r => r);
  writeFileSync(join(repo, 'kit/sync-map.json'), JSON.stringify({ sourceRepo: 'gs', entries: [{ rightsId: 'r1', license: 'MIT', dest: 'tools', from: 'docs/f', include: ['*'] }] }));
  await assert.rejects(sync({ sourceDir: src, repoRoot: repo }), /inside kit/);
});
