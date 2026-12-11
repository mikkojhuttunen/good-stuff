import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { evaluate, globToRegExp } from './check-public.mjs';

const entry = (o = {}) => ({ id: 'e', paths: ['docs/**'], origin: 'original', rightsStatus: 'cleared', license: 'CC-BY-4.0', attribution: 'a', decisionDate: '2026-12-11', ...o });
const run = (files, entries, blobs = {}) => evaluate({
  files, register: { schemaVersion: 1, entries },
  io: { read: p => (p in blobs ? Buffer.from(blobs[p]) : null), size: p => (blobs[p] || '').length },
});

test('glob: * stays in folder, ** crosses folders', () => {
  assert.ok(globToRegExp('courses/*/README.md').test('courses/a/README.md'));
  assert.ok(!globToRegExp('courses/*/README.md').test('courses/a/b/README.md'));
  assert.ok(globToRegExp('docs/**').test('docs/a/b.md'));
});
test('uncovered file is blocked', () => assert.match(run(['x.png'], [entry()]).errors[0], /no entry/));
test('covered cleared file passes', () => assert.deepEqual(run(['docs/a.md'], [entry()]).errors, []));
test('review-required is pending, not an error', () => {
  const r = run(['docs/a.md'], [entry({ rightsStatus: 'review-required' })]);
  assert.equal(r.errors.length, 0); assert.equal(r.pending.length, 1);
});
test('one uncleared match among several fails closed as pending', () => {
  const r = run(['docs/a.md'], [entry(), entry({ id: 'f', rightsStatus: 'review-required' })]);
  assert.equal(r.pending.length, 1);
});
test('disallowed licence is an error', () => assert.match(run(['docs/a.md'], [entry({ license: 'proprietary' })]).errors[0], /disallowed licence/));
test('videos and archives are always rejected', () => {
  assert.match(run(['docs/a.mp4'], [entry()]).errors[0], /never published/);
  assert.match(run(['docs/a.zip'], [entry()]).errors[0], /never published/);
});
test('secrets and e-mail addresses are caught', () => {
  assert.match(run(['docs/a.md'], [entry()], { 'docs/a.md': 'key ghp_abcdefghijklmnopqrstuvwx' }).errors[0], /secret/);
  assert.match(run(['docs/a.md'], [entry()], { 'docs/a.md': 'mail me@somewhere.fi' }).errors[0], /e-mail/);
  assert.deepEqual(run(['docs/a.md'], [entry()], { 'docs/a.md': 'ok 1+2@users.noreply.github.com' }).errors, []);
});
test('kit files must match the manifest', () => {
  const sha = createHash('sha256').update('font').digest('hex');
  const manifest = JSON.stringify({ entries: [{ rightsId: 'r', gate: 'passed', files: [{ path: 'fonts/a.ttf', repoPath: 'kit/fonts/a.ttf', sha256: sha, license: 'OFL-1.1' }] }] });
  const kit = entry({ id: 'kit', paths: ['kit/**'], license: 'per-manifest' });
  const base = { 'kit/MANIFEST.json': manifest };
  assert.deepEqual(run(['kit/MANIFEST.json', 'kit/fonts/a.ttf'], [kit], { ...base, 'kit/fonts/a.ttf': 'font' }).errors, []);
  assert.match(run(['kit/MANIFEST.json', 'kit/fonts/a.ttf'], [kit], { ...base, 'kit/fonts/a.ttf': 'edited' }).errors[0], /differs/);
  assert.match(run(['kit/MANIFEST.json', 'kit/fonts/b.ttf'], [kit], { ...base, 'kit/fonts/b.ttf': 'x' }).errors.join(), /not listed/);
});
test('manifest entry without a passed gate is an error', () => {
  const manifest = JSON.stringify({ entries: [{ rightsId: 'r', gate: 'skipped', files: [] }] });
  assert.match(run([], [entry()], { 'kit/MANIFEST.json': manifest }).errors[0], /gate not recorded/);
});
