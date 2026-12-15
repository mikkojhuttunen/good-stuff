// report: builds the Finnish technical report on ice halos as one self-contained HTML file with two schematic figures (inline SVG, bench look, kit font Kolumbus).
// Usage: node animations/scenes/ice-halos/report.mjs [out.html]   (default: courses/FYS-240-Optics/reports/ice-halos-fi.html)
// PDF (not committed): open the HTML in Chromium and print to A4 with background graphics, e.g. with Playwright page.pdf({ format: 'A4', printBackground: true }).
// Numbers in the text come from engine/physics/optics/halo.mjs, computed here, so the report and the code cannot drift apart.

import { writeFileSync, mkdirSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, resolve, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rng, r1, PALETTES } from '../../engine/core.mjs';
import { iceIndex, WL, minDeviation, refract, through, orient, angleDeg, sunDir, skyAzEl, FACES } from '../../engine/physics/optics/halo.mjs';

const P = PALETTES.bench, D2R = Math.PI / 180, F = 'Kolumbus_variable, cursive', FD = "'Openhand Deco', Kolumbus_variable, cursive";
const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../kit/fonts');
// Fonts are embedded so the report is one self-contained file. They are subset to Latin, Greek and symbols with fontTools when it is available (a few tens of kB each); otherwise the full file is used.
const UNI = '0020-007E,00A0-017F,0370-03FF,2010-2027,2030-203A,2070-209F,2190-21FF,2200-22FF';
const b64 = (f) => {
  try {
    const tmp = mkdtempSync(join(tmpdir(), 'font-')), out = join(tmp, basename(f));
    execFileSync('python3', ['-m', 'fontTools.subset', resolve(KIT, f), '--unicodes=' + UNI, '--output-file=' + out, '--layout-features=*'], { stdio: 'ignore' });
    const d = readFileSync(out).toString('base64'); rmSync(tmp, { recursive: true }); return d;
  } catch { return readFileSync(resolve(KIT, f)).toString('base64'); }
};
const here = dirname(fileURLToPath(import.meta.url));
const t = (x, y, s, size = 22, c = P.ink, a = 'start', extra = '', fam = F) => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-family="' + fam + '" font-size="' + size + '" fill="' + c + '" text-anchor="' + a + '"' + extra + '>' + s + '</text>';
const line = (x1, y1, x2, y2, c = P.ink, w = 2, extra = '') => '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + c + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" ' + extra + '/>';
const arrowHead = (x, y, ux, uy, c, s = 11) => '<path d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(x - ux * s - uy * s * 0.5) + ' ' + r1(y - uy * s + ux * s * 0.5) + ' L' + r1(x - ux * s + uy * s * 0.5) + ' ' + r1(y - uy * s - ux * s * 0.5) + 'Z" fill="' + c + '"/>';
const hexPts = (cx, cy, r, rot = 0, sy = 1) => [...Array(6).keys()].map((j) => [cx + r * Math.cos(rot + (j * Math.PI) / 3), cy - sy * r * Math.sin(rot + (j * Math.PI) / 3)]);
const path = (pts) => 'M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join(' L') + 'Z';

// 2D passage of a ray through the hexagon (c-axis towards the viewer): used for the prism panels
function trace2d(psi, y, n) {
  const verts = [...Array(6).keys()].map((j) => [Math.cos(psi + (j * Math.PI) / 3), Math.sin(psi + (j * Math.PI) / 3)]), nrm = (j) => [Math.cos(psi + (j * Math.PI) / 3 + Math.PI / 6), Math.sin(psi + (j * Math.PI) / 3 + Math.PI / 6)];
  const hit = (o, d, skip) => { let b = null; for (let j = 0; j < 6; j++) { if (j === skip) continue; const a = verts[j], c = verts[(j + 1) % 6], e = [c[0] - a[0], c[1] - a[1]], den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) continue; const tt = ((a[0] - o[0]) * e[1] - (a[1] - o[1]) * e[0]) / den, uu = ((a[0] - o[0]) * d[1] - (a[1] - o[1]) * d[0]) / den; if (tt > 1e-9 && uu >= 0 && uu <= 1 && (!b || tt < b.t)) b = { t: tt, j, p: [o[0] + tt * d[0], o[1] + tt * d[1]] }; } return b; };
  const e = hit([-3, y], [1, 0], -1); if (!e) return null; const na = nrm(e.j), t1 = refract([1, 0, 0], [na[0], na[1], 0], 1, n); if (!t1) return null;
  const h2 = hit(e.p, [t1[0], t1[1]], e.j); if (!h2) return null; const nb = nrm(h2.j), t2 = refract(t1, [-nb[0], -nb[1], 0], n, 1);
  return { verts, e, h2, t2, diff: ((h2.j - e.j) % 6 + 6) % 6 };
}
const nG = iceIndex(WL.green), DMIN = minDeviation(Math.PI / 3, nG) / D2R;
function bestPsi() {   // a turning angle with a 60 degree pair and a deviation close to the minimum
  let best = null;
  for (let p = 0; p < 60; p += 0.25) for (const y of [0.15, 0.3]) { const q = trace2d(p * D2R, y, nG); if (!q || !q.t2 || (q.diff !== 2 && q.diff !== 4)) continue; const dev = Math.abs(Math.atan2(q.t2[1], q.t2[0])) / D2R, err = Math.abs(dev - DMIN); if (!best || err < best.err) best = { psi: p * D2R, y, err, dev }; }
  return best;
}
function prismPanel(cx, cy, R) {   // hexagon with the ray through a 60 degree pair, drawn in pixels
  const b = bestPsi(), q = trace2d(b.psi, b.y, nG), px = (v) => [cx + v[0] * R, cy - v[1] * R], E = px(q.e.p), X = px(q.h2.p);
  let s = '<path d="' + path(q.verts.map(px)) + '" fill="' + P.accent + '" fill-opacity=".10" stroke="' + P.accent + '" stroke-width="3" stroke-linejoin="round"/>';
  s += line(cx - R * 1.7, cy - b.y * R, E[0], E[1], P.extra, 3.5) + arrowHead(E[0] - 2, E[1], 1, 0, P.extra, 11);
  s += line(E[0], E[1], X[0], X[1], P.ink, 2.2, 'stroke-dasharray="7 5" stroke-opacity=".7"');
  const L = R * 1.2, ex = X[0] + q.t2[0] * L, ey = X[1] - q.t2[1] * L;
  s += line(X[0], X[1], ex, ey, P.main, 3.5) + arrowHead(ex, ey, q.t2[0], -q.t2[1], P.main, 11);
  s += line(X[0], X[1], X[0] + L * 0.9, X[1], P.ink, 1.6, 'stroke-dasharray="3 5" stroke-opacity=".5"');
  return { svg: s, dev: b.dev, exit: [ex, ey], X };
}

// ---------- Figure 1: where the phenomenon happens ----------
export function figure1() {
  const W = 1100, H = 650, gy = 590, km = (k) => gy - 36 * k, sunP = [130, 85], cr = [480, 262], a1 = Math.atan2(cr[1] - sunP[1], cr[0] - sunP[0]), a2 = a1 + 22 * D2R, obs = [cr[0] + (gy - cr[1]) / Math.tan(a2), gy];
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kuvio 1">';
  s += '<rect width="' + W + '" height="' + H + '" fill="#fff"/>';
  s += '<rect x="0" y="' + gy + '" width="' + W + '" height="' + (H - gy) + '" fill="' + P.ink + '" fill-opacity=".10"/>' + line(0, gy, W, gy, P.ink, 2, 'stroke-opacity=".5"');
  // altitude axis
  s += line(76, km(0), 76, km(12), P.ink, 2, 'stroke-opacity=".5"');
  for (const k of [0, 5, 10]) s += line(70, km(k), 82, km(k), P.ink, 2, 'stroke-opacity=".5"') + t(62, km(k) + 7, k + ' km', 20, P.ink, 'end');
  s += t(76, km(12) - 22, 'korkeus', 20, P.ink, 'middle');
  // cirrus layer
  s += '<rect x="100" y="' + km(11) + '" width="980" height="' + (km(7) - km(11)) + '" rx="30" fill="' + P.accent + '" fill-opacity=".08" stroke="' + P.accent + '" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="10 8"/>';
  const r = rng(11);
  for (let i = 0; i < 46; i++) { const x = 125 + r() * 935, y = km(10.7) + r() * (km(7.3) - km(10.7)), rot = r() * Math.PI, rr = 5 + 3 * r(); if (Math.hypot(x - cr[0], y - cr[1]) < 30) continue; s += '<path d="' + path(hexPts(x, y, rr, rot)) + '" fill="' + P.accent + '" fill-opacity=".30" stroke="' + P.accent + '" stroke-width="1.6"/>'; }
  // the sun and sunlight
  s += '<circle cx="' + sunP[0] + '" cy="' + sunP[1] + '" r="36" fill="' + P.extra + '"/>' + t(sunP[0], sunP[1] - 52, 'Aurinko', 28, P.extra, 'middle', '', FD);
  for (const off of [-70, -35, 0, 35, 70]) { const x0 = sunP[0] + 60 * Math.cos(a1 + Math.PI / 2) * (off / 35) * 0.6 + 50 * Math.cos(a1), y0 = sunP[1] + 60 * Math.sin(a1 + Math.PI / 2) * (off / 35) * 0.6 + 50 * Math.sin(a1); const dx = Math.cos(a1), dy = Math.sin(a1), tEnd = (km(7) - y0) / dy; if (off === 0) continue; s += line(x0, y0, x0 + dx * tEnd, y0 + dy * tEnd, P.extra, 2.2, 'stroke-opacity=".45"'); }
  s += line(sunP[0] + 40 * Math.cos(a1), sunP[1] + 40 * Math.sin(a1), cr[0], cr[1], P.extra, 3.5) + arrowHead(cr[0] - 14 * Math.cos(a1), cr[1] - 14 * Math.sin(a1), Math.cos(a1), Math.sin(a1), P.extra, 12);
  // the crystal, the deflected ray and the observer
  s += '<path d="' + path(hexPts(cr[0], cr[1], 15, 0.2)) + '" fill="' + P.accent + '" fill-opacity=".35" stroke="' + P.accent + '" stroke-width="3"/>';
  s += line(cr[0], cr[1], obs[0], obs[1] - 52, P.main, 3.5) + arrowHead(obs[0] - Math.cos(a2) * 40, obs[1] - 52 - Math.sin(a2) * 40 + 0, 0, 0, P.main, 0);
  const ux = Math.cos(a2), uy = Math.sin(a2); s += arrowHead(cr[0] + ux * 190, cr[1] + uy * 190, ux, uy, P.main, 13);
  // observer (stick figure) looking up
  s += '<circle cx="' + obs[0] + '" cy="' + (gy - 62) + '" r="10" fill="' + P.ink + '"/>' + line(obs[0], gy - 52, obs[0], gy - 22, P.ink, 4) + line(obs[0], gy - 22, obs[0] - 10, gy, P.ink, 4) + line(obs[0], gy - 22, obs[0] + 10, gy, P.ink, 4) + line(obs[0], gy - 44, obs[0] - 14, gy - 28, P.ink, 4) + line(obs[0], gy - 44, obs[0] + 14, gy - 28, P.ink, 4);
  s += t(obs[0] - 22, gy + 34, 'Havaitsija', 22, P.ink, 'end');
  const oe = [obs[0], gy - 64];   // eye
  s += line(oe[0], oe[1], oe[0] - Math.cos(a1) * 330, oe[1] - Math.sin(a1) * 330, P.extra, 2.2, 'stroke-dasharray="3 7"');
  const ang1 = Math.PI + a1, ang2 = Math.PI + a2, Ra = 120, ap = (a) => [oe[0] + Ra * Math.cos(a), oe[1] + Ra * Math.sin(a)];
  s += '<path d="M' + r1(ap(ang1)[0]) + ' ' + r1(ap(ang1)[1]) + ' A' + Ra + ' ' + Ra + ' 0 0 0 ' + r1(ap(ang2)[0]) + ' ' + r1(ap(ang2)[1]) + '" fill="none" stroke="' + P.ink + '" stroke-width="2.5"/>';
  const mid = (ang1 + ang2) / 2; s += t(oe[0] + 150 * Math.cos(mid) - 14, oe[1] + 150 * Math.sin(mid) + 8, '22°', 30, P.ink, 'middle');
  s += t(oe[0] - Math.cos(a1) * 330 + 8, oe[1] - Math.sin(a1) * 330 + 22, 'suunta kohti aurinkoa', 20, P.extra, 'start');
  // zoom bubble
  const zb = [250, 450], zr = 112;
  s += line(cr[0], cr[1], zb[0] + zr * Math.cos(-0.75), zb[1] + zr * Math.sin(-0.75), P.ink, 1.8, 'stroke-opacity=".5" stroke-dasharray="6 5"') + line(cr[0], cr[1], zb[0] + zr * Math.cos(0.05), zb[1] + zr * Math.sin(0.05), P.ink, 1.8, 'stroke-opacity=".5" stroke-dasharray="6 5"');
  s += '<clipPath id="zc"><circle cx="' + zb[0] + '" cy="' + zb[1] + '" r="' + zr + '"/></clipPath><circle cx="' + zb[0] + '" cy="' + zb[1] + '" r="' + zr + '" fill="#fff" stroke="' + P.ink + '" stroke-width="2.5"/>';
  const pp = prismPanel(zb[0] + 8, zb[1] + 6, 50); s += '<g clip-path="url(#zc)">' + pp.svg + '</g>';
  s += t(zb[0], zb[1] + zr + 28, 'yksi kide: 60° prisma', 22, P.ink, 'middle');
  // labels of the layers
  s += t(1075, km(11) - 38, 'Cirrus-pilvi, n. 6–12 km, −20…−60 °C:', 22, P.accent, 'end') + t(1075, km(11) - 12, 'pieniä kuusikulmaisia jääkiteitä (10–100 µm)', 22, P.accent, 'end');
  // snow cloud and falling dendrites on the right
  s += '<rect x="880" y="' + km(3.4) + '" width="190" height="' + (km(1.2) - km(3.4)) + '" rx="26" fill="' + P.ink + '" fill-opacity=".12" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="2"/>';
  s += t(975, km(3.4) - 12, 'alapilvi, n. 1–3 km', 22, P.ink, 'middle');
  for (const [x, y, sc] of [[925, 515, 0.55], [1010, 530, 0.5], [960, 556, 0.45]]) s += dendrite(x, y, 26 * sc / 0.5, 2, 1.8);
  s += line(1042, 505, 1042, 575, P.ink, 2, 'stroke-opacity=".5"') + arrowHead(1042, 577, 0, 1, P.ink, 9);
  s += t(1070, 614, 'lumihiutaleet (dendriitit, 1–5 mm)', 20, P.ink, 'end');
  s += t(1090, 642, 'ei mittakaavassa', 18, P.ink, 'end');
  return s + '</svg>';
}
// a dendritic snowflake: six main arms, side branches at 60 degrees, recursive; depth 2
function dendrite(cx, cy, R, depth = 3, w = 3, c = P.ink) {
  const groups = new Map();   // one path per stroke width keeps the file small
  const arm = (x, y, ang, len, d) => {
    const x2 = x + len * Math.cos(ang), y2 = y - len * Math.sin(ang), sw = Math.max(1.2, w * (d / 3 + 0.4)).toFixed(1);
    groups.set(sw, (groups.get(sw) || '') + 'M' + r1(x) + ' ' + r1(y) + 'L' + r1(x2) + ' ' + r1(y2));
    if (d <= 0) return;
    for (const f of [0.38, 0.62, 0.82]) { const bx = x + f * len * Math.cos(ang), by = y - f * len * Math.sin(ang); for (const sgn of [1, -1]) arm(bx, by, ang + sgn * Math.PI / 3, len * (0.5 - 0.3 * f + 0.1), d - 1); }
  };
  for (let j = 0; j < 6; j++) arm(cx, cy, j * Math.PI / 3 + Math.PI / 6, R, depth);
  return [...groups].map(([sw, d]) => '<path d="' + d + '" stroke="' + c + '" stroke-width="' + sw + '" fill="none" stroke-linecap="round" stroke-opacity=".9"/>').join('');
}
// a hexagonal column or plate in oblique view
function prism3d(cx, cy, r, h, sq = 0.42) {
  const top = (cy0) => [...Array(6).keys()].map((j) => [cx + r * Math.cos((j * Math.PI) / 3 + Math.PI / 6), cy0 - sq * r * Math.sin((j * Math.PI) / 3 + Math.PI / 6)]), T = top(cy - h / 2), B = top(cy + h / 2);
  let s = '';
  for (const j of [3, 4, 5, 0]) { const a = j, b = (j + 1) % 6; s += '<path d="' + path([T[a], T[b], B[b], B[a]]) + '" fill="' + P.accent + '" fill-opacity="' + (j === 4 || j === 5 ? 0.22 : 0.14) + '" stroke="' + P.accent + '" stroke-width="2.5" stroke-linejoin="round"/>'; }
  s += '<path d="' + path(T) + '" fill="' + P.accent + '" fill-opacity=".10" stroke="' + P.accent + '" stroke-width="2.5" stroke-linejoin="round"/>';
  return s;
}

// ---------- Figure 2: the two kinds of crystals and the 60 degree prism ----------
export function figure2() {
  const W = 1100, H = 440; let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kuvio 2"><rect width="' + W + '" height="' + H + '" fill="#fff"/>';
  const cols = [180, 550, 910];
  s += t(cols[0], 44, 'Yläilmakehän jääkide', 30, P.accent, 'middle', '', FD) + t(cols[1], 44, 'Lumihiutale (dendriitti)', 30, P.ink, 'middle', '', FD) + t(cols[2], 44, 'Valon kulku kiteessä', 30, P.main, 'middle', '', FD);
  for (const x of [360, 735]) s += line(x, 70, x, 400, P.ink, 1.5, 'stroke-opacity=".25" stroke-dasharray="4 6"');
  // column and plate
  s += prism3d(120, 190, 36, 120) + prism3d(235, 250, 62, 26, 0.38);
  s += line(70, 330, 160, 330, P.ink, 3) + line(70, 322, 70, 338, P.ink, 3) + line(160, 322, 160, 338, P.ink, 3) + t(115, 356, '50 µm', 20, P.ink, 'middle');
  s += t(cols[0], 384, 'tasaiset sivupinnat, 60° prisma', 20, P.ink, 'middle') + t(cols[0], 410, 'kiinteä, yksinkertainen, pieni', 20, P.ink, 'middle');
  // dendrite
  s += dendrite(cols[1], 200, 120, 3, 3.2);
  s += line(480, 352, 620, 352, P.ink, 3) + line(480, 344, 480, 360, P.ink, 3) + line(620, 344, 620, 360, P.ink, 3) + t(550, 378, '3 mm', 20, P.ink, 'middle');
  s += t(cols[1], 410, 'haarautunut, kooltaan tuhatkertainen', 20, P.ink, 'middle');
  // prism panel
  const pp = prismPanel(cols[2], 205, 92); s += pp.svg;
  s += t(cols[2] - 20, 372, 'poikkeama D ≈ ' + pp.dev.toFixed(1).replace('.', ',') + '° (minimi ' + DMIN.toFixed(1).replace('.', ',') + '°)', 20, P.main, 'middle') + t(cols[2], 410, 'valo → punainen: ulos taittuneena', 20, P.ink, 'middle');
  return s + '</svg>';
}


// ---------- Figure 3: diffraction broadening of the halo ----------
const AIRY = 1.22, LAM = 0.55;   // first zero of the Airy pattern in units of lambda / D; green light in micrometres
const theta1 = (Dum) => (AIRY * LAM / Dum) / D2R;   // degrees
export const diffractionAngle = theta1;
function haloProfileFine(seed = 3, N = 30000, bin = 0.1) {
  const r = rng(seed * 7919), dIn = [0, 0, -1], nb = Math.round(60 / bin), v = Array(nb).fill(0);
  for (let i = 0; i < N; i++) {
    const z = 2 * r() - 1, f = 2 * Math.PI * r(), sq = Math.sqrt(1 - z * z), R = orient([sq * Math.cos(f), sq * Math.sin(f), z], 2 * Math.PI * r());
    for (const p of through(dIn, R, nG, ['60'])) { const a = angleDeg(p.dOut, dIn), b = Math.floor(a / bin); if (b > 0 && b < nb) v[b] += p.w / Math.sin(((b + 0.5) * bin) * D2R); }
  }
  return v;
}
function blur(v, sigmaDeg, bin = 0.1) {   // Gaussian stand-in for the Airy core, sigma = 0.36 x first zero
  const k = Math.max(1, Math.ceil(4 * sigmaDeg / bin)), w = []; let sum = 0; for (let i = -k; i <= k; i++) { const g = Math.exp(-0.5 * ((i * bin) / sigmaDeg) ** 2); w.push(g); sum += g; }
  return v.map((_, i) => { let a = 0; for (let j = -k; j <= k; j++) { const q = v[i + j]; if (q !== undefined) a += q * w[j + k]; } return a / sum; });
}
export function figure3() {
  const W = 1100, H = 430, x0 = 110, x1 = 1040, y0 = 350, y1 = 70, lo = 17, hi = 30, bin = 0.1, v = haloProfileFine();
  const mx = Math.max(...v.slice(100, 400)), X = (a) => x0 + ((a - lo) / (hi - lo)) * (x1 - x0), Y = (q) => y0 - (q / mx) * (y0 - y1) * 0.92;
  const curves = [['ei diffraktiota (malli)', 0, P.accent, 3.5], ['kide 100 µm', 0.36 * theta1(100), P.extra, 3.5], ['kide 20 µm', 0.36 * theta1(20), P.main, 3.5]];
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kuva 3"><rect width="' + W + '" height="' + H + '" fill="#fff"/>';
  s += line(x0, y0, x1 + 10, y0, P.ink, 2.5, 'stroke-opacity=".6"') + line(x0, y0 + 0, x0, y1 - 10, P.ink, 2.5, 'stroke-opacity=".6"');
  for (const a of [18, 20, 22, 24, 26, 28, 30]) s += line(X(a), y0, X(a), y0 + 10, P.ink, 2, 'stroke-opacity=".6"') + t(X(a), y0 + 34, a + '°', 20, P.ink, 'middle');
  s += t((x0 + x1) / 2, y0 + 68, 'kulma auringosta', 22, P.ink, 'middle') + t(x0, y1 - 24, 'kirkkaus (suhteellinen)', 22, P.ink, 'start');
  s += line(X(21.89), y0, X(21.89), y1 + 6, P.ink, 1.8, 'stroke-dasharray="4 6" stroke-opacity=".6"') + t(X(21.89) + 10, y1 + 24, 'minimipoikkeama 21,9°', 20, P.ink, 'start');
  curves.forEach(([lab, sig, c, w], i) => {
    const q = sig > 0 ? blur(v, sig) : v, pts = []; for (let b = Math.round(lo / bin); b <= Math.round(hi / bin); b++) pts.push([X((b + 0.5) * bin), Y(Math.min(q[b], mx * 1.3))]);
    s += '<path d="' + pts.map((p, j) => (j ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"/>';
    s += line(690, 96 + i * 32, 725, 96 + i * 32, c, 4) + t(735, 103 + i * 32, lab + (sig > 0 ? ' (' + theta1(i === 1 ? 100 : 20).toFixed(1).replace('.', ',') + '°)' : ''), 20, P.ink, 'start');
  });
  return s + '</svg>';
}

// ---------- numbers ----------
function numbers() {
  const dev = (a, n) => minDeviation(a * D2R, n) / D2R, nR = iceIndex(WL.red), nB = iceIndex(WL.blue);
  let sd = {}; for (const e of [0, 15, 30]) { const dIn = sunDir(e * D2R).map((v) => -v); let best = null; for (let r = 0; r < 360; r += 0.05) for (const p of through(dIn, orient([0, 1, 0], r * D2R), nG, ['60'])) { const [az] = skyAzEl(p.dOut); if (az > 0 && (!best || az < best.az)) best = { az, d: angleDeg(p.dOut, dIn) }; } sd[e] = { az: best.az / D2R, d: best.d }; }
  return { nR, nG, nB, d60: [dev(60, nR), dev(60, nG), dev(60, nB)], d90: [dev(90, nR), dev(90, nG), dev(90, nB)], sd };
}
const fi = (x, n = 1) => x.toFixed(n).replace('.', ',');

export function html() {
  const N = numbers();
  return `<!DOCTYPE html>
<html lang="fi"><head><meta charset="utf-8"><title>Jäähalot ja sivuauringot: tekninen raportti</title>
<style>
@font-face { font-family: 'Kolumbus_variable'; src: url(data:font/otf;base64,${b64('kolumbus/Kolumbus_variable-Regular.otf')}); }
@font-face { font-family: 'Kolumbus_variable'; font-weight: bold; src: url(data:font/otf;base64,${b64('kolumbus/Kolumbus_variable_bold-Regular.otf')}); }
@font-face { font-family: 'Openhand Deco'; font-weight: bold; src: url(data:font/ttf;base64,${b64('doodle/openhand-deco-filled.ttf')}); }
@font-face { font-family: 'Openhand Deco'; font-weight: normal; src: url(data:font/ttf;base64,${b64('doodle/openhand-deco-normal.ttf')}); }
@font-face { font-family: 'Openhand Deco Thin'; src: url(data:font/ttf;base64,${b64('doodle/openhand-deco-thin.ttf')}); }
@page { size: A4; margin: 18mm 17mm; }
body { font-family: Kolumbus_variable, cursive; color: ${P.ink}; font-size: 13.5pt; line-height: 1.5; max-width: 175mm; margin: 0 auto; }
h1, h2, h3 { font-weight: normal; } h1 { font-family: 'Openhand Deco', Kolumbus_variable, cursive; font-weight: bold; font-size: 32pt; line-height: 1.08; margin: 0 0 6pt; color: ${P.main}; } h2 { font-family: 'Openhand Deco', Kolumbus_variable, cursive; font-size: 21pt; margin: 24pt 0 4pt; color: ${P.accent}; border-bottom: 2.5px solid ${P.extra}; padding-bottom: 2pt; } h3 { font-family: 'Openhand Deco Thin', 'Openhand Deco', Kolumbus_variable, cursive; font-size: 16pt; margin: 14pt 0 2pt; color: ${P.ink}; }
.sub { font-size: 14pt; color: #52606d; margin: 0 0 14pt; } .meta { font-size: 11pt; color: #52606d; margin-bottom: 14pt; }
figure { margin: 12pt 0 10pt; page-break-inside: avoid; } figure svg { width: 100%; height: auto; border: 1px solid #d0d5dc; border-radius: 6px; } figcaption { font-size: 11.5pt; color: #3e4c59; margin-top: 4pt; }
table { border-collapse: collapse; width: 100%; font-size: 12pt; margin: 8pt 0; page-break-inside: avoid; } th, td { border: 1px solid #c3cad2; padding: 4pt 7pt; text-align: left; vertical-align: top; } th { background: #eef2f6; }
.eq { text-align: center; font-size: 15pt; margin: 8pt 0; } .box { border-left: 4px solid ${P.extra}; background: #fff7ea; padding: 6pt 10pt; margin: 10pt 0; page-break-inside: avoid; }
ul { margin: 4pt 0 4pt 18pt; padding: 0; } li { margin: 2pt 0; } .src { font-size: 11.5pt; }
</style></head><body>
<h1>Jäähalot ja sivuaurinko: valoilmiö, joka syntyy yläilmakehässä</h1>
<p class="sub">Tekninen raportti kuusikulmaisten jääkiteiden valon taittumisesta ja siitä, miksi lumihiutale ei ole halon tekijä</p>
<p class="meta">good-stuff, animaatiokokoelma (scene <em>ice-halos</em>, moduuli <em>engine/physics/optics/halo.mjs</em>). Lisenssi CC BY 4.0. Versio 2026-12-15.</p>

<h2>1. Tiivistelmä</h2>
<p>Aurinkoa ympäröivä rengas (22° halo) ja sen vierellä loistavat sivuaurinkot syntyvät valon taittumisesta pienissä, kiinteissä, kuusikulmaisissa jääkiteissä, jotka leijuvat ohuissa cirrus-pilvissä kuudesta kahteentoista kilometrin korkeudessa. Kiteet ovat kooltaan kymmenistä satoihin mikrometreihin. Maahan asti putoavat lumihiutaleet, esimerkiksi tähtimäiset dendriitit, ovat tästä poikkeavia kohteita: ne syntyvät alempana, ovat tuhatkertaisesti suurempia, haarautuneita ja ohuita, eivätkä muodosta tasaisia 60° prismapintoja. Raportti käy läpi fysiikan (Snellin laki, prisman minimipoikkeama ja diffraktion vaikutus halon leveyteen), antaa tulokset numeroina ja kertoo, mitä yksinkertainen malli kuvaa ja mitä ei.</p>

<h2>2. Missä ilmiö tapahtuu</h2>
<p>Kuvassa 1 on tilanteen geometria. Aurinko on kaukana, joten sen valo tulee yhdensuuntaisena. Valo kulkee ylhäällä olevan pilven läpi, ja jokin pieni kide taittaa osan siitä havaitsijan silmään. Kide poikkeuttaa 60° prisman läpi kulkevan säteen aina vähintään <b>${fi(N.d60[1])}°</b>. Silmä näkee valon suunnasta, josta se tuli, eli ${fi(N.d60[1])}° tai enemmän auringon suunnasta. Siksi halon sisäpuoli on tumma. Kiteitä on pilvessä miljardeittain ja kaikissa asennoissa, joten lähes jokaisessa suunnassa on kide, joka taittaa valoa silmään. Poikkeaman minimin kohdalla kiteet kuitenkin kasautuvat: monet eri asennoissa olevat kiteet lähettävät valoa lähes täsmälleen samaan kulmaan, ja siitä syntyy kirkas rengas.</p>
<figure>${figure1()}<figcaption><b>Kuva 1.</b> Halo syntyy cirrus-pilven (korostettu) jääkiteissä, ei lumihiutaleiden putoamisalueella. Aurinkoa kohti katsova havaitsija näkee kiteen taittaman säteen 22° kulmassa aurinkoon nähden. Suurennuksessa yksi kuusikulmainen kide ja sen 60° prisma. Oikealla alhaalla alapilvi ja siitä putoavat dendriittihiutaleet. Kuva ei ole mittakaavassa.</figcaption></figure>

<h2>3. Kaksi eri kohdetta: yläilmakehän jääkide ja lumihiutale</h2>
<p>Arkikielessä "lumihiutale" ja "jääkide" sekoittuvat, mutta ne ovat halon kannalta eri asioita. Jääkiteen muoto riippuu kasvuolosuhteista, pääasiassa lämpötilasta ja vesihöyryn ylikyllästyksestä. Hyvin kylmässä ja kuivassa ilmassa kide kasvaa yksinkertaiseksi kiinteäksi pylvääksi tai levyksi. Noin −12…−17 °C:n kosteassa pilvessä, jossa lumihiutaleet usein kasvavat, kiteelle syntyy nopeasti haaroja ja se on dendriitti. Lämpötilarajat ovat suuntaa antavia, ja muoto riippuu myös ylikyllästyksestä.</p>
<table><tr><th></th><th>Halon tekijä (cirrus)</th><th>Putoava lumihiutale (dendriitti)</th></tr>
<tr><td>Korkeus ja lämpötila</td><td>noin 6–12 km, −20…−60 °C</td><td>noin 1–4 km, usein −10…−20 °C</td></tr>
<tr><td>Koko</td><td>10–100 µm (sivuauringoissa levyt usein suurempia)</td><td>1–5 mm</td></tr>
<tr><td>Muoto</td><td>kiinteä kuusikulmainen pylväs tai levy</td><td>ohut, haarautunut, fraktaalimainen tähti</td></tr>
<tr><td>Pinnat</td><td>tasaiset sivupinnat, 60° ja 90° prismat</td><td>haarojen reunat pieniä ja epäsäännöllisiä</td></tr>
<tr><td>Liike</td><td>pienet kiteet leijuvat, levyt asettuvat vaakaan</td><td>putoaa ja pyörii sekavasti</td></tr>
<tr><td>Valoilmiö</td><td>halo, sivuaurinko, kaaret</td><td>hajasironta, lumen kimallus</td></tr></table>
<figure>${figure2()}<figcaption><b>Kuva 2.</b> Vasemmalla halon tekijät: kiinteä kuusikulmainen pylväs ja levy. Keskellä dendriittihiutale samassa kuvassa, mutta tuhatkertaisessa koossa (mittapalkit 50 µm ja 3 mm). Oikealla yksi kuusikulmainen kide poikkisuunnassa: kaksi sivupintaa, joiden välinen kulma on 60°, taittavat valon (oranssi) kulmaan D (punainen).</figcaption></figure>
<p>Dendriitin haarat ovat kuusikulmaisen symmetrian mukaisia, mutta ne ovat mikrometrien paksuisia ja millimetrien pituisia. Haarojen reunat eivät muodosta tasaista pintaparia, joka taittaisi koko valokimpun samaan suuntaan. Putoava hiutale myös kääntyy jatkuvasti. Siksi dendriittien pilvi hajottaa valoa vähän joka suuntaan, mutta ei tee teräviä renkaita. Lumen kimallus syntyy pinnoilla olevien kiteiden tai niiden palasten tasaisista pinnoista, ja siinä pelaa eri ilmiö (peiliheijastus).</p>

<h2>4. Fysiikka</h2>
<h3>4.1 Taittuminen jääkiteessä</h3>
<p>Jään taitekerroin näkyvällä valolla on noin n = ${fi(N.nG, 3)} ja se riippuu hieman aallonpituudesta (punaiselle ${fi(N.nR, 4)}, siniselle ${fi(N.nB, 4)}). Taittuminen noudattaa Snellin lakia, ja kuusikulmaisessa kiteessä valo kulkee kahden sivupinnan kautta. Sivupinnat ovat kuusikulmion sivuja, joten kun ne ovat kahden askeleen päässä toisistaan (esimerkiksi pinta 1 ja pinta 3), niiden välinen kulma on 60°. Silloin kide toimii prismana, jonka huippukulma on A = 60°. Pylvään päätypinta ja sivupinta puolestaan muodostavat 90° prisman.</p>
<h3>4.2 Minimipoikkeama</h3>
<p>Prisman kautta kulkevan säteen poikkeama D riippuu tulokulmasta i. Poikkeamalla on minimi, kun säde kulkee prisman läpi symmetrisesti:</p>
<p class="eq">D<sub>min</sub> = 2·arcsin( n·sin(A/2) ) − A</p>
<p>Kun A = 60° ja n = ${fi(N.nG, 3)}, saadaan D<sub>min</sub> = <b>${fi(N.d60[1])}°</b>. Minimin lähellä D muuttuu hyvin hitaasti tulokulman muuttuessa (dD/di = 0 minimissä). Kun kiteen asento vaihtelee satunnaisesti, suuri osa kiteistä lähettää valoa lähes minimipoikkeamaan, ja ne kasautuvat renkaaksi. Pienempää poikkeamaa ei ole, joten renkaan sisäreuna on terävä ja sisäpuoli tumma. Ulkoreuna haalenee, koska suuremmat poikkeamat jakautuvat laajemmalle alueelle.</p>
<table><tr><th>Prisma</th><th>punainen</th><th>vihreä</th><th>sininen</th></tr>
<tr><td>60° (22° halo)</td><td>${fi(N.d60[0])}°</td><td>${fi(N.d60[1])}°</td><td>${fi(N.d60[2])}°</td></tr>
<tr><td>90° (46° halo)</td><td>${fi(N.d90[0])}°</td><td>${fi(N.d90[1])}°</td><td>${fi(N.d90[2])}°</td></tr></table>
<p>Dispersio on pientä (alle 1°), joten väri jää haloissa vaaleaksi: punainen reuna sisäpuolella ja sininen ulkopuolella. 46° halo on heikompi, koska 90° prisma tarvitsee valon kulkemaan pylvään tai levyn päätypinnan kautta, mikä rajoittaa kiteen asentoja.</p>
<h3>4.3 Sivuaurinko</h3>
<p>Kun levymäiset kiteet putoavat ilmanvastuksen takia litteinä (c-akseli pystysuorassa) ja ne pyörivät vain pystyakselin ympäri, valo kasautuu aurinkoa vastaavalle korkeudelle, sen molemmin puolin. Etäisyys on 22°, kun aurinko on lähellä horisonttia, ja kasvaa auringon noustessa, koska säde kulkee prisman läpi vinossa. Mallin mukaan sivuauringon etäisyys on ${fi(N.sd[0].d)}° auringon korkeudella 0°, ${fi(N.sd[15].d)}° korkeudella 15° ja ${fi(N.sd[30].d)}° korkeudella 30° (atsimuuttietäisyys vastaavasti ${fi(N.sd[0].az)}°, ${fi(N.sd[15].az)}° ja ${fi(N.sd[30].az)}°). Sivuaurinko on punainen aurinkoa kohti ja sinertävä kauempana, ja levyjen pyörimisasennon vaihtelu venyttää sen ulkoreunalta vaakasuuntaiseksi hännäksi.</p>

<h3>4.4 Diffraktio: miksi oikea halo on leveämpi</h3>
<p>Geometrinen optiikka olettaa, että kide on äärettömän suuri. Todellinen kide on valon aallonpituuteen verrattuna pieni aukko, ja valo taipuu sen reunoilla. Kulmaleveys, jolle valo leviää, on suuruusluokaltaan <em>λ/D</em>, missä D on kiteen valoa läpäisevän aukon koko. Pyöreän aukon diffraktiokuvion ensimmäinen minimi on kulmassa 1,22·λ/D. Vihreälle valolle (λ = 0,55 µm) saadaan:</p>
<table><tr><th>Kiteen koko D</th><th>10 µm</th><th>20 µm</th><th>50 µm</th><th>100 µm</th><th>1 mm</th></tr>
<tr><td>diffraktiokulma 1,22·λ/D</td><td>${fi(diffractionAngle(10))}°</td><td>${fi(diffractionAngle(20))}°</td><td>${fi(diffractionAngle(50))}°</td><td>${fi(diffractionAngle(100))}°</td><td>${fi(diffractionAngle(1000), 2)}°</td></tr></table>
<p>Vertailun vuoksi punaisen ja sinisen valon minimipoikkeamien ero on vain ${fi(N.d60[2] - N.d60[0])}°. Siksi:</p>
<ul><li><b>Pienet kiteet (alle noin 50 µm).</b> Diffraktio on dispersiota suurempi: väri sekoittuu lähes valkoiseksi ja halon terävä sisäreuna pehmenee. Valoa kulkeutuu myös 22° sisäpuolelle, joten sisäpuoli ei ole täysin tumma.</li>
<li><b>Suuremmat kiteet (100 µm ja yli).</b> Diffraktio on pienempi kuin dispersio, ja punainen sisäreuna erottuu selvästi. Siksi värikkäät halot ja sivuaurinkojen värit syntyvät suurista kiteistä ja ohuista pilvistä.</li></ul>
<figure>${figure3()}<figcaption><b>Kuva 3.</b> Halon säteittäinen kirkkausprofiili samoista simuloiduista kiteistä kolmella tavalla: ilman diffraktiota (malli), 100 µm kiteillä ja 20 µm kiteillä. Diffraktion vaikutus on approksimoitu Gaussin sumennuksella, jonka leveys on 0,36 kertaa diffraktiokulma (Airyn kuvion ydin); se on suuntaa antava, ei tarkka laskelma.</figcaption></figure>
<p>Dendriitille diffraktio ei sinänsä ole ongelma: millimetrien kokoisen kappaleen diffraktio on vain noin 0,04°. Ongelma on se, ettei kappaleessa ole tasaista pintaparia, joka taittaisi koko valokimpun samaan suuntaan.</p>

<h2>5. Simulaatio ja mallin rajat</h2>
<p>Raportin lukuarvot ja animaatiot tulevat yksinkertaisesta geometrisen optiikan mallista: vektorimuotoinen Snellin laki, kuusikulmaisen kiteen kaksi sivupintaa tai sivu- ja päätypinta, kiteiden asennot arvottuna (halo: täysin satunnaisia, sivuaurinko: c-akseli pystyssä, 1,5° huojunta) ja kolme tai kaksi aallonpituutta. Testit tarkistavat taitekertoimen, minimipoikkeamat (21,9° ja 45,9°), 2D- ja 3D-laskun yhtäpitävyyden, Snellin lain ja kokonaisheijastuksen, sen että satunnainen kiteiden pilvi ei lähetä valoa alle 22° kulmaan, ja sen että sivuauringon etäisyys kasvaa auringon korkeuden mukana.</p>
<div class="box"><b>Mallin rajat.</b>
<ul><li><b>Diffraktio puuttuu mallista.</b> Kohdassa 4.4 se on arvioitu erikseen: 20 µm kide hajottaa valoa noin 2°, joten oikea halo on leveämpi ja sen reunat pehmeämmät kuin mallin terävä rengas. Animaatioiden rengas on siis idealisoitu.</li>
<li><b>Kiteet ovat ideaalisia.</b> Todelliset kiteet ovat usein ontelollisia, vääristyneitä, karheita tai päistään pyramidimaisia. Se heikentää haloja ja selittää, miksi 46° halo on harvinainen.</li>
<li><b>Kirkkautta ei lasketa.</b> Säteitä ei painoteta poistuvan pinnan pinta-alalla eikä kiteen koko- tai muotojakaumalla, joten malli kertoo halon sijainnin ja muodon, ei sen kirkkautta.</li>
<li><b>Vain osa halotyypeistä.</b> Ympärihalo ja tangenttikaaret (vaakasuorat pylväät) ja Parryn kaaret puuttuvat.</li>
<li><b>Ei monta sisäheijastusta eikä pinnoitettuja kiteitä.</b></li></ul></div>
<p>Malli on siis luotettava halon geometrian selittäjänä (miksi 22°, miksi sisäpuoli tumma, miksi sivuaurinko siirtyy ylöspäin) mutta ei halon ulkonäön ennustajana. Tarkempia tuloksia varten tarvitaan Monte Carlo -simulaatio, jossa on kiteiden koko-, muoto- ja asentojakaumat sekä diffraktio. Se on mahdollinen jatkokehitys.</p>

<h2>6. Johtopäätökset</h2>
<ul><li>Halo ja sivuaurinko syntyvät yläilmakehän pienissä, kiinteissä kuusikulmaisissa jääkiteissä, eivät putoavissa lumihiutaleissa.</li>
<li>Kiteen 60° prisma antaa minimipoikkeaman ${fi(N.d60[1])}°. Se määrää halon säteen ja sen, että sisäpuoli on tumma.</li>
<li>Sivuauringot siirtyvät auringosta poispäin auringon noustessa (${fi(N.sd[0].d)}° → ${fi(N.sd[30].d)}° korkeudella 0°…30°).</li>
<li>Halon leveys ja värikylläisyys riippuvat kiteiden koosta: diffraktiokulma 1,22·λ/D on 20 µm kiteillä noin ${fi(diffractionAngle(20), 0)}° ja 100 µm kiteillä ${fi(diffractionAngle(100))}°, kun dispersio on alle ${fi(N.d60[2] - N.d60[0])}°.</li>
<li>Dendriittihiutaleet eivät tee haloja: ne ovat liian suuria ja epäsäännöllisiä, eikä niiden asento pysy vakaana.</li></ul>

<h2>Lähteet</h2>
<p class="src">Alla olevat lähteet on kirjoitettu muistista, ja ne kannattaa tarkistaa ennen viittaamista: Tape, W. (1994) <em>Atmospheric Halos</em>, AGU; Tape, W. ja Moilanen, J. (2006) <em>Atmospheric Halos and the Search for Angle x</em>, AGU; Greenler, R. (1980) <em>Rainbows, Halos, and Glories</em>, Cambridge University Press; Magono, C. ja Lee, C. W. (1966) Meteorological classification of natural snow crystals, <em>J. Fac. Sci. Hokkaido Univ.</em> 7; Nakaya, U. (1954) <em>Snow Crystals: Natural and Artificial</em>, Harvard University Press.</p>
</body></html>`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = resolve(process.argv[2] || resolve(here, '../../../courses/FYS-240-Optics/reports/ice-halos-fi.html'));
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html()); console.log('wrote', out);
}
