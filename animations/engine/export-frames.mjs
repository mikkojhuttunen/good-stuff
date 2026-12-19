// Export SVG frames of a topic's clips (+ frames.json, + clips.tex for beamer).
//   node export-frames.mjs <topic.mjs> [--clips a,b] [--style glow] [--palette nightlab] [--text 0|1] [--font Kolumbus]
//        [--transparent 0|1] [--lang en|fi] [--fps 25] [--speed 1] [--w 1920 --h 1080] [--out frames] [--set key=value,...] [--look module.mjs] [--steps]
// Then: render.sh frames/<dir> pdf png webm mp4
import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const topic = process.argv[2]; if (!topic || topic.startsWith('--')) { console.error('usage: node export-frames.mjs <topic.mjs> [options]'); process.exit(1); }
const M = await import(pathToFileURL(resolve(topic)).href);
// --look <module.mjs[,module2.mjs]>: a look module (for example the private graphics-styles one) registers extra line styles, then pick them with --set axisStyle=<name>, line=<name>, arrowTip=<name>.
const lookArg = process.argv.indexOf('--look');
if (lookArg > 0) {
  const LS = await import('./line-styles.mjs'), AR = await import('./arrows.mjs');
  for (const f of process.argv[lookArg + 1].split(',')) { const L = await import(pathToFileURL(resolve(f)).href); L.register({ registerLineStyle: LS.registerLineStyle, registerArrowTip: AR.registerArrowTip, setArrowDefaults: AR.setArrowDefaults, drawLine: LS.drawLine, rng: LS.rng, dOf: LS.dOf, resample: LS.resample }); }
}
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const clips = arg('clips', Object.keys(M.CLIPS).join(',')).split(',');
const slides = process.argv.includes('--steps');
const fps = +arg('fps', 25), style = arg('style', slides ? 'plain' : 'glow'), palette = arg('palette', slides ? 'bench' : 'nightlab');
// Keep playback separate from optical front speed (the existing --set speed).
const speed = +arg('speed', 1);
if (!(speed > 0 && speed <= 1)) throw new RangeError('--speed must be greater than 0 and at most 1');
const text = arg('text', '1') !== '0', transparent = arg('transparent', '0') !== '0', lang = arg('lang', 'en'), font = arg('font', 'Kolumbus');
const width = +arg('w', 1920), height = +arg('h', 1080), out = arg('out', 'frames');
const set = Object.fromEntries(arg('set', '').split(',').filter(Boolean).map((kv) => { const [k, v] = kv.split('='); return [k, isNaN(+v) ? v : +v]; }));
if (slides && !M.keyCount) { console.error('this scene has no key moments (keyCount missing)'); process.exit(1); }
for (const name of clips) {
  const c = M.CLIPS[name];
  if (slides) {
    const n = M.keyCount(name); if (!n) { console.error(name, ': no key moments, skipped'); continue; }
    const o = { ...c, ...set, style, palette, text, transparent, lang, font, width, height, uid: name.replace(/[^a-z0-9]/gi, '') };
    const dir = out + '/' + [name, 'steps', style, palette].join('-') + (text ? '' : '-notext') + (transparent ? '-alpha' : '');
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < n; i++) writeFileSync(dir + '/f_' + String(i).padStart(4, '0') + '.svg', M.frame({ ...o, key: i }).svg);
    const base = dir.split('/').pop();
    writeFileSync(dir + '/steps.tex', ['% written by export-frames.mjs --steps: one overlay per key moment; \\input it inside a beamer frame (needs graphicx), after render.sh <dir> pdf', ...Array.from({ length: n }, (_, i) => '\\only<' + (i + 1) + '>{\\includegraphics[width=\\textwidth]{' + base + '/pdf/f_' + String(i).padStart(4, '0') + '.pdf}}')].join('\n') + '\n');
    console.log(dir, n, 'key frames');
    continue;
  } if (!c) { console.error('unknown clip', name); continue; }
  const o = { ...c, ...set, style, palette, text, transparent, lang, font, width, height, uid: name.replace(/[^a-z0-9]/gi, '') };
  const timeline = M.duration(o), dur = timeline / speed, count = Math.max(1, Math.round(dur * fps));
  if (!Number.isSafeInteger(count)) throw new RangeError('Invalid frame count');
  const dir = out + '/' + [name, style, palette].join('-') + (text ? '' : '-notext') + (transparent ? '-alpha' : '');
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < count; i++) {
    const { svg } = M.frame({ ...o, playbackRate: speed, t: i * timeline / count });          // t in [0, timeline): loops close exactly
    if (/NaN|undefined|Infinity/.test(svg.replace(/href="data:[^"]*"/g, ''))) throw new Error(name + ': bad number in frame ' + i);
    writeFileSync(dir + '/f_' + String(i).padStart(4, '0') + '.svg', svg);
  }
  writeFileSync(dir + '/frames.json', JSON.stringify({ clip: name, fps, count, duration: dur, speed, style, palette, text, transparent, lang, font, set }, null, 1));
  console.log(dir, count, 'frames,', dur.toFixed(2), 's');
}
const lines = ['% written by export-frames.mjs; needs \\usepackage{animate}', '\\providecommand{\\animclippath}{frames/}',
  '\\providecommand{\\animclip}[2][]{\\animategraphics[#1]{\\csname acfps@#2\\endcsname}{\\animclippath#2/pdf/f_}{0000}{\\csname aclast@#2\\endcsname}}'];
for (const d of readdirSync(out).sort()) {
  const j = out + '/' + d + '/frames.json'; if (!existsSync(j)) continue;
  const m = JSON.parse(readFileSync(j, 'utf8'));
  lines.push('\\expandafter\\def\\csname acfps@' + d + '\\endcsname{' + m.fps + '}\\expandafter\\def\\csname aclast@' + d + '\\endcsname{' + String(m.count - 1).padStart(4, '0') + '}');
}
writeFileSync(out + '/clips.tex', lines.join('\n') + '\n');
