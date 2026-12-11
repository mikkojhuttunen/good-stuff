// string-modes: vibrating-string animations as pure SVG frames.
//
// frame(opts) -> { svg, counts, box, dur }   (deterministic: same opts => same string)
//
// One frame of one clip at time opts.t (seconds). Every clip is independent, so a talk can
// use them one by one; text, colours and drawing style are options, never baked in.
// Dependency-free ES module: works in Node 22+ and in a browser (no DOM in the drawing path).
//
// Physics (simplified, say so on slides): ideal string fixed at both ends; harmonic n has
// y(x,t) = A sin(n pi x / L) cos(2 pi f_n t), f_n = n f1, and f1 ~ 1/L at fixed tension.
// The amplitude is exaggerated (default 20 % of L) and the motion slowed (default 1000x).

import { drawLine } from '../../../engine/line-styles.mjs';
import { standingShape } from '../../../engine/physics/waves.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const eio = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, x) => a + (b - a) * x;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Palettes name roles, not objects: ground, string, ink (text), accent (nodes, stop), chalk (ghost lines).
export const PALETTES = {
  nightlab:   { ground: '#0F1420', string: '#F2B84B', ink: '#E8ECF2', accent: '#5CC8D7' },
  chalkboard: { ground: '#1F3B33', string: '#F4F1E6', ink: '#CFE3D6', accent: '#F2C14E' },
  paper:      { ground: '#F6F2E8', string: '#1E4E8C', ink: '#1B1B1F', accent: '#D9573B' },
  slide:      { ground: '#FFFFFF', string: '#12355B', ink: '#333333', accent: '#C0392B' },   // for white beamer slides
};

// Drawing styles: which layers a string gets. Any flag can be overridden in opts.
export const STYLES = {
  glow:   { glow: true,  trails: 3, envelope: false, nodes: true,  strobe: 0, chalk: false },
  chalk:  { glow: false, trails: 0, envelope: true,  nodes: true,  strobe: 0, chalk: true },
  strobe: { glow: false, trails: 0, envelope: false, nodes: true,  strobe: 7, chalk: false },
  plain:  { glow: false, trails: 0, envelope: false, nodes: false, strobe: 0, chalk: false },
  // Line styles from animations/engine/line-styles.mjs (the main line drawn by drawLine; options in opts.lineOpts):
  pencil: { glow: false, trails: 0, envelope: true,  nodes: true,  strobe: 0, chalk: false, line: 'pencil' },
  nib:    { glow: false, trails: 0, envelope: false, nodes: true,  strobe: 0, chalk: false, line: 'nib' },
  beads:  { glow: false, trails: 0, envelope: false, nodes: true,  strobe: 0, chalk: false, line: 'beads' },
  grain:  { glow: false, trails: 0, envelope: true,  nodes: true,  strobe: 0, chalk: false, line: 'grain' },
};

const ORD = { en: ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'], fi: ['1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.'] };
const TXT = {
  en: {
    mode: (o) => [o.n === 1 ? 'One string, ' + o.hz + ' vibrations a second' : ORD.en[o.n - 1] + ' harmonic: ' + o.n + ' × ' + o.f1 + ' = ' + o.hz + ' Hz',
                  'Shown ' + o.slow + ' times slower'],
    shorten: (o) => ['Half the length, twice the frequency', o.hz + ' Hz: one octave higher'],
    sequence: (o) => ['Touch a node lightly: the string rings a harmonic', ORD.en[o.n - 1] + ' harmonic: ' + o.hz + ' Hz'],
    summary: () => ['Frequency sets the pitch', 'f = n × f1, and f1 grows as 1 / length'],
  },
  fi: {
    mode: (o) => [o.n === 1 ? 'Yksi kieli, ' + o.hz + ' värähdystä sekunnissa' : o.n + '. harmoninen: ' + o.n + ' × ' + o.f1 + ' = ' + o.hz + ' Hz',
                  o.slow + ' kertaa hidastettuna'],
    shorten: (o) => ['Puolet pituudesta, kaksinkertainen taajuus', o.hz + ' Hz: oktaavia korkeampi'],
    sequence: (o) => ['Kosketa solmukohtaa kevyesti: kieli soi huiluna', o.n + '. harmoninen: ' + o.hz + ' Hz'],
    summary: () => ['Taajuus määrää sävelkorkeuden', 'f = n × f1, ja f1 kasvaa kuin 1 / pituus'],
  },
};

export const DEFAULTS = {
  font: 'Kolumbus',   // font from kit/fonts: Kolumbus, Openhand, Doodle Hand R, Doodle Hand O, ...
  clip: 'mode',          // mode | shorten | sequence | summary
  n: 1,                  // harmonic (mode), or highest harmonic (sequence, summary)
  len: 1,                // vibrating fraction of the string (mode); shorten goes from lenFrom to lenTo
  lenFrom: 1, lenTo: 0.5,
  t: 0,                  // seconds into the clip
  style: 'glow', palette: 'nightlab',
  text: true, lang: 'en', labels: null,       // labels: [title, sub] to replace the built-in words
  transparent: false,    // no ground: for OBS overlays and video with alpha
  width: 1920, height: 1080,
  amp: 0.2,              // amplitude as a fraction of the vibrating length
  slow: 1000, f1: 330,   // real fundamental (Hz) and slow-down factor
  hold: 3,               // seconds per harmonic in a sequence
  pins: true, stopMark: true,
  uid: 'sm',
};

// Default clip lengths (s). A mode clip is a whole number of slowed cycles, so it loops seamlessly.
export function duration(o) {
  o = { ...DEFAULTS, ...o };
  const f = o.f1 / o.slow;
  if (o.clip === 'mode') {               // whole cycles, at least 2 and at least 2 s, so a loop closes exactly
    const period = o.len / (f * o.n);
    return Math.max(2, Math.ceil(2 / period)) * period;
  }
  if (o.clip === 'shorten') return 7;
  if (o.clip === 'sequence') return o.hold * o.n;
  return 5;
}

function wavePts(x0, len, a, n, y, k = 160) {
  const pts = [];
  for (let i = 0; i <= k; i++) { const u = i / k; pts.push([x0 + len * u, y - a * standingShape(n, u)]); }
  return pts;
}
function wavePath(x0, len, a, n, y, k = 160) {
  return wavePts(x0, len, a, n, y, k).map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');
}

// Chalk-style ghost: the two extreme shapes, dashed.
function envelopeSvg(P, x0, len, n, y, A, w) {
  return [1, -1].map((s) => '<path d="' + wavePath(x0, len, s * A, n, y) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".45" stroke-width="' + r1(3 * w) + '" stroke-dasharray="' + r1(12 * w) + ' ' + r1(10 * w) + '" stroke-linecap="round"/>').join('');
}

// One string with its style layers. disp(tt) gives the signed amplitude at time tt.
function stringLayers(st, P, g, x0, len, n, y, A, disp, t, w) {
  const out = [], sw = (v) => r1(v * w);
  if (st.envelope) out.push(envelopeSvg(P, x0, len, n, y, A, w));
  if (st.strobe) {
    for (let k = 0; k < st.strobe; k++) {
      const p = Math.cos(Math.PI * k / (st.strobe - 1));
      out.push('<path d="' + wavePath(x0, len, A * p, n, y) + '" fill="none" stroke="' + P.string + '" stroke-opacity="' + r1(0.12 + 0.1 * Math.abs(p)) + '" stroke-width="' + sw(2.2) + '"/>');
    }
  }
  for (let k = st.trails; k >= 1; k--) {
    out.push('<path d="' + wavePath(x0, len, disp(t - 0.07 * k), n, y) + '" fill="none" stroke="' + P.string + '" stroke-opacity="' + r1(0.26 / k) + '" stroke-width="' + sw(3) + '" stroke-linecap="round"/>');
  }
  const d = wavePath(x0, len, disp(t), n, y);
  if (st.glow) {
    out.push('<path d="' + d + '" fill="none" stroke="' + P.string + '" stroke-opacity=".09" stroke-width="' + sw(30) + '" stroke-linecap="round"/>');
    out.push('<path d="' + d + '" fill="none" stroke="' + P.string + '" stroke-opacity=".26" stroke-width="' + sw(12) + '" stroke-linecap="round"/>');
  }
  if (st.chalk) {   // chalk: a slightly rough line, boiling at 12 fps (deterministic)
    const b = Math.floor(t * 12) % 3;
    out.push('<path d="' + d + '" fill="none" stroke="' + P.string + '" stroke-opacity=".35" stroke-width="' + sw(7) + '" stroke-linecap="round" transform="translate(0 ' + [0.8, -0.6, 0.2][b] + ')"/>');
  }
  if (st.line) {   // a line style from line-styles.mjs draws the main line
    out.push(drawLine(st.line, { pts: wavePts(x0, len, disp(t), n, y), color: P.string, ink: P.ink, width: 4 * w, t,
      seed: g + '-' + n + '-' + Math.round(y), uid: g + '-' + n + '-' + Math.round(y), opts: st.lineOpts || {} }));
  } else {
    out.push('<path d="' + d + '" fill="none" stroke="' + (st.glow ? 'url(#' + g + '-core)' : P.string) + '" stroke-width="' + sw(st.glow ? 4.5 : 4) + '" stroke-linecap="round"/>');
  }
  return out.join('');
}

function nodesSvg(P, x0, len, n, y, w) {
  let s = '';
  for (let k = 1; k < n; k++) {
    const x = r1(x0 + len * k / n);
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + r1(22 * w) + '" fill="' + P.accent + '" fill-opacity=".14"/><circle cx="' + x + '" cy="' + y + '" r="' + r1(9 * w) + '" fill="' + P.accent + '"/>';
  }
  return s;
}

function pinsSvg(P, xs, y, w) {
  return xs.map((x) => '<circle cx="' + r1(x) + '" cy="' + y + '" r="' + r1(10 * w) + '" fill="' + P.ink + '" fill-opacity=".85"/>').join('');
}

function stopSvg(P, x, y, w) {
  return '<g><circle cx="' + r1(x) + '" cy="' + y + '" r="' + r1(30 * w) + '" fill="' + P.accent + '" fill-opacity=".12"/><circle cx="' + r1(x) + '" cy="' + y + '" r="' + r1(15 * w) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(5 * w) + '"/><circle cx="' + r1(x) + '" cy="' + y + '" r="' + r1(5 * w) + '" fill="' + P.accent + '"/></g>';
}

// Text uses a kit font by name (default Kolumbus). The renderer (engine/render.sh) exposes only kit/fonts to
// rsvg-convert, so a name that is not in the kit falls back to the generic family, never to a system font.
const FONT_FAMILIES = { Kolumbus: 'Kolumbus_variable' };   // name used in options -> family name in the font file; bold is mapped by render.sh
function fontFamily(o) { const n = String(o.font || 'Kolumbus').replace(/[^A-Za-z0-9 _-]/g, ''); return esc(FONT_FAMILIES[n] || n) + ', cursive'; }

function textSvg(P, o, lines, op = 1) {
  if (!o.text || !lines) return '';
  const k = o.width / 1920, fam = fontFamily(o);
  const [a, b] = lines;
  return '<g opacity="' + r1(op) + '" font-family="' + fam + '">' +
    (a ? '<text x="' + r1(120 * k) + '" y="' + r1(130 * k) + '" font-size="' + r1(62 * k) + '" font-weight="700" fill="' + P.ink + '">' + esc(a) + '</text>' : '') +
    (b ? '<text x="' + r1(120 * k) + '" y="' + r1(190 * k) + '" font-size="' + r1(36 * k) + '" fill="' + P.ink + '" fill-opacity=".78">' + esc(b) + '</text>' : '') + '</g>';
}

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const P = typeof o.palette === 'string' ? (PALETTES[o.palette] || PALETTES.nightlab) : { ...PALETTES.nightlab, ...o.palette };
  const st = { ...(STYLES[o.style] || STYLES.glow), ...(o.layers || {}) };
  if (o.line) st.line = o.line;                     // e.g. style=chalk&line=nib: any style, another main line
  if (o.lineOpts) st.lineOpts = o.lineOpts;          // e.g. {angle: 45, wobble: 1}
  for (const key of Object.keys(o)) if (key.startsWith('line.')) st.lineOpts = { ...st.lineOpts, [key.slice(5)]: o[key] };   // URL: line.angle=45
  const W = o.width, H = o.height, k = W / 1920, g = o.uid;
  const x0 = 260 * k, L = 1400 * k, y = Math.round(H / 2) + (o.text ? 20 * k : 0);
  const f = o.f1 / o.slow, t = o.t, T = TXT[o.lang] || TXT.en;
  const counts = { strings: 0, nodes: 0, harmonic: 0, hz: 0 };
  const body = [];
  let words = null, wordsOp = 1;

  if (o.clip === 'mode') {
    const len = L * o.len, A = o.amp * len, n = o.n, fn = f * n / o.len;
    body.push(stringLayers(st, P, g, x0, len, n, y, A, (tt) => A * Math.cos(2 * Math.PI * fn * tt), t, k));
    if (o.len < 1) body.push('<path d="M' + r1(x0 + len) + ' ' + y + ' H' + r1(x0 + L) + '" stroke="' + P.string + '" stroke-opacity=".25" stroke-width="' + r1(4 * k) + '"/>');
    if (st.nodes) body.push(nodesSvg(P, x0, len, n, y, k));
    if (o.pins) body.push(pinsSvg(P, [x0, x0 + L], y, k));
    if (o.len < 1 && o.stopMark) body.push(stopSvg(P, x0 + len, y, k));
    const hz = Math.round(o.f1 * n / o.len);
    Object.assign(counts, { strings: 1, nodes: n - 1, harmonic: n, hz });
    words = o.labels || T.mode({ n, hz, f1: o.f1, slow: o.slow });
  } else if (o.clip === 'shorten') {
    // old length rings and dies away, a stop slides, the shorter string rings at the new frequency
    const t1 = 0.6, t2 = 1.7, t3 = 3.0;
    const lf = o.lenFrom, lt = o.lenTo, xp = x0 + L * lerp(lf, lt, eio(seg(t, t2, t3)));
    const on = t >= t3, len = L * (on ? lt : lf), A = o.amp * len;
    const f0 = f / lf, fN = f / lt;
    const disp = (tt) => (tt < t3 || !on) ? o.amp * L * lf * Math.cos(2 * Math.PI * f0 * tt) * (1 - eio(seg(tt, t1, t2)))
                                          : A * eo(seg(tt, t3, t3 + 0.25)) * Math.cos(2 * Math.PI * fN * (tt - t3));
    body.push('<path d="M' + r1(xp) + ' ' + y + ' H' + r1(x0 + L) + '" stroke="' + P.string + '" stroke-opacity="' + r1(0.25 * eo(seg(t, t2, t2 + 0.5))) + '" stroke-width="' + r1(4 * k) + '"/>');
    body.push(stringLayers({ ...st, envelope: st.envelope && on, nodes: false }, P, g, x0, len, 1, y, A, disp, t, k));
    if (o.pins) body.push(pinsSvg(P, [x0, x0 + L], y, k));
    if (o.stopMark && t > 1.3) body.push('<g opacity="' + r1(seg(t, 1.3, 1.5)) + '">' + stopSvg(P, xp, y, k) + '</g>');
    const hz = Math.round(o.f1 / (on ? lt : lf));
    Object.assign(counts, { strings: 1, harmonic: 1, hz });
    words = on ? (o.labels || T.shorten({ hz })) : null;
    wordsOp = seg(t, t3, t3 + 0.3);
  } else if (o.clip === 'sequence') {
    const n = Math.min(o.n, 1 + Math.floor(Math.max(0, t) / o.hold)), tl = t - o.hold * (n - 1);
    const env = eo(seg(tl, 0, 0.35)) * (n < o.n ? 1 - eio(seg(tl, o.hold - 0.35, o.hold)) : 1);
    const A = o.amp * L / Math.sqrt(n), fn = f * n;
    if (st.envelope) body.push('<g opacity="' + r1(env) + '">' + envelopeSvg(P, x0, L, n, y, A, k) + '</g>');
    body.push(stringLayers({ ...st, envelope: false }, P, g, x0, L, n, y, A, (tt) => A * env * Math.cos(2 * Math.PI * fn * (tt - o.hold * (n - 1))), t, k));
    if (st.nodes) body.push('<g opacity="' + r1(env) + '">' + nodesSvg(P, x0, L, n, y, k) + '</g>');
    if (o.pins) body.push(pinsSvg(P, [x0, x0 + L], y, k));
    const hz = o.f1 * n;
    Object.assign(counts, { strings: 1, nodes: n - 1, harmonic: n, hz });
    words = o.labels || T.sequence({ n, hz });
  } else {   // summary: harmonics 1..n stacked
    const N = Math.max(1, o.n), top = (o.text ? 330 : 200) * k, gap = (H - top - 120 * k) / Math.max(1, N - 1);
    const xs = x0 + 70 * k, Ls = L - 70 * k;
    for (let i = 0; i < N; i++) {
      const n = i + 1, yi = r1(N === 1 ? H / 2 : top + gap * i), A = 72 * k / Math.sqrt(n), fn = f * n;
      const inn = eo(seg(t, 0.1 + i * 0.25, 0.6 + i * 0.25));
      body.push('<g opacity="' + r1(inn) + '">' + stringLayers({ ...st, strobe: st.strobe || 5 }, P, g, xs, Ls, n, yi, A, (tt) => A * Math.cos(2 * Math.PI * fn * tt), t, k * 0.7) +
        (o.pins ? pinsSvg(P, [xs, xs + Ls], yi, k * 0.7) : '') +
        (o.text ? '<text x="' + r1(140 * k) + '" y="' + r1(yi + 12 * k) + '" font-family="' + fontFamily(o) + '" font-size="' + r1(34 * k) + '" font-weight="700" fill="' + P.accent + '">' + (n === 1 ? 'f' : n + 'f') + '</text>' : '') + '</g>');
      counts.strings += 1;
    }
    counts.harmonic = N;
    words = o.labels || T.summary();
  }

  const defs = '<defs><linearGradient id="' + g + '-core" x1="0" x2="1"><stop offset="0" stop-color="' + P.string + '"/><stop offset=".5" stop-color="' + P.ink + '" stop-opacity=".9"/><stop offset="1" stop-color="' + P.string + '"/></linearGradient></defs>';
  const ground = o.transparent ? '' : '<rect width="' + W + '" height="' + H + '" fill="' + P.ground + '"/>';
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img"' +
    (o.text ? ' lang="' + (o.lang === 'fi' ? 'fi' : 'en') + '"' : '') + '><title>' + esc(o.clip + ' n=' + o.n) + '</title>' + defs + ground + body.join('') + textSvg(P, o, words, wordsOp) + '</svg>';
  return { svg, counts, box: [0, 0, W, H], dur: duration(o) };
}

// Ready-made clip list for a talk: name -> options. Change or extend freely.
export const CLIPS = {
  fundamental: { clip: 'mode', n: 1 },
  'half-length': { clip: 'shorten', lenFrom: 1, lenTo: 0.5 },
  'half-mode': { clip: 'mode', n: 1, len: 0.5 },
  harmonic2: { clip: 'mode', n: 2 },
  harmonic3: { clip: 'mode', n: 3 },
  harmonic4: { clip: 'mode', n: 4 },
  harmonics: { clip: 'sequence', n: 4 },
  summary: { clip: 'summary', n: 4 },
};
