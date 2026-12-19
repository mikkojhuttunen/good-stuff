import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// airglow: the faint light of the night sky, bench look, three clips. Titles in Kolumbus.
//   layers    16 s. The five emission layers as height profiles (Gaussian, OH 87 km, Na 90, O2 762 nm 94, O(1S) green 97, O(1D) red 250); a marker sweeps in height and the layer that dominates is highlighted with its chemistry.
//   vanrhijn  16 s. Why the airglow is brightest a little above the horizon: a thin shell at 90 km (Earth and shell drawn at true scale) is seen along a longer path at a low elevation (Van Rhijn factor)
//             but the light is dimmed by the lower air (air mass, Rayleigh and aerosol). Right: the factor, the transmission and their product against elevation (557.7 nm).
//   spectrum  14 s. Typical zenith intensities (Rayleigh, log scale, order of magnitude) of the main lines and bands, flat as a camera sees them and then weighted by the dark-adapted (scotopic) eye: the eye sees the green line, the red and near infrared are invisible to it.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/airglow.mjs.
// Options: nm (wavelength of the extinction in `vanrhijn`, default 557.7), h (shell height, km, default 90), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { wavelengthColour } from '../../engine/physics/optics/skycolour.mjs';
import { LAYERS, profile, vanRhijn, transmission, observed, peakElevation, LINES, scotopic, RE, airMass } from '../../engine/physics/airglow.mjs';

export const DEFAULTS = { clip: 'layers', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'ag', nm: 557.7, h: 90 };
const DURS = { layers: 16, vanrhijn: 16, spectrum: 14 }, TAU = 2 * Math.PI;
const TXT = {
  en: {
    layers: () => ['Airglow: the sky that never goes dark', 'Chemistry at 85–100 km and the red oxygen line at 250 km keep the night sky faintly lit'],
    vanrhijn: () => ['Brightest a little above the horizon', 'A thin shell is seen through a longer path when low, but the air dims it: peak at 10–15°'],
    spectrum: () => ['What the night sky glows in', 'The camera sees mostly red and infrared (OH, O₂); the dark-adapted eye sees the green line'],
    hh: 'height (km)', rel: 'relative emission', oh: 'OH Meinel bands (red, infrared)', na: 'sodium D 589 nm', o2: 'O₂ atmospheric band 762 nm', o1s: 'oxygen 557.7 nm (green)', o1d: 'oxygen 630.0 nm (red)',
    c_oh: 'H + O₃ → OH* + O₂', c_na: 'Na + O₃ → NaO + O,  NaO + O → Na* + O₂', c_o2: 'O + O + M → O₂*,  O₂* → O₂ + 762 nm', c_o1s: 'O + O + O → O₂*,  O₂* + O → O(¹S) + O₂', c_o1d: 'O₂⁺ + e⁻ → O(¹D) + O',
    el: 'elevation (°)', rel2: 'relative to the zenith', vr: 'Van Rhijn factor', tr: 'transmission of the air', prod: 'what is seen', pk: 'peak at', shell: 'shell', obs: 'observer', pth: 'path in the shell', scale: 'true scale, shell 8 km thick',
    nm: 'wavelength (nm)', rate: 'zenith intensity (Rayleigh, log)', flat: 'flat: camera', eye: 'weighted by the dark-adapted eye', mix: 'camera → eye', dom: 'brightest', R: 'R',
  },
  fi: {
    layers: () => ['Ilmakehän hohde: taivas, joka ei pimene', 'Kemia 85–100 km:ssä ja punainen happiviiva 250 km:ssä pitävät yötaivaan himmeästi valaistuna'],
    vanrhijn: () => ['Kirkkain vähän horisontin yläpuolella', 'Matalalla ohut kerros näkyy pidemmän matkan läpi, mutta ilma himmentää: huippu 10–15°:ssa'],
    spectrum: () => ['Missä väreissä yötaivas hohtaa', 'Kamera näkee enimmäkseen punaisen ja infrapunan (OH, O₂); pimeään tottunut silmä vihreän viivan'],
    hh: 'korkeus (km)', rel: 'suhteellinen emissio', oh: 'OH Meinelin kaistat (punainen, infrapuna)', na: 'natrium D 589 nm', o2: 'O₂-ilmakehäkaista 762 nm', o1s: 'happi 557,7 nm (vihreä)', o1d: 'happi 630,0 nm (punainen)',
    c_oh: 'H + O₃ → OH* + O₂', c_na: 'Na + O₃ → NaO + O,  NaO + O → Na* + O₂', c_o2: 'O + O + M → O₂*,  O₂* → O₂ + 762 nm', c_o1s: 'O + O + O → O₂*,  O₂* + O → O(¹S) + O₂', c_o1d: 'O₂⁺ + e⁻ → O(¹D) + O',
    el: 'korkeuskulma (°)', rel2: 'suhteessa zeniittiin', vr: 'Van Rhijnin tekijä', tr: 'ilman läpäisy', prod: 'mitä nähdään', pk: 'huippu', shell: 'kerros', obs: 'havaitsija', pth: 'matka kerroksessa', scale: 'mittakaavan mukaan, kerros 8 km paksu',
    nm: 'aallonpituus (nm)', rate: 'zeniitin intensiteetti (Rayleigh, log)', flat: 'tasainen: kamera', eye: 'pimeään tottuneen silmän painotus', mix: 'kamera → silmä', dom: 'kirkkain', R: 'R',
  },
};
export const CLIPS = { layers: { clip: 'layers' }, vanrhijn: { clip: 'vanrhijn' }, spectrum: { clip: 'spectrum' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'layers'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const sm = (a, b, x) => { const c = Math.max(0, Math.min(1, (x - a) / (b - a))); return c * c * (3 - 2 * c); };
export const elevation = (s) => 48 - 42 * Math.cos(TAU * s);          // 6 -> 90 -> 6 degrees
export const sweepHeight = (s) => 75 + 190 * (0.5 - 0.5 * Math.cos(TAU * s));

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'layers', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const rect = (x, y, w, h, fill, op = 1) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];

  if (clip === 'layers') {
    const z = sweepHeight(s), pl = plot(P, o, { x: 120, y: 300, w: 760, h: 640, xlim: [0, 1.05], ylim: [70, 280], xlabel: T.rel, ylabel: '', k, ticks: { x: [[0, '0'], [1, '1']], y: [[80, '80'], [100, '100'], [150, '150'], [200, '200'], [250, '250']] } });
    body.push(pl.axes, txt(120, 280, T.hh, 22, P.ink));
    for (const L of LAYERS) { const pts = []; for (let h = 70; h <= 280; h += 1) pts.push([profile(L.key, h), h]); body.push(curve(pts, pl.tf, L.colour, 5, k)); }
    const a = back(pl.tf([0, z])), b = back(pl.tf([1.05, z])); body.push(line(a[0], a[1], b[0], b[1], P.ink, 2, 0.5, '8 8'));
    let best = LAYERS[0], bv = -1; for (const L of LAYERS) { const v = profile(L.key, z); if (v > bv) { bv = v; best = L; } }
    LAYERS.forEach((L, i) => { const on = L === best && bv > 0.3; body.push(circ(1000, 340 + i * 120, on ? 14 : 8, L.colour), txt(1030, 335 + i * 120, T[L.key], on ? 30 : 24, on ? L.colour : P.ink), txt(1030, 372 + i * 120, T['c_' + L.key], on ? 24 : 20, P.ink)); });
    body.push(txt(120, 1000, T.hh.split(' ')[0] + ': ' + fmt(o, z, 0) + ' km', 28, P.ink));
    counts.z = z; counts.layer = bv > 0.3 ? best.key : null;
  } else if (clip === 'vanrhijn') {
    const e = elevation(s), h = o.h, sc = 0.9, ox = 260, oy = 800, Rpx = RE * sc;    // true scale, px per km
    const surf = (x, r) => oy - (Math.sqrt(r * r - (x - ox) ** 2) - Rpx);
    const arc = (r) => { const pts = []; for (let x = 120; x <= 1060; x += 10) pts.push([x, surf(x, r)]); return pts; };
    const ap = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('');
    const sh0 = arc(Rpx + (h - 4) * sc), sh1 = arc(Rpx + (h + 4) * sc);
    body.push('<path d="' + ap(sh1) + ap(sh0.slice().reverse()).replace(/^M/, 'L') + 'Z" fill="#7CBF8E" fill-opacity=".55"/>');
    const earth = arc(Rpx); body.push('<path d="' + ap(earth) + 'L' + A(1060) + ' ' + A(1000) + 'L' + A(120) + ' ' + A(1000) + 'Z" fill="#C8D3DF"/>', '<path d="' + ap(earth) + '" stroke="' + P.ink + '" stroke-width="' + A(3) + '" fill="none"/>');
    // line of sight to the shell centre
    const R2 = RE + h, ee = e * Math.PI / 180, d = Math.sqrt(R2 * R2 - (RE * Math.cos(ee)) ** 2) - RE * Math.sin(ee), x1 = ox + d * Math.cos(ee) * sc, y1 = oy - d * Math.sin(ee) * sc;
    const dz = h;       // path through the shell of thickness 8 km at 90 deg is 8 km
    body.push(line(ox, oy, x1, y1, P.main, 4), circ(ox, oy, 9, P.ink), circ(x1, y1, 9, P.main));
    body.push(txt(ox - 20, oy + 40, T.obs, 22, P.ink), txt(120, 285, T.shell + ' ' + h + ' km · ' + T.scale, 22, P.ink));
    const vr = vanRhijn(e, h), tr = transmission(e, o.nm);
    const pl = plot(P, o, { x: 1180, y: 330, w: 620, h: 430, xlim: [0, 90], ylim: [0, 6.5], xlabel: T.el, ylabel: '', k, ticks: { x: [[0, '0'], [30, '30'], [60, '60'], [90, '90']], y: [[0, '0'], [2, '2'], [4, '4'], [6, '6']] } });
    body.push(pl.axes, txt(1180, 305, T.rel2 + ' (' + fmt(o, o.nm, 1) + ' nm)', 22, P.ink));
    const series = [[(x) => vanRhijn(x, h), P.accent], [(x) => transmission(x, o.nm) / transmission(90, o.nm), P.ink], [(x) => observed(x, h, o.nm), P.main]];
    for (const [f, c] of series) { const pts = []; for (let x = 1; x <= 90; x += 1) pts.push([x, Math.min(6.4, f(x))]); body.push(curve(pts, pl.tf, c, 4.5, k)); }
    const m = back(pl.tf([e, observed(e, h, o.nm)])); body.push(circ(m[0], m[1], 10, P.main));
    const pe = peakElevation(h, o.nm);
    body.push(txt(1180, 880, T.vr, 22, P.accent), txt(1180, 915, T.tr, 22, P.ink), txt(1180, 960, T.prod + ': ' + fmt(o, observed(e, h, o.nm), 2) + ' · ' + T.pk + ' ' + fmt(o, pe, 0) + '°', 24, P.main), txt(120, 1000, T.el + ': ' + fmt(o, e, 0) + '° · ' + T.pth + ': ' + fmt(o, 8 * vr, 0) + ' km', 24, P.ink));
    counts.e = e; counts.vr = vr; counts.tr = tr; counts.peak = pe;
  } else {
    const m = sm(0.3, 0.7, s), pl = plot(P, o, { x: 160, y: 320, w: 1600, h: 480, xlim: [520, 900], ylim: [-1, 5], xlabel: T.nm, ylabel: '', k, ticks: { x: [[550, '550'], [600, '600'], [650, '650'], [700, '700'], [750, '750'], [800, '800'], [850, '850'], [900, '900']], y: [[-1, '0,1'], [0, '1'], [1, '10'], [2, '100'], [3, '1 000'], [4, '10 000']].map(([a, b]) => [a, o.lang === 'fi' ? b : b.replace(',', '.')]) } });
    body.push(pl.axes, txt(160, 300, T.rate + ' — ' + (m < 0.5 ? T.flat : T.eye), 22, P.ink));
    let top = null, tv = -1;
    for (const L of LINES) {
      const w = (1 - m) + m * Math.min(1, scotopic(L.nm) * 1.0), val = Math.max(0.1, L.R * w), lv = Math.log10(val), c = L.nm > 700 ? '#7A1F1F' : wavelengthColour(L.nm), a = back(pl.tf([L.nm, -1])), b = back(pl.tf([L.nm, lv]));
      body.push(line(a[0], a[1], b[0], b[1], c, 14, 0.95), txt(b[0] - 30, b[1] - 16, L.label, 20, P.ink)); if (val > tv) { tv = val; top = L; }
    }
    body.push(txt(160, 880, T.mix + ': ' + Math.round(m * 100) + ' %', 26, P.ink), txt(160, 935, T.dom + ': ' + top.label + (top.nm > 700 ? ' (IR)' : ''), 30, P.main), txt(160, 990, '(' + T.R + ', order of magnitude)', 20, P.ink));
    counts.m = m; counts.top = top.label;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'layers': [0.0, 2.0, 4.0, 7.0],
  'spectrum': [0, 5.6, 7, 10],
  'vanrhijn': [0, 1.5, 4, 8],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
