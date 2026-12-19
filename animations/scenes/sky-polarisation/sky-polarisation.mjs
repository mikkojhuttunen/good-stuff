import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// sky-polarisation: the polarisation of blue skylight in the Rayleigh single-scattering model, bench look. Three clips (16 s each).
//   rayleigh  Sunlight (unpolarised, from the left) scattered by a small particle (a dipole). Polar diagram against the scattering angle gamma: the component perpendicular to the scattering plane (s) is the same in
//             every direction (circle), the one in the plane (p) goes as cos^2 gamma (two lobes): the light scattered at 90 degrees is completely polarised. Right: the intensities and the degree of
//             polarisation sin^2 gamma / (1 + cos^2 gamma) against gamma.
//   sky       The whole sky as seen from the ground (zenith at the centre, horizon at the edge, the sun's azimuth at the top). The short bars show the direction of the polarisation and their length the degree:
//             they form rings around the sun, strongest 90 degrees from it. The sun's elevation sweeps 0 -> 60 -> 0 degrees: the band of 100 per cent polarisation (gamma = 90) sweeps over the zenith. Right: degree
//             of polarisation at the zenith against the sun elevation. The three neutral points seen in a real sky are marked as observed positions; this single-scattering model does not produce them.
//   filter    The sky through a rotating polarising filter: the sky 90 degrees from the sun goes dark when the filter is crossed with its polarisation, the sky near the sun hardly changes. Right: the transmitted
//             brightness at two sky points against the filter angle.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/rayleigh.mjs.
// Options: gamma (degrees, rayleigh), h (sun elevation, degrees: sky and filter), alpha (filter angle, degrees, filter clip), style, palette, text, lang, labels, transparent, font.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { rayleighDegree, rayleighP, rayleighTotal, viewDir, sunVec, scatterAngle, eAngleImage, filtered } from '../../engine/physics/optics/rayleigh.mjs';

export const DEFAULTS = { clip: 'rayleigh', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'sk', gamma: null, h: null, alpha: null };
const DURS = { rayleigh: 16, sky: 16, filter: 16 }, D2R = Math.PI / 180;
const TXT = {
  en: {
    rayleigh: () => ['Why the sky is polarised', 'Scattering by a small particle: the in-plane component vanishes at 90°, so the light is completely polarised'],
    sky: () => ['The polarisation pattern of the blue sky', 'Bars show the direction and degree of polarisation: rings around the sun, strongest 90° from it'],
    filter: () => ['A polarising filter and the sky', 'The sky 90° from the sun darkens when the filter is crossed with its polarisation'],
    sunl: 'sunlight →', sc: 'scatterer', s: 's: perpendicular to the scattering plane', p: 'p: in the scattering plane (cos² γ)', tot: 'total', ang: 'scattering angle γ (degrees)', deg: 'degree of polarisation', rel: 'intensity (relative)',
    gam: 'γ', degp: 'degree', sun: 'sun', anti: 'antisolar point', zen: 'zenith', hor: 'horizon', band: 'γ = 90°: fully polarised', neutral: 'neutral points observed (not in the model): Arago, Babinet, Brewster',
    hel: 'sun elevation (degrees)', elv: 'sun elevation', zp: 'polarisation at the zenith', zdeg: 'degree of polarisation at the zenith', alpha: 'filter angle α', trans: 'transmitted brightness', ptA: 'sky 90° from the sun', ptB: 'sky 20° from the sun', n: 'single scattering: real skies peak at about 70–80 %',
  },
  fi: {
    rayleigh: () => ['Miksi taivas on polarisoitunut', 'Pienen hiukkasen sironta: tasossa oleva komponentti häviää 90° kulmassa, joten valo on täysin polarisoitunutta'],
    sky: () => ['Sinisen taivaan polarisaatiokuvio', 'Viivat näyttävät polarisaation suunnan ja asteen: renkaat auringon ympärillä, voimakkaimmillaan 90° päässä siitä'],
    filter: () => ['Polarisaatiosuodatin ja taivas', 'Taivas 90° päässä auringosta tummuu, kun suodatin on ristikkäin polarisaation kanssa'],
    sunl: 'auringonvalo →', sc: 'sirottaja', s: 's: kohtisuoraan sirontatasoon', p: 'p: sirontatasossa (cos² γ)', tot: 'yhteensä', ang: 'sirontakulma γ (astetta)', deg: 'polarisaatioaste', rel: 'intensiteetti (suhteellinen)',
    gam: 'γ', degp: 'aste', sun: 'aurinko', anti: 'vastapiste', zen: 'zeniitti', hor: 'horisontti', band: 'γ = 90°: täysin polarisoitunut', neutral: 'havaitut neutraalipisteet (ei mallissa): Arago, Babinet, Brewster',
    hel: 'auringon korkeus (astetta)', elv: 'auringon korkeus', zp: 'polarisaatio zeniitissä', zdeg: 'polarisaatioaste zeniitissä', alpha: 'suodattimen kulma α', trans: 'läpäissyt kirkkaus', ptA: 'taivas 90° päässä auringosta', ptB: 'taivas 20° päässä auringosta', n: 'yksittäissironta: todellisen taivaan huippu on noin 70–80 %',
  },
};
export const CLIPS = { rayleigh: { clip: 'rayleigh' }, sky: { clip: 'sky' }, filter: { clip: 'filter' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'rayleigh'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'rayleigh', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, col = [P.main, P.accent];
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'rayleigh') rayleigh(); else if (clip === 'sky') sky(); else filter();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function rayleigh() {
    const g = o.gamma != null ? o.gamma : 90 + 90 * Math.sin(2 * Math.PI * s), C = [560 * k, 590 * k], R = 280 * k, pol = (r, ang) => [C[0] + r * Math.cos(ang * D2R), C[1] - r * Math.sin(ang * D2R)];
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(R) + '" fill="none" stroke="' + col[1] + '" stroke-width="' + r1(4.5 * k) + '"/>');
    const lobe = [], tot = []; for (let a = 0; a <= 360; a += 2) { const q = pol(R * rayleighP(a), a), u = pol(R * rayleighTotal(a) / 2, a); lobe.push((a ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1])); tot.push((a ? 'L' : 'M') + r1(u[0]) + ' ' + r1(u[1])); }
    body.push('<path d="' + lobe.join('') + 'Z" fill="' + col[0] + '" fill-opacity=".12" stroke="' + col[0] + '" stroke-width="' + r1(4.5 * k) + '"/>', '<path d="' + tot.join('') + 'Z" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
    // incoming sunlight from the left, outgoing ray at gamma, scatterer in the middle
    body.push('<path d="M' + r1(C[0] - R - 120 * k) + ' ' + r1(C[1]) + ' H' + r1(C[0] - 12 * k) + '" stroke="' + P.extra + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/><path d="M' + r1(C[0] - 30 * k) + ' ' + r1(C[1] - 12 * k) + ' L' + r1(C[0] - 12 * k) + ' ' + r1(C[1]) + ' L' + r1(C[0] - 30 * k) + ' ' + r1(C[1] + 12 * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    const e = pol(R + 40 * k, g); body.push('<path d="M' + r1(C[0]) + ' ' + r1(C[1]) + ' L' + r1(e[0]) + ' ' + r1(e[1]) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>');
    for (const [r, c] of [[R, col[1]], [R * rayleighP(g), col[0]]]) { const q = pol(r, g); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(9 * k) + '" fill="' + c + '"/>'); }
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(10 * k) + '" fill="' + P.ink + '"/>');
    // right plot: s, p and degree against gamma
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 580 * k, h: 340 * k, xlim: [0, 180], ylim: [0, 1.05], k, xlabel: T.ang, ylabel: T.deg, ticks: { x: [0, 45, 90, 135, 180].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const cp = [], cd = []; for (let a = 0; a <= 180; a += 1) { cp.push([a, rayleighP(a)]); cd.push([a, rayleighDegree(a)]); }
    body.push('<g stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '">' + curve(cp, pl.tf, col[0], 4, k) + '</g>', curve(cd, pl.tf, P.main, 5, k));
    const [mx, my] = pl.tf([g, rayleighDegree(g)]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(1180, 255, T.deg + ' (—)', 26, P.main), txt(1180, 290, T.p + ' (- - -)', 26, col[0]));
    body.push(txt(110, 930, T.sunl, 30, P.extra), txt(110, 985, T.gam + ' = ' + fmt(o, g, 0) + '°   ' + T.degp + ' ' + fmt(o, 100 * rayleighDegree(g), 0) + ' %', 34, P.main), txt(110, 250, T.s + '  (—)', 26, col[1]));
    counts.gamma = g; counts.degree = rayleighDegree(g); counts.p = rayleighP(g);
  }

  function sky() {
    const h = o.h != null ? o.h : 30 + 30 * Math.sin(2 * Math.PI * s), C = [560 * k, 620 * k], S = 3.9 * k, sun = sunVec(h);
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(90 * S) + '" fill="' + P.accent + '" fill-opacity=".08" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    const img = (zeta, phi) => [C[0] + zeta * Math.sin(phi * D2R) * S, C[1] - zeta * Math.cos(phi * D2R) * S];
    // the ring of gamma = 90 degrees around the sun (a great circle): sample it
    const ring = []; for (let i = 0; i <= 360; i += 3) { const a = i * D2R, sv = sun, u = [1, 0, 0], v = [0, -sv[2], sv[1]], n = [0, 0, 0].map((_, j) => Math.cos(a) * u[j] + Math.sin(a) * v[j]); if (n[2] >= -1e-9) { const z = Math.acos(Math.max(-1, Math.min(1, n[2]))) / D2R, p = Math.atan2(n[0], n[1]) / D2R, q = img(z, p); ring.push([q[0], q[1]]); } else ring.push(null); }
    let d = '', pen = false; for (const q of ring) { if (!q) { pen = false; continue; } d += (pen ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); pen = true; }
    body.push('<path d="' + d + '" fill="none" stroke="' + P.extra + '" stroke-opacity=".7" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
    let nb = 0, maxP = 0;
    for (const zeta of [10, 20, 30, 40, 50, 60, 70, 80]) {
      const nphi = Math.max(6, Math.round(zeta * 0.45)); for (let j = 0; j < nphi; j++) {
        const phi = 360 * (j + 0.5) / nphi, n = viewDir(zeta, phi), g = scatterAngle(n, sun), Pd = rayleighDegree(g), ea = eAngleImage(zeta, phi, h), q = img(zeta, phi), L = 15 * Pd * k;
        if (Pd < 0.02) continue; nb++; maxP = Math.max(maxP, Pd);
        body.push('<path d="M' + r1(q[0] - Math.cos(ea) * L) + ' ' + r1(q[1] + Math.sin(ea) * L) + ' L' + r1(q[0] + Math.cos(ea) * L) + ' ' + r1(q[1] - Math.sin(ea) * L) + '" stroke="' + P.main + '" stroke-opacity="' + r1((0.25 + 0.75 * Pd) * 100) / 100 + '" stroke-width="' + r1(4.5 * k) + '" stroke-linecap="round"/>');
      }
    }
    // sun, antisolar point, zenith
    const sp = img(90 - h, 0), ap = img(90 - h, 180); body.push('<circle cx="' + r1(sp[0]) + '" cy="' + r1(sp[1]) + '" r="' + r1(14 * k) + '" fill="' + P.extra + '"/><circle cx="' + r1(ap[0]) + '" cy="' + r1(ap[1]) + '" r="' + r1(9 * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '"/><circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(5 * k) + '" fill="' + P.ink + '"/>');
    // the three neutral points as observed: about 20 degrees above the antisolar point (Arago), above the sun (Babinet) and below the sun (Brewster)
    const at = (zt, az) => (zt < 0 ? img(-zt, az + 180) : img(zt, az));
    for (const q of [at(90 - h - 20, 180), at(90 - h - 20, 0), at(90 - h + 20, 0)]) body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(10 * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(4 * k) + ' ' + r1(4 * k) + '"/>');
    body.push(txt(Math.round(sp[0] / k) + 22, Math.round(sp[1] / k) + 8, T.sun, 26, P.extra), txt(Math.round(ap[0] / k) + 18, Math.round(ap[1] / k) + 8, T.anti, 24, P.extra), txt(560 + 12, 620 + 30, T.zen, 22, P.ink));
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 580 * k, h: 340 * k, xlim: [0, 90], ylim: [0, 1.05], k, xlabel: T.hel, ylabel: T.zdeg, ticks: { x: [0, 30, 60, 90].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const cz = []; for (let e = 0; e <= 90; e += 1) cz.push([e, rayleighDegree(90 - e)]); body.push(curve(cz, pl.tf, P.main, 5, k));
    const [mx, my] = pl.tf([h, rayleighDegree(90 - h)]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(1180, 820, T.band + ' (- - -)', 26, P.extra), txt(110, 1035, T.elv + ' ' + fmt(o, h, 0) + '°  ·  ' + T.zp + ' ' + fmt(o, 100 * rayleighDegree(90 - h), 0) + ' %', 30, P.main), txt(1180, 860, '○ ' + T.neutral, 22, P.accent), txt(1180, 300, T.n, 24, P.ink));
    counts.h = h; counts.zenithDegree = rayleighDegree(90 - h); counts.bars = nb; counts.maxDegree = maxP;
  }

  function filter() {
    const h = o.h != null ? o.h : 30, alpha = o.alpha != null ? o.alpha : 180 * s, C = [560 * k, 620 * k], S = 3.9 * k, sun = sunVec(h);
    const img = (zeta, phi) => [C[0] + zeta * Math.sin(phi * D2R) * S, C[1] - zeta * Math.cos(phi * D2R) * S];
    // transmitted brightness of the sky through the filter: the s component is along the electric direction e, p perpendicular: delta = alpha - image angle of e
    const tr = (zeta, phi) => { const n = viewDir(zeta, phi), g = scatterAngle(n, sun), ea = eAngleImage(zeta, phi, h) / D2R; return { g, v: filtered(g, alpha - ea) / 2 }; };
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(91 * S) + '" fill="' + P.ink + '" fill-opacity=".06"/>');
    const cid = o.uid + 'cl'; body.push('<clipPath id="' + cid + '"><circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(90 * S) + '"/></clipPath><g clip-path="url(#' + cid + ')">');
    const dz = 5; for (let zeta = 2.5; zeta < 90; zeta += dz) { const nphi = Math.max(1, Math.round(2 * Math.PI * zeta / dz)); for (let j = 0; j < nphi; j++) {
      const phi = 360 * (j + 0.5) / nphi, v = tr(zeta, phi).v, a0 = (phi - 180 / nphi) * D2R, a1 = (phi + 180 / nphi) * D2R, r0 = (zeta - dz / 2) * S, r1_ = (zeta + dz / 2) * S, p = (r, a) => r1(C[0] + r * Math.sin(a)) + ' ' + r1(C[1] - r * Math.cos(a));
      body.push('<path d="M' + p(r0, a0) + ' L' + p(r1_, a0) + ' A' + r1(r1_) + ' ' + r1(r1_) + ' 0 0 1 ' + p(r1_, a1) + ' L' + p(r0, a1) + ' A' + r1(r0) + ' ' + r1(r0) + ' 0 0 0 ' + p(r0, a0) + 'Z" fill="' + P.accent + '" fill-opacity="' + r1(Math.min(1, v) * 0.95 * 1000) / 1000 + '" stroke="' + P.accent + '" stroke-opacity="' + r1(Math.min(1, v) * 0.95 * 1000) / 1000 + '" stroke-width="' + r1(0.8 * k) + '"/>');
    } }
    body.push('</g>');
    const sp = img(90 - h, 0); body.push('<circle cx="' + r1(sp[0]) + '" cy="' + r1(sp[1]) + '" r="' + r1(14 * k) + '" fill="' + P.extra + '"/><circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(90 * S) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    const fx = 1010 * k, fy = 300 * k, fr = 36 * k, ax = Math.cos(alpha * D2R), ay = -Math.sin(alpha * D2R);
    body.push('<circle cx="' + r1(fx) + '" cy="' + r1(fy) + '" r="' + r1(fr) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1(fx - ax * fr) + ' ' + r1(fy - ay * fr) + ' L' + r1(fx + ax * fr) + ' ' + r1(fy + ay * fr) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>');
    body.push(txt(950, 380, T.alpha + ' = ' + fmt(o, alpha, 0) + '°', 30, P.ink));
    // right: two sky points against the filter angle
    const A = [90 - h + 0, 0], pts = [[T.ptA, 60, 90, col[1]], [T.ptB, 90 - h - 20 > 0 ? 90 - h - 20 : 20, 0, col[0]]];   // A: choose a point 90 degrees from the sun; B: 20 degrees from the sun
    const pa = (() => { let best = null; for (let z = 5; z <= 85; z += 1) for (let ph = 0; ph < 360; ph += 2) { const g = scatterAngle(viewDir(z, ph), sun); if (!best || Math.abs(g - 90) < Math.abs(best.g - 90) - 1e-9 || (Math.abs(Math.abs(g - 90) - Math.abs(best.g - 90)) < 1e-9 && Math.abs(ph - 90) < Math.abs(best.ph - 90))) best = { z, ph, g }; } return best; })();
    const pb = (() => { let best = null; for (let z = 5; z <= 85; z += 1) for (let ph = 0; ph < 360; ph += 2) { const g = scatterAngle(viewDir(z, ph), sun); if (!best || Math.abs(g - 20) < Math.abs(best.g - 20) - 1e-9) best = { z, ph, g }; } return best; })();
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 580 * k, h: 340 * k, xlim: [0, 180], ylim: [0, 1.05], k, xlabel: T.alpha + ' (°)', ylabel: T.trans, ticks: { x: [0, 45, 90, 135, 180].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const val = {};
    for (const [name, p, c] of [['A', pa, col[1]], ['B', pb, col[0]]]) {
      const ea = eAngleImage(p.z, p.ph, h) / D2R, line = []; for (let al = 0; al <= 180; al += 2) line.push([al, filtered(p.g, al - ea) / 2]); body.push(curve(line, pl.tf, c, 5, k));
      const q = img(p.z, p.ph); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(11 * k) + '" fill="none" stroke="' + c + '" stroke-width="' + r1(4 * k) + '"/>');
      const [mx, my] = pl.tf([alpha, filtered(p.g, alpha - ea) / 2]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(9 * k) + '" fill="' + P.extra + '"/>'); val[name] = { g: p.g, v: filtered(p.g, alpha - ea) / 2, min: Math.min(...line.map((l) => l[1])), max: Math.max(...line.map((l) => l[1])) };
    }
    body.push(txt(1180, 255, T.ptA + ' (○)', 26, col[1]), txt(1180, 290, T.ptB + ' (○)', 26, col[0]), txt(110, 995, T.elv + ' ' + fmt(o, h, 0) + '°', 30, P.ink));
    counts.alpha = alpha; counts.h = h; counts.A = val.A; counts.B = val.B;
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'rayleigh': [4, 6, 8, 12],
  'sky': [0, 2, 4, 12],
  'filter': [0.0, 2.0, 4.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
