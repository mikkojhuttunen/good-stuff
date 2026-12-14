// scene-kit: build a scene from clip modules. A scene file lists its clips and its words; each clip is a small module
//   { spec: { dur, t0, slow }, params?: {...}, draw(e) -> counts }
// and draw(e) only draws one moment, using the shared drawing modules (atoms, vectors, surfaces, bodies, bars, plot, trace).
// makeScene adds what every scene needs: options and defaults, the clip table, the duration, the fade at the loop point,
// the title and the slow-motion note, and deterministic output (a clip is a pure function of its options).
//   spec.dur   clip length in s (the picture fades out and in at the loop point, so frame(dur) equals frame(0))
//   spec.t0    video time of the release; spec.slow: simulated seconds per video second (shown on the picture)
//   e = { o, P, st, k, T, t, s, add(...svg), W(x, y, text, size, colour), fmt(x, digits), clamp(x, a, b), dark(colour) }
//   s is the simulated time since release (negative before it); coordinates are 1920 x 1080, W multiplies by k itself.
// txt[lang] = { titles: { clip: [title, subtitle] }, slow: factor => note, ...strings the clips use }.
import { r1, clamp01, palette, style, svgDoc, words, label } from './core.mjs';
import { mix } from './atoms.mjs';

export const fmtNum = (o, x, n = 1) => { const s = (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n); return o.lang === 'fi' ? s.replace('.', ',') : s; };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const dark = c => mix(c, '#000000', 0.75);   // label colour for a species or palette colour: darkened to 25 % black (STYLE-GUIDE section 2)

export function makeScene({ uid, clips, txt, defaults = {} }) {
  const first = Object.keys(clips)[0];
  const DEFAULTS = { clip: first, t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus', text: true, lang: 'en', labels: null, line: 'plain', transparent: false, width: 1920, height: 1080, uid, ...defaults };
  const CLIPS = Object.fromEntries(Object.entries(clips).map(([n, c]) => [n, { clip: n, ...(c.params || {}) }]));
  const spec = o => clips[o.clip || first].spec;
  const duration = (o = {}) => spec({ clip: o.clip }).dur;
  function frame(opts = {}) {
    const o = { ...DEFAULTS, ...opts }, c = clips[o.clip] || clips[first], S = c.spec, P = palette(o.palette), st = style(o), k = o.width / 1920, T = txt[o.lang] || txt.en;
    const t = ((o.t % S.dur) + S.dur) % S.dur, s = (t - S.t0) * S.slow, inner = [];
    const e = { o: { ...o, clip: o.clip in clips ? o.clip : first }, P, st, k, T, t, s, fmt: (x, n) => fmtNum(o, x, n), clamp, dark, add: (...a) => inner.push(...a), W: (x, y, str, size, color) => inner.push(label(P, o, x * k, y * k, str, size, color)) };
    const counts = c.draw({ ...e, params: c.params || {} });
    e.W(120, 1040, T.slow(e.fmt(S.slow, Math.abs(S.slow * 10 - Math.round(S.slow * 10)) < 1e-9 ? 1 : 2)), 28, P.ink);
    // Hide only the reset: the picture fades out and in at the loop point, the title stays.
    const body = ['<g opacity="' + r1(clamp01(Math.min((t - 0.1) * 2, (S.dur - 0.1 - t) * 2))) + '">', ...inner, '</g>', words(P, o, o.labels || T.titles[e.o.clip])];
    return { svg: svgDoc(P, o, body.join(''), e.o.clip), counts, box: [0, 0, o.width, o.height], dur: S.dur };
  }
  return { DEFAULTS, CLIPS, duration, frame };
}
