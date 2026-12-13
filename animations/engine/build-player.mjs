// Build one self-contained player page for a topic module (module dependencies embedded), so it opens
// from file://, in an OBS Browser Source, or on GitHub Pages.
//   node build-player.mjs <topic.mjs> [out.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc } from './core.mjs';
const topic = process.argv[2]; if (!topic) { console.error('usage: node build-player.mjs <topic.mjs> [out.html]'); process.exit(1); }
const out = process.argv[3] || join(dirname(topic), basename(topic, '.mjs') + '-player.html');
// Keep each module in its own scope. Bare aliases let the browser resolve
// relative dependencies even though the modules are delivered as data URLs.
const modules = new Map();
function embed(file) {
  if (modules.has(file)) return modules.get(file).name;
  const entry = { name: 'scene-module-' + modules.size };
  modules.set(file, entry);
  const staticImport = /^(import\s+(?:(?:[\w*{},\s]+?)\s+from\s+)?)(['"])([^'"\n]+)\2/gm;
  const source = readFileSync(file, 'utf8').replace(staticImport, (_, prefix, quote, path) => {
    if (!path.startsWith('.')) throw new Error('Expected a local module in ' + file + ': ' + path);
    return prefix + quote + embed(resolve(dirname(file), path)) + quote;
  });
  entry.url = 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
  return entry.name;
}
const scene = embed(resolve(topic));
const core = embed(fileURLToPath(new URL('./core.mjs', import.meta.url)));
const imports = Object.fromEntries([...modules.values()].map(({ name, url }) => [name, url]));
const title = esc(basename(topic, '.mjs')) + ' player';
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:transparent}#v{position:fixed;inset:0}#v svg{width:100%;height:100%}
#help{position:fixed;left:10px;bottom:10px;font:13px/1.4 system-ui,sans-serif;color:#E8ECF2;background:#0F1420cc;padding:8px 10px;border-radius:8px}#controls{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);padding:8px 14px;border-radius:8px;background:#0F1420e8;color:#E8ECF2;font:15px/1.4 system-ui,sans-serif}
#controls label{display:flex;align-items:center;gap:8px;white-space:nowrap}#controls input{width:clamp(95px,24vw,260px)}#controls output{min-width:4ch}
#help[hidden],#controls:empty{display:none}</style>
</head><body><div id="v"></div><div id="help" hidden></div><div id="controls"></div>
<script type="importmap">${JSON.stringify({ imports })}</script>
<script type="module">
import * as scene from '${scene}';
const { CLIPS, DEFAULTS, frame, duration } = scene;
import { PALETTES, STYLES } from '${core}';
(() => {
  const q = new URLSearchParams(location.search || location.hash.slice(1));
  const seq = (q.get('seq') || q.get('clip') || Object.keys(CLIPS).join(',')).split(',').filter(Boolean);
  const known = new Set(['seq', 'clip', 'style', 'palette', 'lang', 'text', 'transparent', 'colors', 'loop', 'autoplay', 'speed', 'w', 'h', 'ui']);
  const base = { style: q.get('style') || DEFAULTS.style || 'glow', palette: q.get('palette') || DEFAULTS.palette || 'nightlab', lang: q.get('lang') || 'en',
    text: q.get('text') !== '0', transparent: q.get('transparent') === '1', width: +(q.get('w') || 1920), height: +(q.get('h') || 1080) };
  if (q.get('colors')) { const c = q.get('colors').split(',').map((x) => '#' + x.replace('#', '')); base.palette = { ground: c[0], main: c[1], ink: c[2], accent: c[3], extra: c[4] || c[3] }; }
  const extra = {}; for (const [k, v] of q) if (!known.has(k)) extra[k] = isNaN(+v) ? v : +v;   // any topic option, e.g. ?gain=1.2
  const loop = q.get('loop') !== '0', speed = +(q.get('speed') || 1), view = document.getElementById('v'), help = document.getElementById('help');
  let i = 0, t0 = performance.now(), paused = q.get('autoplay') === '0', held = 0;
  const opts = () => ({ ...base, ...(CLIPS[seq[i]] || { clip: seq[i] }), ...extra, uid: 'p' + i });
  const restart = () => { t0 = performance.now(); held = 0; };
  const controls = document.getElementById('controls');
  const updateControls = [];
  if (q.get('ui') !== '0' && base.text && !base.transparent) {
    for (const [key, spec] of Object.entries(scene.PLAYER_RANGES || {})) {
      const row = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'range';
      input.min = spec.min;
      input.max = spec.max;
      input.step = spec.step;
      const output = document.createElement('output');
      output.setAttribute('aria-hidden', 'true');
      function update() {
        input.value = extra[key] ?? spec.values?.[seq[i]] ?? DEFAULTS[key];
        output.value = input.value + (spec.unit || '');
        input.setAttribute('aria-valuetext', output.value);
      }
      input.addEventListener('input', () => { extra[key] = input.valueAsNumber; update(); });
      row.append(spec.label[base.lang] || spec.label.en, input, output);
      controls.append(row);
      updateControls.push(update);
      update();
    }
  }
  function tick(now) {
    const o = opts(), dur = duration(o); let t = paused ? held : (now - t0) / 1000 * speed;
    if (!paused) held = t; if (t > dur) t = loop ? t % dur : dur;
    view.innerHTML = frame({ ...o, t }).svg; requestAnimationFrame(tick);
  }
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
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
    for (const update of updateControls) update();
    help.textContent = seq[i] + ' (' + (i + 1) + '/' + seq.length + ') · ' + base.style + ' · ' + (typeof base.palette === 'string' ? base.palette : 'custom') +
      ' — Space pause, →/PgDn next, ←/PgUp prev, R restart, T text, B background, S style, C colours, H help';
  });
  requestAnimationFrame(tick);
})();
</script></body></html>
`;
writeFileSync(out, html); console.log(out, html.length, 'bytes');
