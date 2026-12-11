// Fail-closed publishing guard. Dependency-free. Usage: node tools/check-public.mjs [--strict]
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export const ALLOWED_LICENSES = new Set(['CC-BY-4.0', 'MIT', 'OFL-1.1', 'CC0-1.0']);
export const DENIED_EXT = /\.(mp4|webm|mov|mkv|avi|zip|7z|rar|tar|gz|pptx?|docx?|xlsx?|key|psd)$/i;
export const MAX_BYTES = 5 * 1024 * 1024;
const TEXT_EXT = /\.(md|txt|json|ya?ml|mjs|js|ts|css|html|svg|tex|py|sh|csv)$/i;
const SECRET = [/sk-ant-[A-Za-z0-9_-]{10,}/, /gh[pousr]_[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{10,}/];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const EMAIL_OK = /@(users\.noreply\.github\.com|example\.(com|org)|anthropic\.com)$/;

export function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      if (glob[i + 2] === '/') { re += '(?:.*/)?'; i += 2; } else { re += '.*'; i += 1; }
    } else if (c === '*') re += '[^/]*';
    else re += c.replace(/[.+^${}()|[\]\\?]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

// files: string[] of repo-relative paths. io: { read(path)->Buffer|null, size(path)->number }
export function evaluate({ files, register, io }) {
  const errors = [], pending = [];
  if (register?.schemaVersion !== 1 || !Array.isArray(register.entries)) {
    return { errors: ['rights/REGISTER.json is missing or has the wrong schema'], pending };
  }
  const compiled = register.entries.map(e => ({ e, res: (e.paths || []).map(globToRegExp) }));
  let manifest = null;
  try { const b = io.read('kit/MANIFEST.json'); if (b) manifest = JSON.parse(b.toString('utf8')); }
  catch { errors.push('kit/MANIFEST.json is not valid JSON'); }
  const manifestFiles = new Map();
  for (const ent of manifest?.entries || []) {
    if (ent.gate !== 'passed') errors.push(`kit manifest entry ${ent.rightsId}: graphics-styles rights gate not recorded as passed`);
    for (const f of ent.files || []) {
      if (!ALLOWED_LICENSES.has(f.license)) errors.push(`kit/${f.path}: licence "${f.license}" is not allowed`);
      manifestFiles.set(f.repoPath, f);
    }
  }

  for (const file of files) {
    if (DENIED_EXT.test(file)) { errors.push(`${file}: file type is never published here (videos go to Releases)`); continue; }
    if (io.size(file) > MAX_BYTES) { errors.push(`${file}: larger than ${MAX_BYTES / 1048576} MB`); continue; }
    const hits = compiled.filter(c => c.res.some(r => r.test(file))).map(c => c.e);
    if (!hits.length) { errors.push(`${file}: no entry in rights/REGISTER.json (blocked by default)`); continue; }
    for (const h of hits) {
      if (h.rightsStatus !== 'cleared') pending.push(`${file}: entry "${h.id}" is ${h.rightsStatus}`);
      else if (h.license !== 'per-manifest' && !ALLOWED_LICENSES.has(h.license)) errors.push(`${file}: entry "${h.id}" has disallowed licence "${h.license}"`);
      else if (!h.attribution || !h.decisionDate) errors.push(`${file}: entry "${h.id}" lacks attribution or decisionDate`);
    }
    if (file.startsWith('kit/') && file !== 'kit/MANIFEST.json' && !/^kit\/(README\.md|sync-map\.json)$/.test(file)) {
      const m = manifestFiles.get(file);
      const buf = io.read(file);
      if (!m) errors.push(`${file}: not listed in kit/MANIFEST.json (kit/ is written only by tools/sync-kit.mjs)`);
      else if (buf && createHash('sha256').update(buf).digest('hex') !== m.sha256) errors.push(`${file}: differs from kit/MANIFEST.json (edited by hand?)`);
    }
    if (TEXT_EXT.test(file) && file !== 'tools/check-public.mjs' && !file.endsWith('.test.mjs')) {
      const buf = io.read(file);
      if (buf && buf.length < 1048576) {
        const t = buf.toString('utf8');
        for (const s of SECRET) if (s.test(t)) errors.push(`${file}: looks like it contains a secret (${s})`);
        for (const m of t.match(new RegExp(EMAIL, 'g')) || []) if (!EMAIL_OK.test(m)) errors.push(`${file}: contains e-mail address ${m}`);
      }
    }
  }
  for (const [repoPath] of manifestFiles) if (!files.includes(repoPath)) errors.push(`${repoPath}: listed in kit/MANIFEST.json but missing`);
  return { errors, pending };
}

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const strict = process.argv.includes('--strict');
  const out = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' });
  const files = out.split('\0').filter(f => f && existsSync(resolve(root, f)));
  const register = JSON.parse(readFileSync(resolve(root, 'rights/REGISTER.json'), 'utf8'));
  const io = {
    read: p => { const f = resolve(root, p); return existsSync(f) ? readFileSync(f) : null; },
    size: p => statSync(resolve(root, p)).size,
  };
  const { errors, pending } = evaluate({ files, register, io });
  for (const p of pending) console.log((strict ? 'FAIL ' : 'PENDING ') + p);
  for (const e of errors) console.log('FAIL ' + e);
  const bad = errors.length + (strict ? pending.length : 0);
  console.log(bad ? `\ncheck-public: ${bad} problem(s)` : `\ncheck-public: ok (${files.length} files${pending.length ? `, ${pending.length} pending review` : ''})`);
  process.exit(bad ? 1 : 0);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
