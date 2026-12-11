// Builds player.html: one self-contained file (engine inlined), so it opens from file://,
// in OBS as a Browser Source, or on GitHub Pages. Run: node tools/build-player.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('..', import.meta.url);
// Inline ES modules into one script: each file gets its own scope; its exports become names for
// the files after it (so helpers with the same name in two files don't clash).
function bundleModules(files, read) {
  return files.map((f, i) => {
    const src = read(f), names = [...src.matchAll(/^export\s+(?:const|let|function\*?|class|async function)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
    const body = src.replace(/^import[^;]*;\s*$/gm, '').replace(/^export /gm, '');
    return 'const __m' + i + ' = (() => {\n' + body + '\nreturn { ' + names.join(', ') + ' };\n})();\nconst { ' + names.join(', ') + ' } = __m' + i + ';';
  }).join('\n');
}
const engine = bundleModules([new URL('../../engine/line-styles.mjs', here), new URL('src/string-modes.mjs', here)], (u) => readFileSync(u, 'utf8'));

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>String modes player</title>
<meta name="claude:search" content="A looping animation of one vibrating string: fundamental, a shortened string and harmonics 2 to 4, slowed and exaggerated for teaching. Keys switch clips, drawing style, colours and captions; a transparent background suits screen-recording overlays.">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:transparent}
#v{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
#v svg{width:100%;height:100%}
#help{position:fixed;left:10px;bottom:10px;font:13px/1.4 system-ui,sans-serif;color:#E8ECF2;background:#0F1420cc;padding:8px 10px;border-radius:8px;max-width:520px}
#help[hidden]{display:none}
</style></head><body>
<div id="v"></div>
<div id="help" hidden></div>
<script>
${engine}
// ---------- player ----------
(() => {
  const q = new URLSearchParams(location.search || location.hash.slice(1)), num = (k, d) => (q.has(k) ? +q.get(k) : d), bool = (k, d) => (q.has(k) ? q.get(k) !== '0' : d);
  // A list of clips to step through, e.g. ?seq=fundamental,half-length,harmonics,summary
  const seq = (q.get('seq') || q.get('clip') || Object.keys(CLIPS).join(',')).split(',').map((s) => s.trim()).filter(Boolean);
  const base = {
    style: q.get('style') || 'glow', palette: q.get('palette') || 'nightlab', lang: q.get('lang') || 'en',
    text: bool('text', true), transparent: bool('transparent', false), amp: num('amp', 0.2), slow: num('slow', 1000), f1: num('f1', 330), hold: num('hold', 3),
    width: num('w', 1920), height: num('h', 1080),
  };
  if (q.get('colors')) {   // ?colors=ground,string,ink,accent  (hex without #)
    const c = q.get('colors').split(',').map((h) => '#' + h.replace('#', ''));
    base.palette = { ground: c[0], string: c[1], ink: c[2], accent: c[3] };
  }
  const extra = {};
  for (const k of ['n', 'len', 'lenFrom', 'lenTo']) if (q.has(k)) extra[k] = +q.get(k);
  const loop = bool('loop', true), speed = num('speed', 1), help = document.getElementById('help'), view = document.getElementById('v');
  let i = 0, t0 = performance.now(), paused = !bool('autoplay', true), held = 0;
  const opts = () => {
    const name = seq[i], c = CLIPS[name] || { clip: name };
    return { ...base, ...c, ...extra, uid: 'p' + i };
  };
  const restart = () => { t0 = performance.now(); held = 0; };
  function tick(now) {
    const o = opts(), dur = duration(o);
    let t = paused ? held : (now - t0) / 1000 * speed;
    if (!paused) held = t;
    if (t > dur) t = loop ? t % dur : dur;
    view.innerHTML = frame({ ...o, t }).svg;
    requestAnimationFrame(tick);
  }
  addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === ' ' || k === 'k') { paused = !paused; if (!paused) t0 = performance.now() - held * 1000 / speed; }
    else if (k === 'ArrowRight' || k === 'PageDown' || k === 'n') { i = Math.min(seq.length - 1, i + 1); restart(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'p') { i = Math.max(0, i - 1); restart(); }
    else if (k === 'r' || k === 'Home') restart();
    else if (k === 't') base.text = !base.text;
    else if (k === 'b') base.transparent = !base.transparent;
    else if (k === 's') { const s = Object.keys(STYLES); base.style = s[(s.indexOf(base.style) + 1) % s.length]; }
    else if (k === 'c' && typeof base.palette === 'string') { const s = Object.keys(PALETTES); base.palette = s[(s.indexOf(base.palette) + 1) % s.length]; }
    else if (k >= '1' && k <= '8') extra.n = +k;
    else if (k === 'h' || k === '?') { help.hidden = !help.hidden; }
    help.innerHTML = '<b>' + seq[i] + '</b> (' + (i + 1) + '/' + seq.length + ') style ' + base.style + ', palette ' + (typeof base.palette === 'string' ? base.palette : 'custom') +
      '<br>Space pause \\u00b7 \\u2192/PgDn next \\u00b7 \\u2190/PgUp prev \\u00b7 R restart \\u00b7 T text \\u00b7 B background \\u00b7 S style \\u00b7 C colours \\u00b7 1-8 harmonic \\u00b7 H help';
  });
  requestAnimationFrame(tick);
})();
</script></body></html>
`;
writeFileSync(new URL('player.html', here), html);
console.log('player.html written,', html.length, 'bytes');
