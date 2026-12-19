import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// sparkle: why a powder (or a snow field) glitters, bench look. Two clips.
//   powder  A powder of tiny crystals, a single beam direction, one wavelength. Each grain tumbles; it reflects only when its lattice planes make exactly the Bragg angle with the beam,
//           and only then does the reflected beam go somewhere. A detector (the eye) at a fixed scattering angle 2 theta sees a few sparkling grains. Move it (the sweep) and the sparkle stops
//           between two special angles: the powder lines. Right: the average number of sparkling grains against 2 theta (a powder pattern from the simulation).
//   snow    Snow crystals are flat mirrors: no wavelength condition, every glancing angle reflects. The sun is fixed, the eye moves: a few flakes sparkle at every eye angle, most near the
//           mirror direction (the glare). Right: sparkling flakes against the eye elevation; no sharp lines, one broad hump.
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded); loops. Physics: engine/physics/xray.mjs (specular, glancing, braggWeight, angleBetween).
// Options: det (degrees, detector angle: 2 theta for powder, eye elevation for snow), style, palette, text, lang, labels, transparent, font, seed.

import { r1, seg, lerp, eio, rng, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { specular, glancing, braggWeight, angleBetween } from '../../engine/physics/xray.mjs';

export const DEFAULTS = {
  clip: 'powder', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'sp', det: null, seed: 7,
};
const DURS = { powder: 18, snow: 16 }, NX = 40, NY = 24, SP = 11, CEN = [560, 612], RD = 330, TOLD = 0.13, TOLS = 0.09, SIG = 0.04, TB = [20, 34], SUN = 45, LIT = 0.3;
const TXT = {
  en: {
    powder: () => ['Powder diffraction: only some grains reflect', 'One beam, one wavelength: a grain sparkles only at the Bragg angle'],
    snow: () => ['A sparkling snow field: flat crystals as mirrors', 'The sun is fixed, the eye moves: no wavelength condition, a broad glare'],
    beam: 'X-ray beam →', sun: 'sun', grains: 'powder grains, tumbling', flakes: 'snow crystals', det: 'detector', eye: 'eye', two: '2θ', lit: 'grains sparkling now', litF: 'flakes sparkling now',
    avg: 'average sparkling grains', avgF: 'average sparkling flakes', ang2: '2θ of the detector (degrees)', angE: 'elevation of the eye (degrees)', lines: 'powder lines: 2 d sin θ = λ', glare: 'mirror glare', elev: 'eye elevation',
  },
  fi: {
    powder: () => ['Jauhediffraktio: vain osa rakeista heijastaa', 'Yksi säde, yksi aallonpituus: rae välähtää vain Braggin kulmassa'],
    snow: () => ['Kimaltava hanki: tasaiset kiteet peileinä', 'Aurinko pysyy, silmä liikkuu: ei aallonpituusehtoa, leveä kiilto'],
    beam: 'röntgensäde →', sun: 'aurinko', grains: 'jauherakeet, pyörivät', flakes: 'lumikiteet', det: 'ilmaisin', eye: 'silmä', two: '2θ', lit: 'rakeita välähtää nyt', litF: 'hiutaleita välähtää nyt',
    avg: 'välähtäviä rakeita keskimäärin', avgF: 'välähtäviä hiutaleita keskimäärin', ang2: 'ilmaisimen 2θ (astetta)', angE: 'silmän korkeuskulma (astetta)', lines: 'jauheviivat: 2 d sin θ = λ', glare: 'peilikiilto', elev: 'silmän korkeus',
  },
};
export const CLIPS = { powder: { clip: 'powder' }, snow: { clip: 'snow' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'powder'];

const rad = (d) => (d * Math.PI) / 180;
const gauss = (r) => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
const grains = (clip, seed) => {
  const r = rng(seed * 1000 + (clip === 'snow' ? 1 : 0)), out = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const g = { x: (i - (NX - 1) / 2) * SP + (r() - 0.5) * 4, y: (j - (NY - 1) / 2) * SP + (r() - 0.5) * 4, m: [1, -1, 2, -2][Math.floor(r() * 4)], ph: r() * 2 * Math.PI };
    if (clip === 'snow') { g.a0 = rad(18) * gauss(r); g.b = rad(8) * gauss(r); g.jit = rad(7) * (0.4 + r()); }
    else { g.z = 2 * r() - 1; g.f0 = r() * 2 * Math.PI; }
    out.push(g);
  }
  return out;
};
const CACHE = {};
const getGrains = (clip, seed) => CACHE[clip + seed] || (CACHE[clip + seed] = grains(clip, seed));
// normal of grain g at phase s in 0..1 of the loop; the picture plane is x (to the right), y (up), z towards the viewer
const normal = (clip, g, s) => {
  if (clip === 'snow') { const a = g.a0 + g.jit * Math.sin(2 * Math.PI * g.m * s + g.ph), c = Math.cos(g.b); return [Math.sin(a) * c, Math.cos(a) * c, Math.sin(g.b)]; }
  const f = g.f0 + 2 * Math.PI * g.m * s, c = Math.sqrt(1 - g.z * g.z); return [c * Math.cos(f), c * Math.sin(f), g.z];
};
const beamDir = (clip) => (clip === 'snow' ? [Math.cos(rad(SUN)), -Math.sin(rad(SUN)), 0] : [1, 0, 0]);
const detDir = (clip, deg) => [Math.cos(rad(deg)), Math.sin(rad(deg)), 0];
// strength with which grain g, in phase s, sends light to a detector at angle deg
export function glint(clip, g, s, deg) {
  const b = beamDir(clip), n = normal(clip, g, s), o = specular(b, n), eD = Math.exp(-((angleBetween(o, detDir(clip, deg)) / (clip === 'snow' ? TOLS : TOLD)) ** 2));
  // a flake reflects only if the sun lights its upper face at a real glancing angle (not edge-on: that is just the beam going on)
  if (clip === 'snow') return { e: dotb(b, n) < -Math.sin(rad(10)) ? eD : 0, o };
  const th = glancing(b, n); return { e: eD * Math.max(...TB.map((q) => braggWeight(th, rad(q), SIG))), o };
}
const dotb = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const PATTERN = {};
function pattern(clip, seed) {   // average number of sparkling grains against the detector angle
  const key = clip + seed; if (PATTERN[key]) return PATTERN[key];
  const G = getGrains(clip, seed), xs = [], ST = 24, hi = clip === 'snow' ? 85 : 105;
  for (let d = 0; d <= hi; d += 1) { let n = 0; for (let q = 0; q < ST; q++) for (const g of G) if (glint(clip, g, q / ST, d).e > LIT) n++; xs.push([d, n / ST]); }
  return (PATTERN[key] = xs);
}
export const sparklePattern = pattern;

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = o.clip === 'snow' ? 'snow' : 'powder', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  // detector angle in time (a loop)
  let ang = o.det;
  if (ang == null) ang = clip === 'powder'
    ? (t < 3 ? 40 : t < 5 ? lerp(40, 15, eio(seg(t, 3, 5))) : t < 13 ? lerp(15, 105, eio(seg(t, 5, 13))) : lerp(105, 40, eio(seg(t, 13, 16))))
    : 45 + 32 * Math.sin(2 * Math.PI * s);
  const G = getGrains(clip, o.seed), C = [CEN[0] * k, CEN[1] * k], D = [C[0] + RD * k * Math.cos(rad(ang)), C[1] - RD * k * Math.sin(rad(ang))];
  const lit = [];
  const bars = G.map((g) => { const n = normal(clip, g, s), r = glint(clip, g, s, ang); if (r.e > LIT) lit.push({ g, e: r.e, n }); return { g, n, e: r.e }; });
  // beam
  const b = beamDir(clip);
  if (clip === 'powder') for (let j = -3; j <= 3; j++) body.push('<path d="M' + r1(110 * k) + ' ' + r1(C[1] + j * 40 * k) + ' H' + r1(C[0] - 240 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round" stroke-opacity=".8"/>');
  else for (let j = -3; j <= 3; j++) { const ex = C[0] - 240 * k, ey = C[1] + j * 40 * k; body.push('<path d="M' + r1(ex - 230 * k * b[0]) + ' ' + r1(ey + 230 * k * b[1]) + ' L' + r1(ex) + ' ' + r1(ey) + '" stroke="' + P.extra + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round" stroke-opacity=".8"/>'); }
  if (clip === 'snow') body.push('<circle cx="' + r1(C[0] - 240 * k - 270 * k * b[0]) + '" cy="' + r1(C[1] + 270 * k * b[1] - 130 * k) + '" r="' + r1(26 * k) + '" fill="' + P.extra + '" fill-opacity=".85"/>');
  // grains: short bars perpendicular to the projected normal
  for (const { g, n, e } of bars) {
    const px = C[0] + g.x * k * 1.0, py = C[1] + g.y * k, len = 5.5 * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - n[2] * n[2]))) * k, L = Math.hypot(n[0], n[1]) || 1, dx = -n[1] / L, dy = -n[0] / L;
    const on = e > LIT;
    body.push('<path d="M' + r1(px - dx * len) + ' ' + r1(py - dy * len) + ' L' + r1(px + dx * len) + ' ' + r1(py + dy * len) + '" stroke="' + (on ? P.main : P.ink) + '" stroke-opacity="' + (on ? 1 : 0.38) + '" stroke-width="' + r1((on ? 4.5 : 3) * k) + '" stroke-linecap="round"/>');
  }
  for (const { g, e } of lit) {   // glow and a ray to the detector
    const px = C[0] + g.x * k, py = C[1] + g.y * k;
    body.push('<circle cx="' + r1(px) + '" cy="' + r1(py) + '" r="' + r1(13 * k) + '" fill="' + P.main + '" fill-opacity="' + r1(0.45 * e * 100) / 100 + '"/>');
    body.push('<path d="M' + r1(px) + ' ' + r1(py) + ' L' + r1(D[0]) + ' ' + r1(D[1]) + '" stroke="' + P.main + '" stroke-opacity="' + r1((0.25 + 0.4 * e) * 100) / 100 + '" stroke-width="' + r1(2.2 * k) + '"/>');
  }
  // detector (eye) and the angle
  body.push('<circle cx="' + r1(D[0]) + '" cy="' + r1(D[1]) + '" r="' + r1(17 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/><circle cx="' + r1(D[0]) + '" cy="' + r1(D[1]) + '" r="' + r1(7 * k) + '" fill="' + P.ink + '"/>');
  if (clip === 'powder') {
    const R = 150 * k, a = rad(ang); body.push('<path d="M' + r1(C[0] + R) + ' ' + r1(C[1]) + ' A' + r1(R) + ' ' + r1(R) + ' 0 0 0 ' + r1(C[0] + R * Math.cos(a)) + ' ' + r1(C[1] - R * Math.sin(a)) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '"/>');
    body.push(txt(420, 950, T.two + ' = ' + Math.round(ang) + '°', 34, P.extra));
  }
  // right panel: simulated average
  const pat = pattern(clip, o.seed), xl = clip === 'snow' ? 85 : 105, ymax = Math.max(...pat.map((p) => p[1]), 1) * 1.2;
  const pl = plot(P, o, { x: 1170 * k, y: 400 * k, w: 560 * k, h: 360 * k, xlim: [0, xl], ylim: [0, ymax], k, xlabel: clip === 'snow' ? T.angE : T.ang2, ylabel: clip === 'snow' ? T.avgF : T.avg, ticks: { x: (clip === 'snow' ? [20, 40, 60, 80] : [30, 60, 90]).map((v) => [v, String(v)]) } });
  body.push(pl.axes, curve(pat, pl.tf, P.main, 5, k));
  const cur = pat[Math.max(0, Math.min(pat.length - 1, Math.round(ang)))], [mx, my] = pl.tf([ang, cur[1]]);
  body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(9 * k) + '" fill="' + P.extra + '"/>');
  if (clip === 'powder') body.push(txt(1170, 330, T.lines, 30, P.main)); else body.push(txt(1170, 330, T.glare, 30, P.main));
  // texts
  body.push(txt(110, 900, clip === 'powder' ? T.grains : T.flakes, 34, P.ink), txt(110, 950, clip === 'powder' ? T.beam : T.sun, 32, clip === 'powder' ? P.accent : P.extra), txt(110, 1010, lit.length + ' ' + (clip === 'powder' ? T.lit : T.litF), 36, P.main));
  body.push(txt(Math.round(D[0] / k) + 28, Math.round(D[1] / k) + 8, clip === 'powder' ? T.det : T.eye, 30, P.ink));
  counts.det = ang; counts.lit = lit.length; counts.litList = lit.map(({ g, e, n }) => ({ e, n, o: glint(clip, g, s, ang).o }));
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'powder': [0.0, 2.0, 4.0, 8.0],
  'snow': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
