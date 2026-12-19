import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// aurora-atoms: what the upper atmosphere does when auroral electrons hit it, bench look, three clips. Titles in Kolumbus.
//   levels      20 s. Energy-level diagrams of atomic oxygen (3P, 1D, 1S) and of N2 / N2+. An electron hits an O atom and lifts it to 1S (4.19 eV); the atom drops to 1D and emits the green line 557.7 nm,
//               then to 3P and emits the red line 630.0 nm. An electron hits N2, ionises it to N2+ (B state) which emits 391.4 / 427.8 nm (blue-violet). The waiting times are not to scale (real: 0.7 s, 110 s, 60 ns).
//   altitude    14 s. The aurora seen from the side as a function of height for a primary electron energy sweeping from 10 keV down to 0.16 keV and back: the energy deposition (Gruen range), the blue, green and red
//               emission profiles (right) and the colour of the column (left), with the integrated lines (bars).
//   quenching   12 s. Why the colours sit at different heights: the collision rate (log scale) against height compared with the radiative decay rates of O(1D) and O(1S); where collisions win the atom is quenched
//               and does not radiate. A marker sweeps in height and shows the share of atoms that do radiate.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/aurora.mjs.
// Options: E (keV: fixes the electron energy in `altitude`), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { O_LEVELS, N2_LEVELS, N2P_LEVELS, LINES, LIFETIME, A, K, density, molecularDensity, effD, effS, deposition, peakHeight, emission, integrate, peak, crossing } from '../../engine/physics/aurora.mjs';

export const DEFAULTS = { clip: 'levels', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'aa', E: null };
const DURS = { levels: 20, altitude: 14, quenching: 12 };
const COL = { green: '#1FA64A', red: '#D62F2F', blue: '#2D5BD9', violet: '#7A3FD0' };
const RGB = { green: [0.2, 1, 0.3], red: [1, 0.12, 0.08], blue: [0.3, 0.45, 1], violet: [0.6, 0.25, 1] };
const TXT = {
  en: {
    levels: () => ['Collisions light the aurora', 'An energetic electron excites an atom; the atom gives the energy back as a photon of one colour'],
    altitude: () => ['Why the aurora has layers of colour', 'Blue-violet at the bottom, green in the middle, red on top: it depends on the energy and on collisions'],
    quenching: () => ['Collisions can switch the light off', 'Red atoms wait 110 s before they can shine, green ones 0.7 s: the thin air up high lets them'],
    O: 'atomic oxygen', N2: 'nitrogen molecule', ev: 'eV', e: 'electron', fast: 'fast electron', wait: 'waiting time not to scale', real: 'real:',
    s1: 'The electron gives the atom 4.19 eV: it is lifted to the 1S state',
    s2: '1S → 1D: green photon 557.7 nm (about 0.7 s later)',
    s3: '1D → 3P: red photon 630.0 nm (110 s later!)',
    s4: 'The electron hits N₂ and knocks an electron out: N₂⁺ in the B state (18.75 eV)',
    s5: 'N₂⁺ B → X: violet 391.4 nm and blue 427.8 nm, after 60 ns',
    s6: 'The ion recombines: the cycle can start again', pre: 'An auroral electron (keV) hits the atmosphere',
    energy: 'electron energy', stops: 'deposition peaks at', peaks: 'peak heights', km: 'km', green: 'green 557.7 nm', red: 'red 630.0 nm', blue: 'blue 427.8 nm', violet: 'violet 391.4 nm', col: 'lines of the column', height: 'height (km)', rel: 'relative emission',
    rate: 'rate (1/s)', coll: 'collisions', rad: 'radiative decay', share: 'share of atoms that radiate', quench: 'quenched below', at: 'at', n: 'number of collisions per second',
    hint: 'hard electrons: low – soft electrons: high',
  },
  fi: {
    levels: () => ['Törmäykset sytyttävät revontulet', 'Energinen elektroni virittää atomin; atomi luovuttaa energian yhden värisenä fotonina'],
    altitude: () => ['Miksi revontulilla on väriekerroksia', 'Sinipunaista alhaalla, vihreää keskellä, punaista ylhäällä: riippuu energiasta ja törmäyksistä'],
    quenching: () => ['Törmäykset voivat sammuttaa valon', 'Punaiset atomit odottavat 110 s ennen hohtoa, vihreät 0,7 s: ylhäällä ohut ilma sallii sen'],
    O: 'happiatomi', N2: 'typpimolekyyli', ev: 'eV', e: 'elektroni', fast: 'nopea elektroni', wait: 'odotusaika ei mittakaavassa', real: 'oikeasti:',
    s1: 'Elektroni antaa atomille 4,19 eV: atomi nousee tilaan 1S',
    s2: '1S → 1D: vihreä fotoni 557,7 nm (noin 0,7 s myöhemmin)',
    s3: '1D → 3P: punainen fotoni 630,0 nm (110 s myöhemmin!)',
    s4: 'Elektroni osuu N₂:een ja iskee siitä elektronin irti: N₂⁺ tilassa B (18,75 eV)',
    s5: 'N₂⁺ B → X: violetti 391,4 nm ja sininen 427,8 nm, 60 ns kuluttua',
    s6: 'Ioni yhdistyy elektroniin: kierto voi alkaa alusta', pre: 'Revontulielektroni (keV) osuu ilmakehään',
    energy: 'elektronin energia', stops: 'energia purkautuu huipussaan', peaks: 'huippukorkeudet', km: 'km', green: 'vihreä 557,7 nm', red: 'punainen 630,0 nm', blue: 'sininen 427,8 nm', violet: 'violetti 391,4 nm', col: 'pylvään viivat', height: 'korkeus (km)', rel: 'suhteellinen säteily',
    rate: 'nopeus (1/s)', coll: 'törmäykset', rad: 'säteilevä purkautuminen', share: 'säteilevien atomien osuus', quench: 'sammuu alle', at: 'korkeudessa', n: 'törmäystä sekunnissa',
    hint: 'kovat elektronit: matalalla – pehmeät: korkealla',
  },
};
export const CLIPS = { levels: { clip: 'levels' }, altitude: { clip: 'altitude' }, quenching: { clip: 'quenching' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'levels'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }, TAU = 2 * Math.PI;
export const electronEnergy = (s) => 10 ** (1 - 1.8 * (1 - Math.cos(TAU * s)) / 2);   // keV, 10 -> 0.16 -> 10

// the level a marker sits at over time: a list of [t0, t1, from, to] jumps
const level = (t, jumps, start) => { let v = start; for (const [a, b, from, to] of jumps) { if (t >= b) v = to; else if (t >= a) return from + (to - from) * sm((t - a) / (b - a)); } return v; };
const O_JUMPS = [[1.6, 2.4, 0, 2], [7.0, 7.8, 2, 1], [10.5, 11.3, 1, 0]], N_JUMPS = [[12.6, 13.4, 0, 1], [15.5, 16.0, 1, 0.5], [18.0, 19.0, 0.5, 0]];

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'levels', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A_ = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A_(x0) + ' ' + A_(y0) + 'L' + A_(x1) + ' ' + A_(y1) + '" stroke="' + c + '" stroke-width="' + A_(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const dot = (x, y, r, c, op = 1) => '<circle cx="' + A_(x) + '" cy="' + A_(y) + '" r="' + A_(r) + '" fill="' + c + '" fill-opacity="' + op + '"/>';
  const rect = (x, y, w, h, c, op = 1) => '<rect x="' + A_(x) + '" y="' + A_(y) + '" width="' + A_(w) + '" height="' + A_(h) + '" fill="' + c + '" fill-opacity="' + op + '"/>';
  const SKY = '#0B1530';

  if (clip === 'levels') {
    const y0 = 975, sO = 128, sN = 28.5, xO = 400, xN = 1130, wl = 340;
    const yO = (e) => y0 - sO * e, yN = (e) => y0 - sN * e;
    // panel titles
    body.push(txt(xO - wl / 2, 280, T.O + ' O', 30, P.ink), txt(xN - wl / 2, 280, T.N2 + ' N₂', 30, P.ink));
    // oxygen levels
    O_LEVELS.forEach((L, i) => { body.push(line(xO - wl / 2, yO(L.E), xO + wl / 2, yO(L.E), P.ink, 4)); body.push(txt(xO + wl / 2 + 12, yO(L.E) + 8, (i === 0 ? '³P' : i === 1 ? '¹D' : '¹S') + ' – ' + fmt(o, L.E, 2) + ' ' + T.ev, 26, P.ink)); });
    // nitrogen levels
    N2_LEVELS.forEach((L) => { body.push(line(xN - wl / 2, yN(L.E), xN, yN(L.E), P.ink, 3.5)); body.push(txt(xN - wl / 2 - 6 - (L.name === 'X' ? 36 : 36), yN(L.E) + 8, L.name, 24, P.ink)); });
    N2P_LEVELS.forEach((L) => { body.push(line(xN + 30, yN(L.E), xN + wl / 2, yN(L.E), P.accent, 3.5)); body.push(txt(xN + wl / 2 + 10, yN(L.E) + 8, 'N₂⁺ ' + L.name + ' – ' + fmt(o, L.E, 2), 24, P.accent)); });
    body.push(line(xN, y0 + 2, xN, yN(18.75) - 20, P.ink, 1.5, 0.15));
    // markers
    const oi = level(t, O_JUMPS, 0), oy = oi <= 1 ? yO(O_LEVELS[0].E + (O_LEVELS[1].E - O_LEVELS[0].E) * oi) : yO(O_LEVELS[1].E + (O_LEVELS[2].E - O_LEVELS[1].E) * (oi - 1));
    body.push(dot(xO, oy - 20, 19, P.main), dot(xO - 5, oy - 25, 6, '#FFFFFF', 0.45));
    const ni = level(t, N_JUMPS, 0), nE = ni <= 1 ? N2_LEVELS[0].E + (N2P_LEVELS[1].E - N2_LEVELS[0].E) * ni : N2P_LEVELS[1].E + (N2P_LEVELS[0].E - N2P_LEVELS[1].E) * (ni - 1) * 2;
    const ny = yN(ni <= 1 ? nE : nE), nxm = xN - 100;
    const nColor = ni > 0.01 ? P.accent : P.ink;
    body.push(dot(nxm - 17, ny - 18, 15, P.accent), dot(nxm + 17, ny - 18, 15, P.accent), line(nxm - 17, ny - 18, nxm + 17, ny - 18, '#FFFFFF', 3, 0.7));
    if (ni > 0.01 || t > 12.6) body.push(txt(nxm - 30, ny - 52, ni > 0.55 && ni <= 1 ? 'N₂⁺' : ni > 0.01 && ni <= 1 ? 'N₂⁺' : '', 24, nColor));
    // electrons: straight path with kink at the target (energy lost)
    const electron = (tA, tB, from, target, out, lbl) => {
      if (t < tA || t > tB + 1.2) return '';
      const u = (t - tA) / (tB - tA); let x, y, col = P.accent;
      if (u <= 1) { x = from[0] + (target[0] - from[0]) * u; y = from[1] + (target[1] - from[1]) * u; } else { const w = (u - 1) / (1.2 / (tB - tA)); x = target[0] + (out[0] - target[0]) * w; y = target[1] + (out[1] - target[1]) * w; }
      const tail = u <= 1 ? [from[0] + (x - from[0]) * 0.0, from[1] + (y - from[1]) * 0.0] : target;
      const op = u <= 1 ? 1 : 1 - Math.min(1, (u - 1) / (1.2 / (tB - tA)));
      return line(from[0], from[1], Math.min(x, u <= 1 ? x : target[0]), u <= 1 ? y : target[1], col, 2.5, 0.35 * op, '8 8') + (u > 1 ? line(target[0], target[1], x, y, col, 2.5, 0.35 * op, '8 8') : '') + dot(x, y, u <= 1 ? 9 : 6.5, col, op) + (o.text && u <= 1 ? label(P, o, (x + 14) * k, (y - 12) * k, lbl, 22, col) : '');
    };
    body.push(electron(0.2, 1.6, [90, 330], [xO, oy - 20], [xO - 150, 1020], T.fast + ' 5 keV'));
    body.push(electron(11.2, 12.6, [xN - 330, 330], [nxm, ny - 18], [nxm + 160, 1020], T.fast + ' 5 keV'));
    // photons: wave packets
    const photon = (tA, x0, ya, dx, dy, color, nm) => { if (t < tA || t > tA + 2.6) return ''; const u = (t - tA) / 2.6, d = u * 520, len = 150, n = 40, nx = -dy, ny2 = dx, pts = []; for (let i = 0; i <= n; i++) { const a = d - len + (len * i) / n; if (a < 0) continue; const w = 12 * Math.sin(a / 11) * (1 - Math.abs((i / n) * 2 - 1) ** 3 * 0.0); pts.push([x0 + dx * a + nx * w, ya + dy * a + ny2 * w]); } const op = u < 0.8 ? 1 : (1 - u) / 0.2; return pts.length > 1 ? '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + A_(p[0]) + ' ' + A_(p[1])).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + A_(4.5) + '" stroke-opacity="' + op.toFixed(2) + '" stroke-linecap="round"/>' + (o.text ? label(P, o, (x0 + dx * (d + 10)) * k, (ya + dy * (d + 10) - (color === COL.blue ? 48 : 14)) * k, nm, 24, color) : '') : ''; };
    const SQ = Math.SQRT1_2;
    body.push(photon(7.0, xO + 30, (yO(O_LEVELS[2].E) + yO(O_LEVELS[1].E)) / 2, -SQ, -SQ, COL.green, fmt(o, LINES.green, 1) + ' nm'));
    body.push(photon(10.5, xO + 30, (yO(O_LEVELS[1].E) + yO(0)) / 2, SQ, -SQ, COL.red, fmt(o, LINES.red, 1) + ' nm'));
    body.push(photon(15.5, nxm + 40, yN(17.2), SQ, -SQ * 0.55, COL.violet, '391,4 nm'.replace(',', o.lang === 'fi' ? ',' : '.')), photon(15.7, nxm + 40, yN(17.2), SQ * 0.55, -SQ, COL.blue, '427,8 nm'.replace(',', o.lang === 'fi' ? ',' : '.')));
    // ejected electron
    if (t > 12.6 && t < 14.6) { const u = (t - 12.6) / 2; body.push(dot(nxm + 20 + 380 * u, ny - 40 - 160 * u * u, 6, P.accent, 1 - u)); }
    // captions by phase
    const cap = t < 2.4 ? T.pre : t < 7 ? T.s1 : t < 10.5 ? T.s2 : t < 12 ? T.s3 : t < 15.5 ? T.s4 : t < 18 ? T.s5 : T.s6;
    body.push(txt(120, 235, cap, 30, t < 2.4 ? P.ink : t < 7 ? P.extra : t < 10.5 ? COL.green : t < 12 ? COL.red : t < 18 ? P.accent : P.ink));
    // lifetimes
    body.push(txt(1580, 340, '¹S → ¹D: 0,7 s'.replace(',', o.lang === 'fi' ? ',' : '.') + '  (557.7)'.replace('.', o.lang === 'fi' ? ',' : '.'), 24, COL.green), txt(1580, 380, '¹D → ³P: 110 s  (630.0)'.replace('.', o.lang === 'fi' ? ',' : '.'), 24, COL.red), txt(1580, 420, 'N₂⁺ B → X: 60 ns', 24, COL.blue), txt(1580, 470, T.wait, 22, P.ink));
    counts.green = LINES.green; counts.red = LINES.red;
  } else if (clip === 'altitude') {
    const E = o.E != null ? o.E : electronEnergy(s), z0 = 80, z1 = 360, top = 270, bot = 1000, zy = (z) => bot - ((z - z0) / (z1 - z0)) * (bot - top);
    const zs = []; for (let z = z0; z <= z1; z += 1) zs.push(z + 0.5);
    const em = zs.map((z) => ({ z, ...emission(z, E) })), tot = em.map((e) => e.green + e.red + e.blue + e.violet), tmax = Math.max(...tot, 1e-30);
    const mx = Math.max(...em.map((e) => Math.max(e.green, e.red, e.blue)), 1e-30);
    body.push(rect(120, top, 500, bot - top, SKY));
    em.forEach((e, i) => { const w = tot[i] / tmax; if (w < 0.01) return; let rgb = [0, 0, 0]; for (const kk of ['green', 'red', 'blue', 'violet']) for (let c = 0; c < 3; c++) rgb[c] += e[kk] * RGB[kk][c]; const m = Math.max(...rgb) || 1; const hex = '#' + rgb.map((v) => Math.round(255 * Math.min(1, v / m)).toString(16).padStart(2, '0')).join(''); body.push(rect(120, zy(e.z) - (bot - top) / (z1 - z0) / 2 * 1.05, 500, (bot - top) / (z1 - z0) * 1.15, hex, Math.min(1, w ** 0.55))); });
    for (const z of [100, 200, 300]) body.push(line(120, zy(z), 620, zy(z), '#FFFFFF', 1.4, 0.3, '8 8'), txt(128, zy(z) - 8, z + ' ' + T.km, 22, '#C8D3E3'));
    // the depth where the electron stops
    const pk = peakHeight(E); body.push(line(100, zy(pk), 120, zy(pk), P.extra, 5), '<path d="M' + A_(104) + ' ' + A_(zy(pk)) + 'l' + A_(-18) + ' ' + A_(-12) + 'v' + A_(24) + 'z" fill="' + P.extra + '"/>');
    // profiles
    const pl = plot(P, o, { x: 790, y: top, w: 480, h: bot - top, xlim: [0, 1], ylim: [z0, z1], xlabel: T.rel, ylabel: '', k, ticks: { x: [[0, '0'], [1, '1']], y: [[100, '100'], [200, '200'], [300, '300']] } });
    body.push(pl.axes);
    for (const kk of ['violet', 'blue', 'red', 'green']) body.push(curve(em.map((e) => [e[kk] / mx, e.z]), pl.tf, COL[kk], 5, k));
    const q = zs.map((z) => [deposition(z, E) / Math.max(...zs.map((zz) => deposition(zz, E))), z]); body.push(curve(q, pl.tf, P.extra, 3, k, ' stroke-dasharray="12 8"'));
    body.push(txt(790, top - 26, T.height, 24, P.ink));
    // right text
    const I = integrate(E, 80, 500, 1), imax = Math.max(I.green, I.red, I.blue, I.violet, 1e-30);
    body.push(txt(1340, 330, T.energy + ' ' + fmt(o, E, E < 1 ? 2 : 1) + ' keV', 34, P.ink), txt(1340, 372, T.stops + ' ' + Math.round(pk) + ' ' + T.km, 26, P.extra));
    body.push(txt(1340, 430, T.peaks + ':', 26, P.ink));
    [['green', 'green'], ['red', 'red'], ['blue', 'blue']].forEach(([kk, tk], i) => body.push(txt(1340, 472 + i * 38, T[tk] + '  ' + Math.round(peak(E, kk, 80, 400)) + ' ' + T.km, 26, COL[kk])));
    body.push(txt(1340, 610, T.col, 26, P.ink));
    [['violet', 391.4], ['blue', 427.8], ['green', LINES.green], ['red', LINES.red]].forEach(([kk, nm], i) => { const bx = 1340 + i * 120, bh = 250 * Math.min(1, I[kk] / imax) ** 0.7; body.push(rect(bx, 940 - bh, 78, bh, COL[kk]), txt(bx - 4, 975, fmt(o, nm, 1), 24, COL[kk])); });
    body.push(txt(120, 1040, T.hint, 22, P.ink));
    counts.E = E; counts.peak = pk;
  } else {
    const z0 = 80, z1 = 360, top = 270, bot = 1000, mz = (z) => z;
    const sw = (1 - Math.cos(TAU * s)) / 2, zm = z0 + (z1 - z0) * sw;
    const pl = plot(P, o, { x: 280, y: top, w: 800, h: bot - top, xlim: [-3, 4], ylim: [z0, z1], xlabel: T.rate, ylabel: '', k, ticks: { x: [[-3, '10⁻³'], [-2, '10⁻²'], [-1, '0,1'.replace(',', o.lang === 'fi' ? ',' : '.')], [0, '1'], [1, '10'], [2, '100'], [3, '10³'], [4, '10⁴']], y: [[100, '100'], [150, '150'], [200, '200'], [250, '250'], [300, '300']] } });
    body.push(pl.axes);
    const lg = (v) => Math.log10(Math.max(v, 1e-12)), zsx = []; for (let z = z0; z <= z1; z += 2) zsx.push(z);
    // radiative rates as vertical lines
    for (const [kk, a, c] of [['D', A.D, COL.red], ['S', A.S, COL.green]]) { const p0 = pl.tf([lg(a), z0]), p1 = pl.tf([lg(a), z1]); body.push(line(p0[0] / k, p0[1] / k, p1[0] / k, p1[1] / k, c, 3.5, 0.9, '14 9')); }
    body.push(curve(zsx.map((z) => [Math.max(-3, lg(K.D * molecularDensity(z))), z]), pl.tf, COL.red, 5, k), curve(zsx.map((z) => [Math.max(-3, lg(K.S * molecularDensity(z))), z]), pl.tf, COL.green, 5, k));
    const zD = crossing('D'), zS = crossing('S');
    for (const [z, c] of [[zD, COL.red], [zS, COL.green]]) { const p = pl.tf([lg(z === zD ? A.D : A.S), z]); body.push(dot(p[0] / k, p[1] / k, 9, c)); }
    // sweeping marker
    const mkx = pl.tf([-3, zm])[0] / k, mky = pl.tf([-3, zm])[1] / k; body.push(line(mkx, mky, pl.tf([4, zm])[0] / k, mky, P.ink, 2, 0.5, '6 8'), dot(mkx, mky, 8, P.ink));
    body.push(txt(280, top - 26, T.height, 24, P.ink), txt(1120, 330, T.n, 24, P.ink), line(1120, 345, 1120, 345, P.ink, 1));
    body.push(txt(1120, 372, '— ' + T.coll + ' O(¹D)', 26, COL.red), txt(1120, 410, '— ' + T.coll + ' O(¹S)', 26, COL.green), txt(1120, 460, '- - ' + T.rad + ' ¹D: 1/110 s', 26, COL.red), txt(1120, 498, '- - ' + T.rad + ' ¹S: 1/0,7 s'.replace(',', o.lang === 'fi' ? ',' : '.'), 26, COL.green));
    body.push(txt(1120, 570, Math.round(zm) + ' ' + T.km + ' – ' + T.share + ':', 28, P.ink));
    const eD = effD(zm), eS = effS(zm), bw = 520;
    body.push(rect(1120, 600, bw, 34, '#E6EBF0'), rect(1120, 600, bw * eS, 34, COL.green), txt(1120 + bw + 14, 628, Math.round(100 * eS) + ' %', 26, COL.green));
    body.push(rect(1120, 654, bw, 34, '#E6EBF0'), rect(1120, 654, bw * eD, 34, COL.red), txt(1120 + bw + 14, 682, Math.round(100 * eD) + ' %', 26, COL.red));
    body.push(txt(1120, 760, '¹S: ' + T.quench + ' ' + Math.round(zS) + ' ' + T.km, 26, COL.green), txt(1120, 800, '¹D: ' + T.quench + ' ' + Math.round(zD) + ' ' + T.km, 26, COL.red));
    counts.zD = zD; counts.zS = zS; counts.zm = zm;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'levels': [1.0, 6.0, 11.0, 16.0],
  'altitude': [0.0, 2.0, 4.0, 6.0],
  'quenching': [0.0, 2.0, 4.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
