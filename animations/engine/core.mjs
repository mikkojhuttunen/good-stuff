// core.mjs: shared look and helpers for physics explainer clips (dependency-free ES module).
// A topic module imports this and exports CLIPS, duration(o) and frame(o) -> { svg, counts, box, dur }.
// Every value is computed from opts.t alone (deterministic: same opts, same SVG string).

export const r1 = (v) => Math.round(v * 10) / 10;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));         // 0..1 across a..b
export const lerp = (a, b, x) => a + (b - a) * x;
export const eio = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export const eo = (x) => 1 - Math.pow(1 - x, 3);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Seeded PRNG (mulberry32): use for particles, photons, noise. Never Math.random.
export function rng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : [...String(seed)].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0), 1);
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Palettes are roles: ground (background), main (the glowing subject), ink (text, outlines),
// accent (nodes, markers, the one thing to look at), extra (a second subject colour).
export const PALETTES = {
  nightlab:   { ground: '#0F1420', main: '#F2B84B', ink: '#E8ECF2', accent: '#5CC8D7', extra: '#E86A5C' },
  chalkboard: { ground: '#1F3B33', main: '#F4F1E6', ink: '#CFE3D6', accent: '#F2C14E', extra: '#F28B6E' },
  paper:      { ground: '#F6F2E8', main: '#1E4E8C', ink: '#1B1B1F', accent: '#D9573B', extra: '#2E8B57' },
  slide:      { ground: '#FFFFFF', main: '#12355B', ink: '#333333', accent: '#C0392B', extra: '#2E7D9A' },
  // bench: white background, red rays, light-blue lenses with darker edges (optics diagrams). lens / lensEdge are optional roles
  // read by opticsStyle(); use it with the plain style (no glow): --palette bench --style plain.
  bench:      { ground: '#FFFFFF', main: '#D62F2F', ink: '#1F2933', accent: '#1F5F99', extra: '#E58A00', lens: '#BFE1F6', lensEdge: '#2B6CA3' },
};
export function palette(p) {
  return typeof p === 'string' ? (PALETTES[p] || PALETTES.nightlab) : { ...PALETTES.nightlab, ...(p || {}) };
}

// Look of optical parts (lenses, beamsplitters, prisms) for parts.mjs draw(): light fill and darker edge when the palette
// has lens roles (bench), the older translucent accent fill otherwise.
export function opticsStyle(P, k = 1) {
  return P.lens ? { stroke: P.lensEdge || P.ink, fill: P.lens, fillOpacity: 0.85, width: 4 * k } : { stroke: P.ink, fill: P.accent, fillOpacity: 0.16, width: 4 * k };
}

// Drawing styles = which layers a glowing line gets. Topic code calls glowPath() for its subjects.
export const STYLES = {
  glow:   { glow: true,  trails: 3, envelope: false, markers: true, strobe: 0, chalk: false },
  chalk:  { glow: false, trails: 0, envelope: true,  markers: true, strobe: 0, chalk: true },
  strobe: { glow: false, trails: 0, envelope: false, markers: true, strobe: 7, chalk: false },
  plain:  { glow: false, trails: 0, envelope: false, markers: false, strobe: 0, chalk: false },
};
export function style(o) { return { ...(STYLES[o.style] || STYLES.glow), ...(o.layers || {}) }; }

// A glowing line: d(tt) returns SVG path data at time tt. Trails are copies at earlier times.
// envelope: optional array of path data drawn dashed (extreme shapes); strobeD(k, K): k-th snapshot.
export function glowPath(st, P, d, t, w = 1, opts = {}) {
  const col = opts.color || P.main, out = [], sw = (v) => r1(v * w);
  if (st.envelope && opts.envelope) for (const e of opts.envelope) out.push('<path d="' + e + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".45" stroke-width="' + sw(3) + '" stroke-dasharray="' + sw(12) + ' ' + sw(10) + '" stroke-linecap="round"/>');
  if (st.strobe && opts.strobeD) for (let k = 0; k < st.strobe; k++) out.push('<path d="' + opts.strobeD(k, st.strobe) + '" fill="none" stroke="' + col + '" stroke-opacity=".16" stroke-width="' + sw(2.2) + '"/>');
  for (let k = st.trails; k >= 1; k--) out.push('<path d="' + d(t - 0.07 * k) + '" fill="none" stroke="' + col + '" stroke-opacity="' + r1(0.26 / k) + '" stroke-width="' + sw(3) + '" stroke-linecap="round"/>');
  const now = d(t);
  if (st.glow) {
    out.push('<path d="' + now + '" fill="none" stroke="' + col + '" stroke-opacity=".09" stroke-width="' + sw(30) + '" stroke-linecap="round"/>');
    out.push('<path d="' + now + '" fill="none" stroke="' + col + '" stroke-opacity=".26" stroke-width="' + sw(12) + '" stroke-linecap="round"/>');
  }
  if (st.chalk) out.push('<path d="' + now + '" fill="none" stroke="' + col + '" stroke-opacity=".35" stroke-width="' + sw(7) + '" stroke-linecap="round" transform="translate(0 ' + [0.8, -0.6, 0.2][Math.floor(t * 12) % 3] + ')"/>');
  out.push('<path d="' + now + '" fill="none" stroke="' + col + '" stroke-width="' + sw(st.glow ? 4.5 : 4) + '" stroke-linecap="round"/>');
  return out.join('');
}

// A glowing dot (photon, particle): radius r, with halo when the style glows.
export function glowDot(st, P, x, y, r, color, op = 1) {
  const c = color || P.main;
  return (st.glow ? '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r * 3) + '" fill="' + c + '" fill-opacity="' + r1(0.12 * op) + '"/>' : '') +
    '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + c + '" fill-opacity="' + r1(op) + '"/>';
}

// Polyline path data from points.
export function poly(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join(''); }

// Text uses a kit font by name (default Kolumbus). engine/render.sh exposes only kit/fonts to rsvg-convert, so a
// name that is not in the kit falls back to the generic family, never to a system font.
const FONT_FAMILIES = { Kolumbus: 'Kolumbus_variable' };   // name used in options -> family name in the font file; bold is mapped by render.sh
export function fontFamily(o) { const n = String((o && o.font) || 'Kolumbus').replace(/[^A-Za-z0-9 _-]/g, ''); return esc(FONT_FAMILIES[n] || n) + ', cursive'; }

// Title + subtitle, top-left; dropped when o.text is false (put words in LaTeX or OBS instead).
// Bench uses Kolumbus throughout. Other palettes retain the original Deco headings.
const TITLE_FONTS = { 'Openhand Deco': 'Openhand Deco Filled', 'Openhand Deco Normal': 'Openhand Deco Normal', 'Openhand Deco Thin': 'Openhand Deco Thin' };
export function titleFamily(o) { const n = (o && o.titleFont) || (o?.palette === 'bench' ? 'Kolumbus' : 'Openhand Deco'); return n === 'Kolumbus' ? fontFamily(o) : esc(TITLE_FONTS[n] || n) + ', ' + fontFamily(o); }
export function words(P, o, lines, op = 1) {
  if (!o.text || !lines) return '';
  const k = o.width / 1920, fam = fontFamily(o), [a, b] = lines;
  return '<g opacity="' + r1(op) + '" font-family="' + fam + '">' +
    (a ? '<text x="' + r1(120 * k) + '" y="' + r1(130 * k) + '" font-family="' + titleFamily(o) + '" font-size="' + r1(62 * k) + '" font-weight="700" fill="' + P.ink + '">' + esc(a) + '</text>' : '') +
    (b ? '<text x="' + r1(120 * k) + '" y="' + r1(190 * k) + '" font-size="' + r1(36 * k) + '" fill="' + P.ink + '" fill-opacity=".78">' + esc(b) + '</text>' : '') + '</g>';
}

// Small label anywhere (e.g. "2f", "gain"), also dropped when text is off.
export function label(P, o, x, y, s, size = 34, color) {
  if (!o.text) return '';
  return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-family="' + fontFamily(o) + '" font-size="' + r1(size * o.width / 1920) + '" font-weight="700" fill="' + (color || P.accent) + '">' + esc(s) + '</text>';
}

// Wrap the body into a complete SVG (ground unless transparent; ids scoped by o.uid).
export function svgDoc(P, o, body, title) {
  if (o.caption) {
    // Older plots can occupy the full canvas. Scale about the heading
    // anchor and reserve a separate baseline for the one-line caption.
    const k = o.width / 1920;
    body = '<g opacity="1"><g transform="translate(' + 12 * k + ' ' + 13 * k + ') scale(.9)">' +
      body + '</g>' + label(P, o, 120 * k, 1040 * k, o.caption, 34, P.ink) + '</g>';
  }
  const W = o.width, H = o.height;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img"' + (o.text ? ' lang="' + (o.lang === 'fi' ? 'fi' : 'en') + '"' : '') + '><title>' + esc(title || '') + '</title>' +
    (o.transparent ? '' : '<rect width="' + W + '" height="' + H + '" fill="' + P.ground + '"/>') + body + '</svg>';
}

// Loop helper: the shortest whole number of periods lasting at least minSeconds.
export function loopLength(period, minSeconds = 2, minCycles = 2) {
  return Math.max(minCycles, Math.ceil(minSeconds / period)) * period;
}

export const BASE = { t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'a' };

export function anchoredLabel(P, o, x, y, s, size, color, anchor = 'start', op = 1) {
  if (!o.text || !s) return '';
  return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + anchor + '" font-family="' + fontFamily(o) + '" font-size="' + r1(size * o.width / 1920) +
    '" font-weight="700" fill="' + (color || P.accent) + '"' + (op < 1 ? ' fill-opacity="' + r1(op) + '"' : '') + '>' + esc(s) + '</text>';
}

// Older scenes use one timeline per preset. Resolve aliases (e.g. HG order)
// from the preset options, without changing video calls or their defaults.
export function withSteps(draw, presets, keys, captions) {
  const names = Object.keys(presets);
  const keyCount = name => keys[name]?.length || 0;
  function frame(opts = {}) {
    if (!Number.isInteger(opts.key)) return draw(opts);
    // Prefer the most specific preset (half-length mode also matches n = 1).
    const matches = names.filter(name => presets[name].clip === opts.clip)
      .sort((a, b) => Object.keys(presets[b]).length - Object.keys(presets[a]).length);
    const name = matches.find(n => Object.entries(presets[n]).every(([k, v]) => opts[k] === v))
      || matches[0] || (names.includes(opts.clip) ? opts.clip : names[0]);
    const key = Math.max(0, Math.min(opts.key, keyCount(name) - 1));
    const caption = (captions[opts.lang] || captions.en).keys[name][key];
    return draw({ palette: 'bench', style: 'plain', ...opts, ...presets[name], t: keys[name][key], caption });
  }
  return { frame, keyCount };
}
