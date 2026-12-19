import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// grating: how the far-field pattern of N equal slits is built, bench look. Three graphs share the axis sin(theta):
//   row 1  envelope      sinc^2(beta)                        (one slit of width a)
//   row 2  interference  [sin(N delta) / (N sin(delta))]^2   (N point sources, spacing d)
//   row 3  observed      envelope x interference
// Clips: slits (N = 1..8 one after another, a = 1.2, d = 6 wavelengths; the pattern changes smoothly from N-1 to N), envelope (N = 4, d = 6, the slit
// width a holds at 1.2, 1.5, 2, 3, 4, 5 wavelengths and glides between them: the principal maxima stay put, the envelope decides their heights;
// when d / a is a whole number the orders at multiples of that go missing, drawn as hollow dots).
// Left: the slits to scale (16 px per wavelength). Dotted verticals mark the principal maxima sin(theta) = m lambda / d; a hollow dot is a missing order.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/diffraction.mjs (singleSlit, grating).
// Options: N, a, d (override the animated values), style, palette, text, lang, labels, transparent, font.

import { r1, seg, lerp, eio, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, poly } from '../../engine/plot.mjs';
import { singleSlit, grating } from '../../engine/physics/diffraction.mjs';

export const DEFAULTS = {
  clip: 'slits', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'gr', N: null, a: null, d: null,
};
const ASTOPS = [1.2, 1.5, 2, 3, 4, 5], ASEG = 2.5, AHOLD = 1.5;   // slit widths of the envelope clip, seconds per stop, hold time
const DURS = { slits: 16, envelope: 15 }, SEG = 2, BLEND = 0.7, SMAX = 0.7, PXL = 16;   // seconds per N, blend time, half range of sin(theta), px per wavelength
const TXT = {
  en: { slits: () => ['More slits, sharper peaks', 'The peaks stay where they are; N − 2 weak maxima appear between them'], envelope: () => ['The envelope sets the heights', 'A slit of width a decides how bright each order is, and which orders vanish'],
    r1: 'envelope: one slit', r2: 'interference: N sources', r3: 'observed: envelope × interference', ax: 'sin θ', N: 'N', a: 'slit width a', d: 'spacing d', weak: 'weak maxima between peaks', miss: 'missing orders' },
  fi: { slits: () => ['Lisää rakoja, terävämmät huiput', 'Huiput pysyvät paikallaan; niiden väliin tulee N − 2 heikkoa maksimia'], envelope: () => ['Verhokäyrä määrää kirkkaudet', 'Raon leveys a päättää kunkin kertaluvun kirkkauden ja mitkä kertaluvut katoavat'],
    r1: 'verhokäyrä: yksi rako', r2: 'interferenssi: N lähdettä', r3: 'havaittu: verhokäyrä × interferenssi', ax: 'sin θ', N: 'N', a: 'raon leveys a', d: 'rakojen väli d', weak: 'heikkoa maksimia huippujen välissä', miss: 'puuttuvia kertalukuja' },
};
export const CLIPS = { slits: { clip: 'slits' }, envelope: { clip: 'envelope' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'slits'];

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const dur = DURS[o.clip] || 16, t = ((o.t % dur) + dur) % dur;
  const slits = o.clip === 'slits';
  let Na, Nb = null, e = 1, a, d = o.d != null ? o.d : 6;
  if (slits) {
    const i = Math.floor(t / SEG), local = t - i * SEG; Na = i + 1; Nb = ((i + 7) % 8) + 1; e = eio(seg(local, 0, BLEND));
    a = o.a != null ? o.a : 1.2;
  } else {   // the slit width holds at a few values (d / a = 5, 4, 3, 2 give missing orders) and glides between them
    Na = 4; const i = Math.floor(t / ASEG), local = t - i * ASEG, a0 = ASTOPS[i % ASTOPS.length], a1 = ASTOPS[(i + 1) % ASTOPS.length];
    a = o.a != null ? o.a : lerp(a0, a1, eio(seg(local, AHOLD, ASEG)));
  }
  if (o.N != null) { Na = o.N; Nb = null; e = 1; }
  const lam = 1, N = Na;
  const env = (s) => singleSlit(s, { a, lambda: lam });
  const inter = (s, n) => grating(s, { a: 1e-9, d, lambda: lam, N: n });   // tiny a: envelope factor is 1
  const intr = (s) => (Nb == null ? inter(s, Na) : lerp(inter(s, Nb), inter(s, Na), e));
  const prod = (s) => env(s) * intr(s);
  // slits to scale on the left; slit positions follow the (blended) count, slits appear and close with the blend
  const sx = 200 * k, yc = 620 * k, pit = d * PXL * k, gw = a * PXL * k, nb = Nb == null ? Na : Nb, nc = lerp(nb, Na, e);
  body.push('<path d="M' + r1(sx) + ' ' + r1(250 * k) + ' V' + r1(990 * k) + '" stroke="' + P.ink + '" stroke-opacity=".85" stroke-width="' + r1(14 * k) + '"/>');
  for (let j = 0; j < Math.max(Na, nb); j++) {
    const open = j < Na && j < nb ? 1 : j < Na ? e : 1 - e, y0 = yc + (j - (nc - 1) / 2) * pit;
    if (open <= 0.01 || y0 - gw / 2 < 262 * k || y0 + gw / 2 > 978 * k) continue;
    body.push('<rect x="' + r1(sx - 9 * k) + '" y="' + r1(y0 - gw / 2) + '" width="' + r1(18 * k) + '" height="' + r1(gw) + '" fill="' + P.ground + '" fill-opacity="' + r1(open * 100) / 100 + '" stroke="' + P.accent + '" stroke-opacity="' + r1(open * 100) / 100 + '" stroke-width="' + r1(2.5 * k) + '"/>');
  }
  // three stacked graphs
  const gx = 520 * k, gw3 = 980 * k, gh = 150 * k, rows = [290, 510, 730].map((v) => v * k), xlim = [-SMAX, SMAX], ylim = [0, 1.08];
  const ticks = { x: [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((v) => [v, String(v).replace('-', '−').replace('.', o.lang === 'fi' ? ',' : '.')]) };
  const S = Array.from({ length: 561 }, (_, i) => -SMAX + (2 * SMAX * i) / 560);
  const pl = rows.map((y, i) => plot(P, o, { x: gx, y, w: gw3, h: gh, xlim, ylim, k, ylabel: [T.r1, T.r2, T.r3][i], xlabel: i === 2 ? T.ax : '', ticks: i === 2 ? ticks : null }));
  // principal maxima: dotted verticals through all rows
  const dm = lam / d, orders = []; for (let m = -Math.floor(SMAX / dm); m <= Math.floor(SMAX / dm); m++) orders.push(m);
  for (const m of orders) { const [px] = pl[0].tf([m * dm, 0]); body.push('<path d="M' + r1(px) + ' ' + r1(rows[0]) + ' V' + r1(rows[2] + gh) + '" stroke="' + P.ink + '" stroke-opacity=".16" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"/>'); }
  const pts = (f) => S.map((s) => [s, f(s)]);
  // row 1 envelope (blue), row 2 interference (orange), row 3 observed (red, with the envelope dashed)
  body.push(pl[0].axes, pl[1].axes, pl[2].axes);
  body.push('<path d="' + poly(pts(env).map(pl[0].tf)) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/>');
  body.push('<path d="' + poly(pts(intr).map(pl[1].tf)) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/>');
  const pr = pts(prod).map(pl[2].tf);
  body.push('<path d="M' + r1(pr[0][0]) + ' ' + r1(rows[2] + gh) + ' ' + pr.map((p) => 'L' + r1(p[0]) + ' ' + r1(p[1])).join('') + ' L' + r1(pr[pr.length - 1][0]) + ' ' + r1(rows[2] + gh) + ' Z" fill="' + P.main + '" fill-opacity=".12"/>');
  body.push('<path d="' + poly(pts(env).map(pl[2].tf)) + '" fill="none" stroke="' + P.accent + '" stroke-opacity=".6" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
  body.push('<path d="' + poly(pr.map((p) => p)) + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/>');
  // principal maxima: dots on the interference row, and on the observed row (hollow when the envelope has killed the order)
  let missing = 0;
  for (const m of orders) {
    const s = m * dm, [px, py2] = pl[1].tf([s, 1]), ev = env(s), [, py3] = pl[2].tf([s, ev]);
    body.push('<circle cx="' + r1(px) + '" cy="' + r1(py2) + '" r="' + r1(7 * k) + '" fill="' + P.extra + '"/>');
    if (ev < 1e-6) { missing++; body.push('<circle cx="' + r1(px) + '" cy="' + r1(rows[2] + gh - 1 * k) + '" r="' + r1(9 * k) + '" fill="' + P.ground + '" stroke="' + P.main + '" stroke-width="' + r1(3.5 * k) + '"/>'); }
    else body.push('<circle cx="' + r1(px) + '" cy="' + r1(py3) + '" r="' + r1(8 * k) + '" fill="' + P.main + '"/>');
  }
  if (o.text) {
    body.push(label(P, o, 1560 * k, 330 * k, T.N + ' = ' + Na, 52, P.ink));
    body.push(label(P, o, 1560 * k, 395 * k, T.a + ' = ' + (o.lang === 'fi' ? a.toFixed(1).replace('.', ',') : a.toFixed(1)) + ' λ', 34, P.accent));
    body.push(label(P, o, 1560 * k, 445 * k, T.d + ' = ' + String(d).replace('.', o.lang === 'fi' ? ',' : '.') + ' λ', 34, P.extra));
    if (slits && Nb == null) body.push(label(P, o, 1560 * k, 505 * k, Math.max(0, Na - 2) + ' ' + T.weak, 28, P.ink));
    if (!slits) body.push(label(P, o, 1560 * k, 505 * k, missing + ' ' + T.miss, 30, P.main));
    if (!slits) body.push(label(P, o, 1560 * k, 555 * k, 'd / a = ' + (d / a).toFixed(1).replace('.', o.lang === 'fi' ? ',' : '.'), 30, P.ink));
  }
  counts.N = Na; counts.a = a; counts.d = d; counts.missing = missing; counts.weak = Math.max(0, Na - 2);
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'slits': [1.0, 3.0, 7.0, 15.0],
  'envelope': [1.0, 6.0, 8.5, 13.5],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
