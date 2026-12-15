// rainbow: the rainbow from sunlight in spherical water drops, bench look. Three clips (16 s each).
//   drop   One raindrop, a parallel beam from the left. The rays enter at different heights b, refract, reflect once at the back and leave (k = 1, the primary bow; option k = 2: two reflections, the
//          secondary bow). One ray is followed in red and blue light. Right: the total deviation D against b: it has a minimum, so the rays pile up in that direction (Descartes). Bow angle = 180 - D.
//   bow    The sky seen by an observer with the sun behind: the dots are where the light of many drops arrives, at the angle from the antisolar point (the centre). The primary bow (42 degrees,
//          red outside) is bright, light fills the sky inside it, the dark band (Alexander's) lies between the bows, the secondary bow (51 degrees, red inside) is fainter (about a third in this Fresnel model).
//          Right: brightness against the angle for red and blue light.
//   sun    The antisolar point sinks below the horizon as the sun climbs: the top of the bow is at 42 degrees minus the sun elevation, and the primary bow is gone when the sun is above 42 degrees.
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded); loops. Physics: engine/physics/optics/raindrop.mjs.
// Options: b (impact parameter 0..1, drop clip), k (1 or 2, drop clip), h (sun elevation in degrees, sun clip), seed, style, palette, text, lang, labels, transparent, font.
// The spectral colours of the bow are the one place where the bench palette is not enough: the dots and rings use spectrumHex(wavelength).

import { r1, seg, eo, rng, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { waterIndex, WL, deviation, bowAngle, minDeviationB, rainbowAngle, weight, trace } from '../../engine/physics/optics/raindrop.mjs';

export const DEFAULTS = {
  clip: 'drop', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'rb', b: null, k: 1, h: null, seed: 3,
};
const DURS = { drop: 16, bow: 16, sun: 16 }, D2R = Math.PI / 180, NR = waterIndex(WL.red), NB = waterIndex(WL.blue), NG = waterIndex(WL.green), EXAG = 5;
const TXT = {
  en: {
    drop: (k) => [k === 1 ? 'Rainbow: light through a raindrop' : 'Secondary rainbow: two reflections in the drop', 'The deviation has a minimum, so the rays pile up in one direction'],
    bow: () => ['The rainbow seen from the ground', 'Light fills the sky inside the primary bow; a dark band separates it from the fainter secondary bow'],
    sun: () => ['The sun climbs: the bow sinks', 'The top of the bow is at 42° minus the sun elevation'],
    sunl: 'sunlight →', disp: 'dispersion exaggerated ×5', dev: 'deviation D', inc: 'impact parameter b (drop radii)', devD: 'deviation D (degrees)',
    mind: 'minimum deviation', bowang: 'bow angle', prim: 'primary bow', sec: 'secondary bow', dark: 'Alexander’s dark band', antis: 'antisolar point', hz: 'horizon',
    prof: 'brightness (relative)', angs: 'angle from the antisolar point (degrees)', red: 'red', blue: 'blue', n: 'light rays shown', blur: 'smoothed by 0.25° (diffraction)',
    el: 'sun elevation (degrees)', top: 'top of the bow above the horizon (degrees)', elv: 'sun elevation', gone: 'bow below the horizon',
  },
  fi: {
    drop: (k) => [k === 1 ? 'Sateenkaari: valo sadepisaran läpi' : 'Toissijainen sateenkaari: kaksi heijastusta pisarassa', 'Poikkeamalla on minimi, joten säteet kasautuvat yhteen suuntaan'],
    bow: () => ['Sateenkaari maasta katsottuna', 'Valoa on koko taivaalla ensisijaisen kaaren sisällä; tumma kaista erottaa sen himmeämmästä toissijaisesta kaaresta'],
    sun: () => ['Aurinko nousee: kaari painuu', 'Kaaren huippu on 42° miinus auringon korkeus'],
    sunl: 'auringonvalo →', disp: 'dispersio liioiteltu ×5', dev: 'poikkeama D', inc: 'törmäysparametri b (pisaran säteitä)', devD: 'poikkeama D (astetta)',
    mind: 'minimipoikkeama', bowang: 'kaaren kulma', prim: 'ensisijainen kaari', sec: 'toissijainen kaari', dark: 'Alexanderin tumma kaista', antis: 'vastapiste', hz: 'horisontti',
    prof: 'kirkkaus (suhteellinen)', angs: 'kulma vastapisteestä (astetta)', red: 'punainen', blue: 'sininen', n: 'valonsädettä', blur: 'tasoitettu 0,25° (diffraktio)',
    el: 'auringon korkeus (astetta)', top: 'kaaren huippu horisontin yläpuolella (astetta)', elv: 'auringon korkeus', gone: 'kaari horisontin alla',
  },
};
export const CLIPS = { drop: { clip: 'drop', k: 1 }, drop2: { clip: 'drop', k: 2 }, bow: { clip: 'bow' }, sun: { clip: 'sun' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'drop'];
const fmt = (o, x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));

// wavelength (nm) -> hex colour (the usual piecewise spectrum approximation)
export function spectrumHex(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else { r = 1; }
  const f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1, h = (v) => Math.round(255 * Math.pow(Math.max(0, v) * f, 0.8)).toString(16).padStart(2, '0');
  return '#' + h(r) + h(g) + h(b);
}

// ---- random rays through a cloud of drops (cached): wavelength uniform, impact parameter b = sqrt(u) (equal flux per area) ----
const CACHE = {};
function samples(seed) {
  if (CACHE[seed]) return CACHE[seed];
  const r = rng(seed * 6007), out = [], N = 60000;
  for (let i = 0; i < N; i++) {
    const wl = 0.40 + 0.30 * r(), b = Math.sqrt(r()), n = waterIndex(wl);
    for (const k of [1, 2]) out.push({ wl, k, a: bowAngle(b, n, k), w: weight(b, n, k), phi: Math.PI * r() });
  }
  return (CACHE[seed] = out);
}
const BIN = 0.25, NB_ = 280;   // 0..70 degrees
function profile(seed) {
  if (CACHE['p' + seed]) return CACHE['p' + seed];
  const S = samples(seed), bins = [Array(NB_).fill(0), Array(NB_).fill(0)];
  for (const s of S) {
    const c = s.wl >= 0.62 ? 0 : s.wl <= 0.49 ? 1 : -1, i = Math.floor(s.a / BIN); if (c < 0 || i < 2 || i >= NB_) continue;
    bins[c][i] += s.w / Math.sin((i + 0.5) * BIN * D2R);
  }
  const sg = 0.25 / BIN, ker = []; for (let j = -Math.ceil(3 * sg); j <= Math.ceil(3 * sg); j++) ker.push([j, Math.exp(-0.5 * j * j / (sg * sg))]);
  const sm = bins.map((a) => a.map((_, i) => { let s = 0, z = 0; for (const [j, w] of ker) if (i + j >= 2 && i + j < NB_) { s += w * a[i + j]; z += w; } return z ? s / z : 0; }));
  return (CACHE['p' + seed] = sm);
}
export const bowStats = (seed = 3) => { const S = samples(seed); const q = (k) => S.filter((s) => s.k === k).map((s) => s.a); return { n: S.length, primary: q(1), secondary: q(2), profile: profile(seed) }; };

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'drop', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, col = [P.main, P.accent];
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'drop') drop(); else if (clip === 'bow') bow(); else sun();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip](o.k === 2 ? 2 : 1)), clip), counts, box: [0, 0, W, H], dur };

  function drop() {
    const K = o.k === 2 ? 2 : 1, C = [560 * k, 560 * k], R = 270 * k, px = (p) => [C[0] + p[0] * R, C[1] - p[1] * R];
    const bm = minDeviationB(NG, K), bb = o.b != null ? o.b : 0.04 + 0.94 * (0.5 - 0.5 * Math.cos(2 * Math.PI * s));
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(R) + '" fill="' + P.accent + '" fill-opacity=".10" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '"/>');
    const lenOut = 360 * k, ray = (b, n, stroke, w, op, dash) => {
      const tr = trace(b, n, K), E = px(tr.pts[0]), last = px(tr.pts[tr.pts.length - 1]);
      let d = 'M' + r1(110 * k) + ' ' + r1(E[1]) + ' L' + r1(E[0]) + ' ' + r1(E[1]);
      for (let i = 1; i < tr.pts.length; i++) d += ' L' + r1(px(tr.pts[i])[0]) + ' ' + r1(px(tr.pts[i])[1]);
      if (tr.dOut) d += ' L' + r1(last[0] + tr.dOut[0] * lenOut) + ' ' + r1(last[1] - tr.dOut[1] * lenOut);
      body.push('<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + r1(w * k) + '" stroke-opacity="' + op + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"' : '') + '/>');
    };
    for (let i = 1; i <= 19; i++) ray(i / 20, NG, P.extra, 2, 0.28, false);
    ray(bm, NG, P.extra, 3.5, 0.9, false);   // the minimum-deviation ray
    const nr = NG + EXAG * (NR - NG), nbl = NG + EXAG * (NB - NG); ray(bb, nr, col[0], 4.5, 1, false); ray(bb, nbl, col[1], 4.5, 1, false);
    // right: deviation against b (true indices)
    const ylim = K === 1 ? [130, 185] : [225, 365], yt = K === 1 ? [140, 150, 160, 170, 180] : [240, 270, 300, 330, 360];
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 360 * k, xlim: [0, 1], ylim, k, xlabel: T.inc, ylabel: T.devD, ticks: { x: [0, 0.25, 0.5, 0.75, 1].map((v) => [v, fmt(o, v, 2)]), y: yt.map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    for (const [n, c] of [[NR, 0], [NB, 1]]) { const pts = []; for (let i = 0; i <= 100; i++) { const b = Math.min(0.9999, i / 100); pts.push([b, deviation(b, n, K)]); } body.push(curve(pts, pl.tf, col[c], 5, k)); }
    const dmin = deviation(bm, NG, K), bow = rainbowAngle(NG, K), [x0, y0] = pl.tf([0, dmin]), [x1] = pl.tf([1, dmin]);
    body.push('<path d="M' + r1(x0) + ' ' + r1(y0) + ' H' + r1(x1) + '" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
    body.push(txt(1200, Math.round(y0 / k) + (K === 1 ? 36 : -14), T.mind + ' ' + fmt(o, dmin) + '°  →  ' + T.bowang + ' ' + fmt(o, bow) + '°', 28, P.extra));
    const [mx, my] = pl.tf([bb, deviation(bb, NG, K)]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(110, 250, T.disp, 28, P.ink), txt(110, 940, T.sunl, 32, P.extra), txt(110, 995, T.dev + ' ' + fmt(o, deviation(bb, NG, K)) + '°', 34, P.main));
    counts.k = K; counts.b = bb; counts.dev = deviation(bb, NG, K); counts.dmin = dmin; counts.bow = bow; counts.bMin = bm;
    counts.bowRed = rainbowAngle(NR, K); counts.bowBlue = rainbowAngle(NB, K);
  }

  function bow() {
    const S = samples(o.seed), prof = profile(o.seed), C = [560 * k, 790 * k], RS = 8 * k, nv = Math.floor(2600 * eo(seg(t, 0.4, 12))), fade = 1 - seg(t, 14.5, 16);
    const A = (a) => [C[0] + a * RS, C[1]];
    body.push('<rect x="' + r1(C[0] - 70 * RS) + '" y="' + r1(C[1]) + '" width="' + r1(140 * RS) + '" height="' + r1(110 * k) + '" fill="' + P.ink + '" fill-opacity=".10"/><path d="M' + r1(C[0] - 70 * RS) + ' ' + r1(C[1]) + ' H' + r1(C[0] + 70 * RS) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2.5 * k) + '"/>');
    for (const [deg, c] of [[rainbowAngle(NG, 1), P.accent], [rainbowAngle(NG, 2), P.ink]]) body.push('<path d="M' + r1(C[0] - deg * RS) + ' ' + r1(C[1]) + ' A' + r1(deg * RS) + ' ' + r1(deg * RS) + ' 0 0 1 ' + r1(C[0] + deg * RS) + ' ' + r1(C[1]) + '" fill="none" stroke="' + c + '" stroke-opacity=".3" stroke-width="' + r1(2.2 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(8 * k) + '"/>');
    let shown = 0;
    for (let i = 0, q = 0; i < S.length && q < nv; i++) {
      const d = S[(i * 13) % S.length]; if (d.a > 70 || d.a < 2) continue; q++;
      const wmax = d.k === 1 ? 1 : 0.55, op = (d.k === 1 ? 0.5 : 0.3) * fade * wmax / wmax;
      body.push('<circle cx="' + r1(C[0] + d.a * RS * Math.cos(d.phi)) + '" cy="' + r1(C[1] - d.a * RS * Math.sin(d.phi)) + '" r="' + r1(2.6 * k) + '" fill="' + spectrumHex(d.wl * 1000) + '" fill-opacity="' + r1(op * 100) / 100 + '"/>'); shown++;
    }
    const rg = eo(seg(t, 9, 13)) * fade;
    if (rg > 0) for (let wl = 400; wl <= 700; wl += 12) for (const kk of [1, 2]) { const a = rainbowAngle(waterIndex(wl / 1000), kk); body.push('<path d="M' + r1(C[0] - a * RS) + ' ' + r1(C[1]) + ' A' + r1(a * RS) + ' ' + r1(a * RS) + ' 0 0 1 ' + r1(C[0] + a * RS) + ' ' + r1(C[1]) + '" fill="none" stroke="' + spectrumHex(wl) + '" stroke-opacity="' + r1((kk === 1 ? 0.8 : 0.4) * rg * 100) / 100 + '" stroke-width="' + r1(4 * k) + '"/>'); }
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(8 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(560 - 40, 790 + 52, T.antis, 26, P.extra), txt(560 - 70, 790 - rainbowAngle(NG, 1) * 8 + 52, T.prim, 28, P.accent), txt(560 - 70, 790 - rainbowAngle(NG, 2) * 8 - 18, T.sec, 28, P.ink));
    // right: brightness against angle (red and blue light), 30..70 degrees
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [30, 70], ylim: [0, 1.1], k, xlabel: T.angs, ylabel: T.prof, ticks: { x: [30, 40, 50, 60, 70].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    const mx = Math.max(...prof[0].slice(120, 200), ...prof[1].slice(120, 200), 1e-9);
    for (const c of [0, 1]) body.push(curve(prof[c].map((v, i) => [(i + 0.5) * BIN, Math.min(1.05, v / mx)]).filter((p) => p[0] >= 30), pl.tf, col[c], 4.5, k));
    body.push(txt(1180, 300, T.red + ' / ' + T.blue + ': ' + T.blur, 26, P.ink), txt(110, 940, T.sunl.replace('→', '←'), 32, P.extra), txt(110, 995, shown + ' ' + T.n, 34, P.main));
    counts.shown = shown; counts.nv = nv;
  }

  function sun() {
    const hh = o.h != null ? o.h : 52 * (0.5 - 0.5 * Math.cos(2 * Math.PI * s)), SC = 10 * k, X0 = 110 * k, Y0 = 880 * k, az0 = 46, el0 = 8;   // window: azimuth -46..46, elevation -8..50
    const sx = (az, el) => [X0 + (az0 + az) * SC, Y0 - (el0 + el) * SC], win = [X0, Y0 - 58 * SC, 2 * az0 * SC, 58 * SC], cid = o.uid + 'clip';
    body.push('<rect x="' + r1(win[0]) + '" y="' + r1(win[1]) + '" width="' + r1(win[2]) + '" height="' + r1(win[3]) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".03" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    body.push('<clipPath id="' + cid + '"><rect x="' + r1(win[0]) + '" y="' + r1(win[1]) + '" width="' + r1(win[2]) + '" height="' + r1((el0 + 50) * SC) + '"/></clipPath>');
    const hz = sx(0, 0)[1], cen = sx(0, -hh);
    body.push('<rect x="' + r1(X0) + '" y="' + r1(hz) + '" width="' + r1(win[2]) + '" height="' + r1(Y0 - hz) + '" fill="' + P.ink + '" fill-opacity=".10"/><path d="M' + r1(X0) + ' ' + r1(hz) + ' H' + r1(X0 + win[2]) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2.5 * k) + '"/>');
    const ring = (rd, stroke, w, op) => '<circle clip-path="url(#' + cid + ')" cx="' + r1(cen[0]) + '" cy="' + r1(cen[1]) + '" r="' + r1(rd * SC) + '" fill="none" stroke="' + stroke + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * SC) + '"/>';
    const wls = Array.from({ length: 26 }, (_, i) => 400 + 12 * i), sec = (a, b2) => Math.abs(a - b2);
    const gap = [rainbowAngle(NR, 1), rainbowAngle(NR, 2)];
    body.push(ring((gap[0] + gap[1]) / 2, P.ink, sec(gap[0], gap[1]), 0.10));   // Alexander's dark band, up to the red edges
    for (const wl of wls) body.push(ring(rainbowAngle(waterIndex(wl / 1000), 1), spectrumHex(wl), 0.5, 0.85), ring(rainbowAngle(waterIndex(wl / 1000), 2), spectrumHex(wl), 0.5, 0.45));
    body.push('<circle cx="' + r1(cen[0]) + '" cy="' + r1(cen[1]) + '" r="' + r1(8 * k) + '" fill="' + P.extra + '" clip-path="url(#' + cid + ')"/>');
    const topP = Math.max(0, rainbowAngle(NR, 1) - hh), topS = Math.max(0, rainbowAngle(NR, 2) - hh);
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 55], ylim: [0, 46], k, xlabel: T.el, ylabel: T.top, ticks: { x: [0, 10, 20, 30, 40, 50].map((v) => [v, String(v)]), y: [0, 10, 20, 30, 40].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    body.push(txt(1180, 330, T.prim, 28, P.accent), txt(1480, 330, T.sec, 28, P.ink));
    for (const [kk, c] of [[1, P.accent], [2, P.ink]]) { const a = rainbowAngle(NR, kk), pts = []; for (let h = 0; h <= 55; h += 0.5) pts.push([h, Math.max(0, a - h)]); body.push(curve(pts, pl.tf, c, 5, k)); }
    const [mx, my] = pl.tf([hh, topP]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(110, 940, T.antis + ' ' + T.elv + ' −' + fmt(o, hh, 0) + '°', 32, P.ink), txt(110, 995, topP > 0 ? T.prim + ' ' + fmt(o, topP) + '°' : T.prim + ': ' + T.gone, 34, P.accent));
    counts.h = hh; counts.topPrimary = topP; counts.topSecondary = topS;
  }
}
