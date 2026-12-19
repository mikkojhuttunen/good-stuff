import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// mirage-flash: the green flash with a temperature inversion (a mock-mirage flash), bench look, three clips. Titles in Kolumbus.
//   setting  18 s. A zoom on the top edge of the setting Sun (40 px per arcmin, a time-lapse of its last minutes: true altitude of the centre -0.83 to -1.33 degrees and back) seen from 10 m above the sea through standard air and inversions of 8 K and 12 K (a layer 15 m thick at 60 m). Each strip of the disc is lit by the wavelengths whose own ray map reaches it. Standard air: a thin green rim for about two seconds. An inversion folds the
//            and back (a sunrise in reverse); each strip of the disc is lit by the wavelengths whose own ray map reaches it. Standard air: the flash is a thin green rim for about two seconds. An inversion folds the
//            map, so the top of the Sun is stretched into a tall green-blue rim that lasts longer.
//   map      16 s. The ray map for 440, 540 and 680 nm: true altitude of a source (up) against the apparent altitude (across). The shaded band is the Sun's disc at a fixed true altitude (centre -0.8 degrees); the thick parts
//            of the curves are the apparent altitudes where its light arrives. The inversion strength swings 0 -> 12 K -> 0: the map folds, the curves for the three colours part, and more of the Sun is seen.
//   size     16 s. The flash seen from the sea against the inversion strength: the height of the green rim (arcmin) and how long the flash lasts (seconds at 45 degrees latitude), from the traced maps. A marker sweeps 0 -> 12 K -> 0.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/flash.mjs (on mirage.mjs ray tracing, refraction.mjs dispersion), sun colour from skycolour.mjs.
// Options: dT (setting: the stronger inversion, default 12; map: fixed strength if given), dTmax (swing maximum, default 12), lat, lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { LAMBDAS, sunSpectrum, linearRGB, luminance, toHex, wavelengthColour } from '../../engine/physics/optics/skycolour.mjs';
import { WL, RAD, A0, A1, mapAt, grid, flashSize, SIZE_45 } from '../../engine/physics/optics/flash.mjs';

export const DEFAULTS = { clip: 'setting', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'mf', dT: 12, dTmax: 12, lat: 45, aerosol: 0.03 };
const DURS = { setting: 18, map: 16, size: 16 }, TAU = 2 * Math.PI, SKY = '#0B1530', SEA = '#050B1B';
const TXT = {
  en: {
    setting: () => ['The flash with a mirage', 'An inversion stretches the Sun’s top edge: the green rim grows tall and lasts longer'],
    map: () => ['Why the rim grows', 'An inversion folds the map; the colours part and more of the Sun is seen'],
    size: () => ['How big the flash gets', 'The green rim and its duration against the strength of the inversion, from traced rays'],
    std: 'standard air', inv: 'inversion', k: 'K', hc: 'Sun’s centre, true altitude', at: 'at latitude', lasts: 'flash lasts', lapse: 'time-lapse', up: 'green rim up to', sec: 's', arc: ' arcmin', sea: 'sea 10 m below the eye',
    app: 'apparent altitude (arcmin)', tru: 'true altitude (arcmin)', band: 'the Sun’s disc', part: 'blue against red apart by', seen: 'Sun seen', blue: '440 nm', green: '540 nm', red: '680 nm', dTl: 'inversion strength (K)', hgt: 'height of the green rim (arcmin)', dur: 'duration of the flash (s)', now: 'now', real: 'real flashes: 1–2 s in standard air',
  },
  fi: {
    setting: () => ['Vihreä välähdys ja mirage', 'Inversio venyttää Auringon yläreunaa: vihreä reuna kasvaa korkeaksi ja kestää kauemmin'],
    map: () => ['Miksi reuna kasvaa', 'Inversio taittaa kuvausta; värit erkanevat ja Aurinkoa näkyy enemmän'],
    size: () => ['Kuinka suureksi välähdys kasvaa', 'Vihreä reuna ja sen kesto inversion voimakkuuden funktiona, laskettuna säteitä seuraamalla'],
    std: 'tavallinen ilma', inv: 'inversio', k: 'K', hc: 'Auringon keskipisteen todellinen korkeus', at: 'leveysasteella', lasts: 'välähdys kestää', lapse: 'aikaiskuva', up: 'vihreä reuna jopa', sec: 's', arc: ' kaarimin', sea: 'meri 10 m silmän alapuolella',
    app: 'näennäinen korkeus (kaarimin)', tru: 'todellinen korkeus (kaarimin)', band: 'Auringon kiekko', part: 'sininen ja punainen eroavat', seen: 'Aurinkoa näkyy', blue: '440 nm', green: '540 nm', red: '680 nm', dTl: 'inversion voimakkuus (K)', hgt: 'vihreän reunan korkeus (kaarimin)', dur: 'välähdyksen kesto (s)', now: 'nyt', real: 'oikeat välähdykset: 1–2 s tavallisessa ilmassa',
  },
};
export const CLIPS = { setting: { clip: 'setting' }, map: { clip: 'map' }, size: { clip: 'size' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'setting'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
// the Sun's centre altitude (degrees): -0.83 -> -1.33 -> -0.83 (a time-lapse of the last minutes of the setting Sun)
export const centreAlt = (s) => -1.075 + 0.25 * Math.cos(TAU * s);
export const swing = (s, max) => (max / 2) * (1 - Math.cos(TAU * s));
// the inversion strengths computed for the `size` curves
export const DTS = [0, 2, 4, 6, 8, 9, 10, 11, 12];
let sizeTab = null;
export const sizeTable = (lat = 45) => { if (lat === 45) return SIZE_45.map(([d, height, seconds]) => ({ d, height, seconds })); if (!sizeTab || sizeTab.lat !== lat) sizeTab = { lat, rows: DTS.map((d) => ({ d, ...flashSize(d, lat) })) }; return sizeTab.rows; };
const fm = new Map(), flashMemo = (d, lat) => { const hit = lat === 45 && SIZE_45.find((q) => q[0] === d); if (hit) return { height: hit[1], seconds: hit[2] }; const key = d + '|' + lat; if (!fm.has(key)) fm.set(key, flashSize(d, lat)); return fm.get(key); };
const interp = (rows, d, key) => { for (let i = 0; i + 1 < rows.length; i++) if (d >= rows[i].d && d <= rows[i + 1].d) { const f = (d - rows[i].d) / (rows[i + 1].d - rows[i].d); return rows[i][key] + f * (rows[i + 1][key] - rows[i][key]); } return rows[rows.length - 1][key]; };
const nearest = LAMBDAS.map((l) => WL.reduce((b, w, i) => (Math.abs(w - l) < Math.abs(WL[b] - l) ? i : b), 0));
// colour of a strip covered by the wavelengths in `cov` (booleans over WL), in the light of the Sun's spectrum w
function stripColour(w, Yfull, cov) {
  const spec = w.map((v, i) => (cov[nearest[i]] ? v : 0)), rgb = linearRGB(spec), m = Math.max(...rgb); if (!(m > 0)) return null;
  const ratio = luminance(spec) / Yfull; if (ratio < 3e-3) return null; const f = 0.35 + 0.65 * Math.min(1, ratio ** 0.3); return toHex(rgb.map((v) => Math.min(1, (v / m) * f)));
}
const hw = (t, hc) => { if (t === null) return 0; const d = Math.abs(t - hc); return d < RAD ? Math.sqrt(RAD * RAD - d * d) : 0; };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'setting', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const rect = (x, y, w, h, fill, op = 1) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];
  const sunW = sunSpectrum(0.3, { aerosol: o.aerosol }), Yfull = luminance(sunW);
  
  if (clip === 'setting') {
    const hc = centreAlt(s), dTs = [0, o.dT * 0.67, o.dT], PW = 520, PX = [120, 690, 1260], Y0 = 280, PH = 580, S = 2400;   // px per degree: 40 px per arcmin; each panel shows the top 15 arcmin above its own horizon
    const yOfH = (ah) => (a) => Y0 + PH - (a - ah + 0.4 / 60) * S;
    dTs.forEach((dT, j) => {
      const dd = Math.round(dT * 2) / 2, g = grid(dd, 0.0008), cx = PX[j] + PW / 2, id = o.uid + 'p' + j;
      body.push('<defs><clipPath id="' + id + '"><rect x="' + A(PX[j]) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '"/></clipPath></defs>', rect(PX[j], Y0, PW, PH, SKY));
      const hor = g.T[2].findIndex((v) => v !== null), ah = hor < 0 ? -0.09 : g.a0 + hor * g.st, yOf = yOfH(ah), WIN = [ah - 0.4 / 60, ah + 14.6 / 60];
      const segs = []; let rimExt = 0;
      for (let i = 0; i < g.n; i++) {
        const a = g.a0 + i * g.st; if (a < WIN[0] || a > WIN[1]) continue;
        const w = g.T.map((col) => hw(col[i], hc)); if (!w.some((v) => v > 0)) continue;
        const cuts = [...new Set(w.filter((v) => v > 0))].sort((p, q) => q - p); if (w[1] + w[2] > 0 && !(w[3] > 0) && !(w[4] > 0) && !(w[5] > 0)) rimExt += g.st * 60;
        const y = yOf(a + g.st), hpx = g.st * S + 1.4;
        for (let c = 0; c < cuts.length; c++) {
          const x1 = cuts[c], x0 = c + 1 < cuts.length ? cuts[c + 1] : 0, hex = stripColour(sunW, Yfull, w.map((v) => v >= x1 - 1e-12)); if (!hex) continue;
          segs.push('<rect x="' + A(cx + x0 * S) + '" y="' + A(y) + '" width="' + A((x1 - x0) * S) + '" height="' + A(hpx) + '" fill="' + hex + '"/><rect x="' + A(cx - x1 * S) + '" y="' + A(y) + '" width="' + A((x1 - x0) * S) + '" height="' + A(hpx) + '" fill="' + hex + '"/>');
        }
      }
      counts['rim' + j] = r1(rimExt);
      body.push('<g clip-path="url(#' + id + ')">' + segs.join('') + rect(PX[j], yOf(ah), PW, Y0 + PH - yOf(ah) + 2, SEA) + line(PX[j], yOf(ah), PX[j] + PW, yOf(ah), P.accent, 1.5, 0.6) + '</g>');
      const f = flashMemo(dd, o.lat);
      body.push(txt(PX[j], Y0 - 22, dd === 0 ? T.std : T.inv + ' ' + fmt(o, dd, dd % 1 ? 1 : 0) + ' ' + T.k, 40, P.ink));
      body.push(txt(PX[j], Y0 + PH + 46, T.lasts + ' ' + fmt(o, f.seconds, 1) + ' ' + T.sec, 32, P.ink), txt(PX[j], Y0 + PH + 84, T.up + ' ' + fmt(o, f.height, 1) + T.arc, 32, P.ink));
    });
    body.push(line(160, Y0 + PH - 80, 160, Y0 + PH - 280, P.paper || '#FFFFFF', 4), txt(176, Y0 + PH - 170, '5' + T.arc, 30, '#FFFFFF'));
    body.push(txt(120, 1008, T.lapse + '   ' + T.hc + ': ' + fmt(o, hc, 2).replace(/^(-?)/, (m) => (m ? '−' : '')) + '°     ' + T.sea, 30, P.ink), txt(120, 1048, T.real, 30, P.ink));
    counts.hc = hc;
  } else if (clip === 'map') {
    const dT = o.dTfix != null ? o.dTfix : swing(s, o.dTmax), dd = Math.round(dT * 4) / 4, hc = -0.8, XL = [-6, 12], YL = [-64, -28];
    const pl = plot(P, o, { x: 160, y: 300, w: 1000, h: 560, xlim: XL, ylim: YL, xlabel: T.app, ylabel: T.tru, k, ticks: { x: [[-5, '−5'], [0, '0'], [5, '5'], [10, '10']], y: [[-60, '−60'], [-50, '−50'], [-40, '−40'], [-30, '−30']] } });
    const b0 = back(pl.tf([XL[0], hc * 60 + RAD * 60])), b1 = back(pl.tf([XL[1], hc * 60 - RAD * 60]));
    body.push(rect(b0[0], b0[1], b1[0] - b0[0], b1[1] - b0[1], P.main, 0.12), pl.axes);
    const cols = [P.accent, '#2E9E5B', P.main], ids = [0, 2, 5], g = grid(dd, 0.0015); let rim = 0, seen = 0;
    ids.forEach((q, j) => {
      const pts = [], hot = []; for (let i = 0; i < g.n; i += 2) { const v = g.T[q][i]; if (v === null) continue; const a = (g.a0 + i * g.st) * 60; if (a < XL[0] || a > XL[1] || v * 60 < YL[0] || v * 60 > YL[1]) continue; pts.push([a, v * 60]); if (Math.abs(v - hc) < RAD) hot.push([a, v * 60]); }
      body.push(curve(pts, pl.tf, cols[j], 3, k, 'stroke-opacity=".85"')); if (hot.length > 1) body.push(curve(hot, pl.tf, cols[j], 11, k, 'stroke-opacity=".9"'));
    });
    for (let i = 0; i < g.n; i++) { const w = g.T.map((col) => hw(col[i], hc)); if (w.some((v) => v > 0)) seen += g.st * 60; if (w[1] + w[2] > 0 && !(w[3] > 0) && !(w[4] > 0) && !(w[5] > 0)) rim += g.st * 60; }
    const inv = (q) => { for (let i = g.n - 2; i >= 0; i--) { const u = g.T[q][i], v = g.T[q][i + 1]; if (u !== null && v !== null && (u - hc) * (v - hc) <= 0 && u !== v) return (g.a0 + (i + (hc - u) / (v - u)) * g.st) * 60; } return null; };
    const a440 = inv(0), a680 = inv(5), part = a440 !== null && a680 !== null ? Math.abs(a680 - a440) : 0;
    counts.seen = seen; counts.rim = rim; counts.part = part;
    const lx = 1260; [[T.blue, cols[0]], [T.green, cols[1]], [T.red, cols[2]]].forEach(([lab, c], j) => { body.push(line(lx, 340 + j * 52, lx + 70, 340 + j * 52, c, 7), txt(lx + 90, 352 + j * 52, lab, 34, P.ink)); });
    body.push(rect(lx, 510, 70, 26, P.main, 0.2), txt(lx + 90, 534, T.band + ' (' + fmt(o, hc, 1).replace('-', '−') + '°)', 34, P.ink));
    body.push(txt(lx, 640, T.inv + ': ' + fmt(o, dd, 1) + ' ' + T.k, 44, P.ink), txt(lx, 700, T.seen + ': ' + fmt(o, seen, 1) + T.arc, 34, P.ink), txt(lx, 756, T.part + ': ' + fmt(o, part, 1) + T.arc, 34, P.ink));
  } else {
    const rows = sizeTable(o.lat), d = swing(s, o.dTmax);
    const mk = (x, key, ylim, ticks, ylab, color) => {
      const pl = plot(P, o, { x, y: 300, w: 700, h: 520, xlim: [0, 12], ylim, xlabel: T.dTl, ylabel: ylab, k, ticks: { x: [[0, '0'], [4, '4'], [8, '8'], [12, '12']], y: ticks } });
      body.push(pl.axes, curve(rows.map((r) => [r.d, r[key]]), pl.tf, color, 6, k)); const p = back(pl.tf([d, interp(rows, d, key)])), q = back(pl.tf([d, ylim[0]]));
      body.push(line(q[0], q[1], p[0], p[1], P.ink, 1.5, 0.5, '6 8'), '<circle cx="' + A(p[0]) + '" cy="' + A(p[1]) + '" r="' + A(14) + '" fill="' + color + '" stroke="' + P.ink + '" stroke-width="' + A(2.5) + '"/>');
    };
    mk(160, 'height', [0, 5], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], T.hgt, P.main);
    mk(1060, 'seconds', [0, 6], [[0, '0'], [2, '2'], [4, '4'], [6, '6']], T.dur, P.accent);
    body.push(txt(160, 960, T.inv + ': ' + fmt(o, d, 1) + ' ' + T.k + '     ' + T.at + ' ' + fmt(o, o.lat, 0) + '°', 34, P.ink));
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'setting': [0.0, 2.0, 4.0, 8.0],
  'map': [0.0, 2.0, 4.0, 8.0],
  'size': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
