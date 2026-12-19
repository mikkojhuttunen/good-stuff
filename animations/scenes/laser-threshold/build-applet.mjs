// Build the live applet page (core + topic + applet-ui.js inlined; opens from file:// and in an OBS Browser Source).
//   node build-applet.mjs [out.html]
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const strip = (s) => s.replace(/^import[^;]*;\s*$/gm, '').replace(/^export /gm, '');
const code = strip(readFileSync(new URL('../../engine/core.mjs', here), 'utf8')) + '\n' + strip(readFileSync(new URL('text.mjs', here), 'utf8')) + '\n' + strip(readFileSync(new URL('laser-threshold.mjs', here), 'utf8')) + '\n' + readFileSync(new URL('applet-ui.js', here), 'utf8');
const out = process.argv[2] || 'laser-threshold-applet.html';
writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Laser threshold applet</title>
<style>html,body{margin:0;height:100%;overflow:hidden;background:transparent;font:15px/1.3 system-ui,sans-serif}
#v{position:fixed;inset:0}#v svg{width:100%;height:100%;display:block}
#ui{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:center;
background:#0F1420d9;color:#E8ECF2;padding:6px 12px;border-radius:10px;font-size:clamp(11px,1.3vw,15px)}#ui[hidden]{display:none}
#ui label{display:flex;gap:6px;align-items:center}#ui input{width:min(22vw,220px)}#ui b{min-width:3.2em;font-variant-numeric:tabular-nums}
#ui button{font:inherit;background:#E8ECF2;color:#0F1420;border:0;border-radius:6px;padding:4px 10px;cursor:pointer}</style>
</head><body><div id="v"></div><div id="ui"></div>
<script>
${code}
</script></body></html>
`);
console.log(out);
