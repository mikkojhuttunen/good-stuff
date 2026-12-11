// Export SVG frames of clips, for beamer (animate package), video editors and OBS.
//
//   node tools/export-frames.mjs [--clips fundamental,harmonics] [--style glow] [--palette nightlab]
//        [--text 0|1] [--font Kolumbus] [--transparent 0|1] [--lang en|fi] [--fps 25] [--w 1920 --h 1080] [--out frames]
//
// Writes  out/<clip>-<style>-<palette>[-notext][-alpha]/f_0000.svg ...  and a frames.json
// (fps, count, duration). Convert with ../../engine/render.sh (rsvg-convert + ffmpeg).
import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { frame, duration, CLIPS } from '../src/string-modes.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const clips = arg('clips', Object.keys(CLIPS).join(',')).split(',');
const fps = +arg('fps', 25), style = arg('style', 'glow'), palette = arg('palette', 'nightlab');
const text = arg('text', '1') !== '0', transparent = arg('transparent', '0') !== '0', lang = arg('lang', 'en');
const font = arg('font', 'Kolumbus'), width = +arg('w', 1920), height = +arg('h', 1080), out = arg('out', 'frames');

for (const name of clips) {
  const c = CLIPS[name]; if (!c) { console.error('unknown clip', name); continue; }
  const o = { ...c, style, palette, text, transparent, lang, font, width, height, uid: name.replace(/[^a-z0-9]/gi, '') };
  const dur = duration(o), count = Math.max(1, Math.round(dur * fps));
  const dir = out + '/' + [name, style, palette].join('-') + (text ? '' : '-notext') + (transparent ? '-alpha' : '');
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < count; i++) {
    // t spans [0, dur) evenly: a looping clip's last frame leads straight back into the first
    writeFileSync(dir + '/f_' + String(i).padStart(4, '0') + '.svg', frame({ ...o, t: i * dur / count }).svg);
  }
  writeFileSync(dir + '/frames.json', JSON.stringify({ clip: name, fps, count, duration: dur, style, palette, text, transparent, lang, font }, null, 1));
  console.log(dir, count, 'frames,', dur.toFixed(2), 's');
}

// clips.tex: one \stringclip{<dir>} macro for beamer, with every exported clip's frame count and fps,
// so slides never hard-code frame numbers.   \input{frames/clips.tex}  then
// \stringclip[width=.8\linewidth,autoplay,loop]{harmonic3-chalk-slide-notext}
const lines = ['% written by tools/export-frames.mjs; needs \\usepackage{animate}',
  '\\providecommand{\\stringclippath}{frames/}',
  '\\providecommand{\\stringclip}[2][]{\\animategraphics[#1]{\\csname smfps@#2\\endcsname}{\\stringclippath#2/pdf/f_}{0000}{\\csname smlast@#2\\endcsname}}'];
for (const d of readdirSync(out).sort()) {
  const j = out + '/' + d + '/frames.json';
  if (!existsSync(j)) continue;
  const m = JSON.parse(readFileSync(j, 'utf8'));
  lines.push('\\expandafter\\def\\csname smfps@' + d + '\\endcsname{' + m.fps + '}\\expandafter\\def\\csname smlast@' + d + '\\endcsname{' + String(m.count - 1).padStart(4, '0') + '}');
}
writeFileSync(out + '/clips.tex', lines.join('\n') + '\n');
console.log(out + '/clips.tex:', lines.length - 3, 'clips');
