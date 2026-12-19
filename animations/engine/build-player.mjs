// Build one self-contained player page for a topic module (core + topic inlined), so it opens
// from file://, in an OBS Browser Source, or on GitHub Pages.
//   node build-player.mjs <topic.mjs> [out.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const topic = process.argv[2]; if (!topic) { console.error('usage: node build-player.mjs <topic.mjs> [out.html]'); process.exit(1); }
const out = process.argv[3] || join(dirname(topic), basename(topic, '.mjs') + '-player.html');
const strip = (s) => s.replace(/^import[^;]*;\s*$/gm, '').replace(/^export /gm, '');
const source = readFileSync(topic, 'utf8');
const captions = source.includes("import { captions }") ? strip(readFileSync(join(dirname(topic), 'text.mjs'), 'utf8')) : '';
const code = captions + '\n' + strip(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'core.mjs'), 'utf8')) + '\n' + strip(source);
const title = basename(topic, '.mjs') + ' player';
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:transparent}#v{position:fixed;inset:0}#v svg{width:100%;height:100%}
#help{position:fixed;left:10px;bottom:10px;font:13px/1.4 system-ui,sans-serif;color:#E8ECF2;background:#0F1420cc;padding:8px 10px;border-radius:8px}#help[hidden]{display:none}</style>
</head><body><div id="v"></div><div id="help" hidden></div>
<script>
${code}
(() => {
  const q = new URLSearchParams(location.search || location.hash.slice(1));
  const seq = (q.get('seq') || q.get('clip') || Object.keys(CLIPS).join(',')).split(',').filter(Boolean);
  const known = new Set(['seq', 'clip', 'style', 'palette', 'lang', 'text', 'transparent', 'colors', 'loop', 'autoplay', 'speed', 'w', 'h']);
  const base = { style: q.get('style') || 'glow', palette: q.get('palette') || 'nightlab', lang: q.get('lang') || 'en',
    text: q.get('text') !== '0', transparent: q.get('transparent') === '1', width: +(q.get('w') || 1920), height: +(q.get('h') || 1080) };
  if (q.get('colors')) { const c = q.get('colors').split(',').map((x) => '#' + x.replace('#', '')); base.palette = { ground: c[0], main: c[1], ink: c[2], accent: c[3], extra: c[4] || c[3] }; }
  const extra = {}; for (const [k, v] of q) if (!known.has(k)) extra[k] = isNaN(+v) ? v : +v;   // any topic option, e.g. ?gain=1.2
  const loop = q.get('loop') !== '0', speed = +(q.get('speed') || 1), view = document.getElementById('v'), help = document.getElementById('help');
  let i = 0, t0 = performance.now(), paused = q.get('autoplay') === '0', held = 0;
  const opts = () => ({ ...base, ...(CLIPS[seq[i]] || { clip: seq[i] }), ...extra, uid: 'p' + i });
  const restart = () => { t0 = performance.now(); held = 0; };
  function tick(now) {
    const o = opts(), dur = duration(o); let t = paused ? held : (now - t0) / 1000 * speed;
    if (!paused) held = t; if (t > dur) t = loop ? t % dur : dur;
    view.innerHTML = frame({ ...o, t }).svg; requestAnimationFrame(tick);
  }
  addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === ' ') { paused = !paused; if (!paused) t0 = performance.now() - held * 1000 / speed; }
    else if (k === 'ArrowRight' || k === 'PageDown') { i = Math.min(seq.length - 1, i + 1); restart(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { i = Math.max(0, i - 1); restart(); }
    else if (k === 'r' || k === 'Home') restart();
    else if (k === 't') base.text = !base.text;
    else if (k === 'b') base.transparent = !base.transparent;
    else if (k === 's') { const s = Object.keys(STYLES); base.style = s[(s.indexOf(base.style) + 1) % s.length]; }
    else if (k === 'c' && typeof base.palette === 'string') { const s = Object.keys(PALETTES); base.palette = s[(s.indexOf(base.palette) + 1) % s.length]; }
    else if (k === 'h' || k === '?') help.hidden = !help.hidden;
    help.textContent = seq[i] + ' (' + (i + 1) + '/' + seq.length + ') · ' + base.style + ' · ' + (typeof base.palette === 'string' ? base.palette : 'custom') +
      ' — Space pause, →/PgDn next, ←/PgUp prev, R restart, T text, B background, S style, C colours, H help';
  });
  requestAnimationFrame(tick);
})();
</script></body></html>
`;
writeFileSync(out, html); console.log(out, html.length, 'bytes');
