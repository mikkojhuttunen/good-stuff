import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// aurora-border: the pink lower border of the aurora (N2 first positive), bench look, three clips. Titles in Kolumbus.
//   bands     18 s. The N2 first positive system: vibrational ladders of the B and A states and the bands between them (positions from the vibrational constants, strengths from Franck-Condon factors
//             and the vibrational population of B); the bands light up one by one on the spectrum (540-900 nm) with the O lines 557.7 and 630.0 nm for comparison, and the colour of the bands, of the N2+ blue and of their mix.
//   border    16 s. The aurora seen from the side, the energy of the electrons sweeping 3 -> 12 -> 3 keV: the colour of the column, and the profiles of the green line, the first positive bands and the blue N2+ line.
//             Green is quenched below about 100 km but the B state is not (lifetime 8 microseconds): below the green the pink bands remain, the lower border.
//   survival  14 s. The share of the excited atoms and molecules that radiate (not quenched by collisions) against height, for O(1S) (green), O(1D) (red) and N2 B (first positive): a marker sweeps from 60 to 300 km.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/n2bands.mjs (with aurora.mjs).
// Options: E (keV: fixes the electron energy in `border`), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { wavelengthColour } from '../../engine/physics/optics/skycolour.mjs';
import { LINES } from '../../engine/physics/aurora.mjs';
import { B_STATE, A_STATE, G, bands, bandNm, mixColour, hex, effB, effS, effD, emission, visibleFraction, lowerEdge, peakOf, crossover, half } from '../../engine/physics/n2bands.mjs';

export const DEFAULTS = { clip: 'bands', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'ab', E: null };
const DURS = { bands: 18, border: 16, survival: 14 }, TAU = 2 * Math.PI, SKY = '#0B1530';
const COL = { green: '#1FA64A', red: '#D62F2F', pink: '#E0457B', blue: '#2D5BD9' };
const TXT = {
  en: {
    bands: () => ['The N₂ first positive bands', 'Many close red bands between two vibrational ladders: together a pink-red glow'],
    border: () => ['The pink lower border', 'Green fades below about 100 km, but the nitrogen bands do not: the lowest edge of the arc turns pink'],
    survival: () => ['Who survives the collisions', 'Atoms with long lifetimes are quenched low down; the N₂ B state decays in microseconds and is spared'],
    A: 'A state', B: 'B state', band: 'band', spec: 'photon rate (relative)', nm: 'wavelength (nm)', o557: 'O 557.7', o630: 'O 630.0', swp: 'first positive', swn: 'N₂⁺ blue-violet', swm: 'the mix', sched: 'strengths: Franck–Condon factors and the population of B',
    km: 'km', keV: 'keV', ht: 'height (km)', rel: 'relative emission', e: 'electron energy', gk: 'green peak', pk: 'pink peak', cr: 'pink exceeds green below', sv: 'share that radiates', s1: 'O(¹S) green', s2: 'O(¹D) red', s3: 'N₂ B first positive', arc: 'the arc from the side',
    at: 'at', pc: '%', lgG: 'O 557.7 nm (green)', lgP: 'N₂ first positive bands (pink)', lgB: 'N₂⁺ 427.8 nm (blue)',
  },
  fi: {
    bands: () => ['N₂:n ensimmäinen positiivinen järjestelmä', 'Monta tiheää punaista kaistaa kahden värähtelyportaikon välillä: yhdessä vaaleanpunaisen punainen hehku'],
    border: () => ['Vaaleanpunainen alareuna', 'Vihreä heikkenee alle noin 100 km:n, mutta typen kaistat eivät: kaaren alin reuna muuttuu vaaleanpunaiseksi'],
    survival: () => ['Kuka selviää törmäyksistä', 'Pitkäikäiset atomit sammuvat matalalla; N₂:n B-tila purkautuu mikrosekunneissa ja säästyy'],
    A: 'A-tila', B: 'B-tila', band: 'kaista', spec: 'fotonien määrä (suhteellinen)', nm: 'aallonpituus (nm)', o557: 'O 557,7', o630: 'O 630,0', swp: 'ensimmäinen positiivinen', swn: 'N₂⁺ sinivioletti', swm: 'seos', sched: 'voimakkuudet: Franck–Condon-tekijät ja B:n populaatio',
    km: 'km', keV: 'keV', ht: 'korkeus (km)', rel: 'suhteellinen emissio', e: 'elektronien energia', gk: 'vihreän huippu', pk: 'vaaleanpunaisen huippu', cr: 'vaaleanpunainen ylittää vihreän alapuolella', sv: 'säteilevien osuus', s1: 'O(¹S) vihreä', s2: 'O(¹D) punainen', s3: 'N₂ B ensimmäinen positiivinen', arc: 'revontulikaari sivulta',
    at: '', pc: ' %', lgG: 'O 557,7 nm (vihreä)', lgP: 'N₂:n ensimmäinen positiivinen (vaaleanpunainen)', lgB: 'N₂⁺ 427,8 nm (sininen)',
  },
};
export const CLIPS = { bands: { clip: 'bands' }, border: { clip: 'border' }, survival: { clip: 'survival' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'bands'];
export const electronEnergy = (s) => 3 * 4 ** ((1 - Math.cos(TAU * s)) / 2);   // keV: 3 -> 12 -> 3
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const NM_RGB = (nm) => (nm <= 700 ? wavelengthColour(nm) : '#7A1F1F');

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'bands', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const rect = (x, y, w, h, fill, op = 1, rx = 0) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" rx="' + A(rx) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];

  if (clip === 'bands') {
    const bs = bands(540, 900), strong = bs.filter((b) => b.rate > 0.1), idx = Math.min(strong.length - 1, Math.floor(s * strong.length)), act = strong[idx];
    // ladders (energy in eV)
    const ey = (cm) => 930 - ((cm * 1.239842e-4 - 6.0) / 3.0) * 600, cmA = (v) => A_STATE.Te + G(A_STATE, v), cmB = (v) => B_STATE.Te + G(B_STATE, v), VM = 8;
    body.push(txt(120, 300, T.A, 24, P.ink), txt(420, 300, T.B, 24, P.ink));
    for (let v = 0; v <= VM; v++) { body.push(line(130, ey(cmA(v)), 330, ey(cmA(v)), P.ink, 2.2, 0.7), line(430, ey(cmB(v)), 630, ey(cmB(v)), P.ink, 2.2, 0.7)); }
    for (const v of [0, 3, 6]) body.push(txt(338, ey(cmA(v)) + 6, 'v=' + v, 18, P.ink), txt(638, ey(cmB(v)) + 6, 'v=' + v, 18, P.ink));
    const col = NM_RGB(act.nm);
    body.push(line(430, ey(cmB(act.v1)), 330, ey(cmA(act.v2)), col, 6, 1), circ(430, ey(cmB(act.v1)), 8, col), circ(330, ey(cmA(act.v2)), 8, col));
    body.push(txt(120, 975, '(' + act.v1 + ' → ' + act.v2 + ') ' + T.band + ': ' + fmt(o, act.nm, 0) + ' nm', 28, P.ink));
    // spectrum
    const pl = plot(P, o, { x: 800, y: 320, w: 1000, h: 330, xlim: [540, 900], ylim: [0, 1.1], xlabel: T.nm, ylabel: '', k, ticks: { x: [[600, '600'], [700, '700'], [800, '800'], [900, '900']], y: [[0, '0'], [1, '1']] } });
    body.push(pl.axes, txt(800, 300, T.spec, 22, P.ink));
    for (const b of bs) { const a = back(pl.tf([b.nm, 0])), c = back(pl.tf([b.nm, b.rate])); const on = b === act; body.push(line(a[0], a[1], c[0], c[1], NM_RGB(b.nm), on ? 8 : 3.2, on ? 1 : 0.85)); }
    for (const [nm, c, lab] of [[LINES.green, COL.green, T.o557], [LINES.red, COL.red, T.o630]]) { const a = back(pl.tf([nm, 0])), b = back(pl.tf([nm, 1.05])); body.push(line(a[0], a[1], b[0], b[1], c, 2, 0.8, '8 8'), txt(a[0] - 40, b[1] - 8, lab, 20, c)); }
    // colours
    const pinkRGB = mixColour(bs.filter((b) => b.nm <= 700).map((b) => ({ nm: b.nm, w: b.rate }))), blueRGB = mixColour([{ nm: 427.8, w: 1 }, { nm: 391.4, w: 0.35 }]);
    const mix = mixColour([...bs.filter((b) => b.nm <= 700).map((b) => ({ nm: b.nm, w: b.rate * 0.7 })), { nm: 427.8, w: 1 }, { nm: 391.4, w: 0.35 }]);
    [[pinkRGB, T.swp], [blueRGB, T.swn], [mix, T.swm]].forEach(([c, l], i) => { body.push(rect(800 + i * 340, 760, 300, 90, hex(c), 1, 10), txt(800 + i * 340, 890, l, 24, P.ink)); });
    body.push(txt(800, 960, T.sched, 20, P.ink));
    counts.active = act.nm; counts.nbands = bs.length;
  } else if (clip === 'border') {
    const E = o.E != null ? o.E : electronEnergy(s), z0 = 80, z1 = 180, top = 300, bot = 960, zy = (z) => bot - ((z - z0) / (z1 - z0)) * (bot - top);
    const zs = []; for (let z = z0; z <= z1; z += 0.5) zs.push(z), 0;
    const em = zs.map((z) => ({ z, ...emission(z, E) })), pinkRGB = mixColour(bands(540, 900).filter((b) => b.nm <= 700).map((b) => ({ nm: b.nm, w: b.rate })));
    const RGBS = { green: [0.2, 1, 0.3], red: [1, 0.12, 0.08], blue: [0.3, 0.45, 1], violet: [0.6, 0.25, 1], pink: pinkRGB.map((v, i) => (i === 2 ? 0.45 : v)) };
    const tot = em.map((e) => e.green + e.red + e.blue + e.violet + e.pink * visibleFraction), tmax = Math.max(...tot, 1e-30), mx = Math.max(...em.map((e) => Math.max(e.green, e.pink, e.blue)), 1e-30);
    body.push(rect(120, top, 420, bot - top, SKY));
    em.forEach((e, i) => { const w = tot[i] / tmax; if (w < 0.01) return; const rgb = [0, 0, 0]; for (const kk of ['green', 'red', 'blue', 'violet']) for (let c = 0; c < 3; c++) rgb[c] += e[kk] * RGBS[kk][c] * (kk === 'blue' || kk === 'violet' ? 0.5 : 1); for (let c = 0; c < 3; c++) rgb[c] += e.pink * visibleFraction * RGBS.pink[c] * 5; const m = Math.max(...rgb) || 1; body.push(rect(120, zy(e.z) - ((bot - top) / (z1 - z0)) * 0.55, 420, ((bot - top) / (z1 - z0)) * 1.1, hex(rgb.map((v) => v / m)), Math.min(1, w ** 0.55))); });
    for (const z of [100, 120, 140, 160]) body.push(line(120, zy(z), 540, zy(z), '#FFFFFF', 1.4, 0.3, '8 8'), txt(128, zy(z) - 8, z + ' ' + T.km, 22, '#C8D3E3'));
    const pl = plot(P, o, { x: 700, y: top, w: 700, h: bot - top, xlim: [0, 1], ylim: [z0, z1], xlabel: T.rel, ylabel: '', k, ticks: { x: [[0, '0'], [1, '1']], y: [[100, '100'], [120, '120'], [140, '140'], [160, '160']] } });
    body.push(pl.axes); const series = [['green', COL.green, (e) => e.green], ['pink', COL.pink, (e) => e.pink * visibleFraction], ['blue', COL.blue, (e) => e.blue]];
    for (const [, c, f] of series) body.push(curve(em.map((e) => [Math.min(1.02, f(e) / mx), e.z]), pl.tf, c, 5, k));
    const gp = peakOf('green', E), pp = peakOf('pink', E), cx = crossover(E);
    body.push(txt(1460, 340, T.e + ': ' + fmt(o, E, 1) + ' ' + T.keV, 30, P.ink), txt(1460, 400, T.gk + ': ' + fmt(o, gp, 0) + ' ' + T.km, 26, COL.green), txt(1460, 445, T.pk + ': ' + fmt(o, pp, 0) + ' ' + T.km, 26, COL.pink));
    if (!Number.isNaN(cx)) { body.push(line(120, zy(cx), 1400, zy(cx), COL.pink, 2.5, 0.8, '10 8'), txt(1460, 520, T.cr + ' ' + fmt(o, cx, 0) + ' ' + T.km, 24, COL.pink)); }
    body.push(txt(1460, 640, T.lgG, 24, COL.green), txt(1460, 685, T.lgP, 24, COL.pink), txt(1460, 730, T.lgB, 24, COL.blue));
    body.push(txt(120, 1010, T.arc, 22, P.ink));
    counts.E = E; counts.greenPeak = gp; counts.pinkPeak = pp; counts.crossover = cx;
  } else {
    const z = 60 + 240 * (0.5 - 0.5 * Math.cos(TAU * s));
    const pl = plot(P, o, { x: 140, y: 330, w: 1100, h: 480, xlim: [60, 300], ylim: [0, 1.05], xlabel: T.ht, ylabel: '', k, ticks: { x: [[60, '60'], [100, '100'], [150, '150'], [200, '200'], [250, '250'], [300, '300']], y: [[0, '0'], [0.5, '0,5'], [1, '1']].map(([a, b]) => [a, o.lang === 'fi' ? b : b.replace(',', '.')]) } });
    body.push(pl.axes, txt(140, 305, T.sv, 22, P.ink));
    const defs = [[effS, COL.green, T.s1], [effD, COL.red, T.s2], [effB, COL.pink, T.s3]];
    defs.forEach(([f, c, name], j) => { const pts = []; for (let h = 60; h <= 300; h += 2) pts.push([h, f(h)]); body.push(curve(pts, pl.tf, c, 5, k)); const m = back(pl.tf([z, f(z)])); body.push(circ(m[0], m[1], 10, c), txt(1290, 400 + 90 * j, name + ': ' + fmt(o, 100 * f(z), 0) + T.pc, 26, c)); });
    const a = back(pl.tf([z, 0])), b = back(pl.tf([z, 1.05])); body.push(line(a[0], a[1], b[0], b[1], P.ink, 2, 0.5, '8 8'), txt(1290, 340, T.ht.split(' ')[0] + ': ' + fmt(o, z, 0) + ' ' + T.km, 30, P.ink));
    body.push(txt(140, 960, T.s1 + ' 50 %: ' + fmt(o, half(effS), 0) + ' ' + T.km + ' – ' + T.s2 + ': ' + fmt(o, half(effD), 0) + ' ' + T.km + ' – ' + T.s3 + ': < 60 ' + T.km, 24, P.ink));
    counts.z = z; counts.S = effS(z); counts.D = effD(z); counts.B = effB(z);
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'bands': [0.0, 4.0, 9.0, 14.0],
  'border': [0.0, 2.0, 4.0, 7.0],
  'survival': [0.0, 2.0, 4.0, 7.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
