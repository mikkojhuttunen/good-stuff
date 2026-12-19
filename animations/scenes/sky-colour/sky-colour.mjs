import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// sky-colour: why the sky is blue and the sunset red, bench look, three clips (16 s each). Bench uses Kolumbus.
//   lambda    Sunlight scattered by particles much smaller than the wavelength goes as lambda^-p with p = 4 (Rayleigh). The exponent p sweeps 0 -> 4 -> 0: the scattered spectrum (filled with the colour of each wavelength)
//             and its colour next to the colour of sunlight. p = 4 is the blue sky, p = 0 (large drops, clouds) is white.
//   sunset    The sky from the horizon to the zenith, towards the sun and away from it, while the sun sets from 25 to -8 degrees and rises again. A single-scattering model of a spherical atmosphere (air, a little haze,
//             ozone). Right: the fraction of the sun's light that gets through the air at 450, 550 and 650 nm against the sun's elevation, and the colour of the sun itself: white, yellow, orange, red.
//   twilight  The colour of the zenith as the sun goes from +10 to -12 degrees, with the ozone layer and without it. Without ozone the twilight zenith stays grey; the Chappuis band of ozone absorbs yellow to red along the long
//             path through the layer, so the zenith turns deep blue. Below: the transmission of the ozone layer at the current path length.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/skycolour.mjs.
// Options: p (lambda), h (sunset, twilight: sun elevation, degrees), aerosol (optical depth at 550 nm), lang, text, style, palette, labels, transparent, font, titleFont.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { LAMBDAS, SUN0, skySpectrum, sunSpectrum, airMass, displayColour, chroma, linearRGB, luminance, wavelengthColour, adaptExposure, ozoneTau, ozonePath, rayleighTau } from '../../engine/physics/optics/skycolour.mjs';

export const DEFAULTS = { clip: 'lambda', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'scl', p: null, h: null, aerosol: 0.08 };
const DURS = { lambda: 16, sunset: 16, twilight: 16 };
const TXT = {
  en: {
    lambda: () => ['Why the sky is blue', 'Small particles scatter blue light much more than red: the scattered intensity goes as λ⁻⁴'],
    sunset: () => ['Why the sunset is red', 'The setting sun shines through a long stretch of air: blue is scattered out first, red is left'],
    twilight: () => ['The blue hour', 'After sunset the ozone layer absorbs yellow and red on the long path and leaves the zenith blue'],
    wl: 'wavelength (nm)', rel: 'intensity (relative)', sunlight: 'sunlight', scat: 'scattered light', sun: 'sunlight (—)', fac: 'factor (540/λ)^p (- - -)', pp: 'exponent p', sky: 'sky colour', sunc: 'sun colour',
    p4: 'air molecules: blue sky', p0: 'large drops and ice: white cloud', p13: 'haze: milky, whitish blue', toward: 'towards the sun', away: 'away from the sun', hel: 'sun elevation', am: 'air mass', pass: 'light that gets through the air', 
    trans: 'transmitted fraction', blue: '450 nm blue', green: '550 nm green', red: '650 nm red', zen: 'brightness at the zenith', day: 'daytime', gold: 'sun low: red sun', civil: 'civil twilight', naut: 'nautical twilight', below: 'sun below the horizon',
    withO: 'with the ozone layer', noO: 'without ozone', elev: 'sun elevation (degrees)', ozt: 'transmission of the ozone layer', path: 'path length through the layer', times: '× the vertical path', hue: 'the bars show the hue at constant brightness (the zenith gets about 10 times darker for every 3 degrees)', note: 'single scattering, haze τ = 0,08 (550 nm; blue hour 0,02), ozone 0,3 cm-atm; the brightness is partly adapted',
  },
  fi: {
    lambda: () => ['Miksi taivas on sininen', 'Pienet hiukkaset sirottavat sinistä paljon enemmän kuin punaista: sironnut valo on suoraan verrannollinen λ⁻⁴:ään'],
    sunset: () => ['Miksi auringonlasku on punainen', 'Laskeva aurinko paistaa pitkän ilmamatkan läpi: sininen sironnaan ensin pois, punainen jää'],
    twilight: () => ['Sininen hetki', 'Auringonlaskun jälkeen otsoni imee keltaista ja punaista pitkällä reitillä ja jättää zeniitin siniseksi'],
    wl: 'aallonpituus (nm)', rel: 'voimakkuus (suhteellinen)', sunlight: 'auringonvalo', scat: 'sironnut valo', sun: 'auringonvalo (—)', fac: 'tekijä (540/λ)^p (- - -)', pp: 'eksponentti p', sky: 'taivaan väri', sunc: 'auringon väri',
    p4: 'ilman molekyylit: sininen taivas', p0: 'suuret pisarat ja jää: valkoinen pilvi', p13: 'utu: maitoinen, vaalea sininen', toward: 'kohti aurinkoa', away: 'poispäin auringosta', hel: 'auringon korkeus', am: 'ilmamassa', pass: 'ilman läpi päässyt valo',
    trans: 'läpäissyt osuus', blue: '450 nm sininen', green: '550 nm vihreä', red: '650 nm punainen', zen: 'kirkkaus zeniitissä', day: 'päivä', gold: 'aurinko matalalla: punainen aurinko', civil: 'porvarillinen hämärä', naut: 'merenkulun hämärä', below: 'aurinko horisontin alla',
    withO: 'otsonikerroksen kanssa', noO: 'ilman otsonia', elev: 'auringon korkeus (astetta)', ozt: 'otsonikerroksen läpäisy', path: 'matka kerroksen läpi', times: '× pystysuora matka', hue: 'palkit näyttävät sävyn vakiokirkkaudella (zeniitti tummuu noin 10-kertaisesti 3 asteen välein)', note: 'yksittäissironta, utu τ = 0,08 (550 nm), otsoni 0,3 cm-atm; kirkkaus on osin sopeutettu',
  },
};
export const CLIPS = { lambda: { clip: 'lambda' }, sunset: { clip: 'sunset' }, twilight: { clip: 'twilight' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'lambda'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const SUNN = SUN0.map((v) => v / SUN0[LAMBDAS.indexOf(540)] ), lamIdx = (nm) => LAMBDAS.indexOf(nm);
// sun elevation with phase names
export const phaseOf = (h) => (h > 6 ? 'day' : h > 0 ? 'gold' : h > -6 ? 'civil' : h > -12 ? 'naut' : 'below');

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'lambda', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, swing = (1 - Math.cos(2 * Math.PI * s)) / 2, ao = { aerosol: o.aerosol };
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const rect = (x, y, w, h, fill, extra = '') => '<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k + 0.5) + '" height="' + r1(h * k + 0.5) + '" fill="' + fill + '"' + extra + '/>';
  if (clip === 'lambda') lambda(); else if (clip === 'sunset') sunset(); else twilight();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function lambda() {
    const p = o.p != null ? o.p : 4 * swing, X0 = 160, Y0 = 400, PW = 940, PH = 380;
    const pl = plot(P, o, { x: X0 * k, y: Y0 * k, w: PW * k, h: PH * k, xlim: [400, 700], ylim: [0, 4], k, xlabel: T.wl, ylabel: T.rel, ticks: { x: [400, 500, 600, 700].map((v) => [v, String(v)]), y: [0, 1, 2, 3, 4].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    const fac = (nm) => (540 / nm) ** p, spec = LAMBDAS.map((nm, i) => SUN0[i] * fac(nm));
    // the scattered spectrum filled with the colour of each wavelength (thin bars, 4 nm)
    for (let nm = 400; nm < 700; nm += 4) { const i = (nm - 400) / 20, i0 = Math.floor(i), f = i - i0, v = SUNN[i0] * (1 - f) + SUNN[Math.min(15, i0 + 1)] * f, y = Math.min(4, v * fac(nm + 2)), a = pl.tf([nm, y]), b = pl.tf([nm + 4, 0]); body.push('<rect x="' + r1(a[0]) + '" y="' + r1(a[1]) + '" width="' + r1(b[0] - a[0] + 0.6) + '" height="' + r1(b[1] - a[1]) + '" fill="' + wavelengthColour(nm + 2) + '" fill-opacity=".85"/>'); }
    const cs = [], cf = [], cp = []; for (let nm = 400; nm <= 700; nm += 5) { const i = (nm - 400) / 20, i0 = Math.min(14, Math.floor(i)), f = i - i0, v = SUNN[i0] * (1 - f) + SUNN[i0 + 1] * f; cs.push([nm, v]); cf.push([nm, Math.min(4, fac(nm))]); cp.push([nm, Math.min(4, v * fac(nm))]); }
    body.push(curve(cs, pl.tf, P.ink, 4, k), '<g stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '">' + curve(cf, pl.tf, P.accent, 4, k) + '</g>', curve(cp, pl.tf, P.main, 5.5, k));
    // swatches: sunlight and scattered light
    const sunHex = chroma(SUN0), scatHex = chroma(spec);
    body.push('<circle cx="' + r1(1400 * k) + '" cy="' + r1(570 * k) + '" r="' + r1(110 * k) + '" fill="' + sunHex + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/><circle cx="' + r1(1650 * k) + '" cy="' + r1(570 * k) + '" r="' + r1(110 * k) + '" fill="' + scatHex + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    body.push(txt(1300, 750, T.sunlight, 28, P.ink), txt(1535, 750, T.scat, 28, P.ink), txt(1300, 330, T.sun, 26, P.ink), txt(1300, 365, T.fac, 26, P.accent), txt(1300, 400, T.scat + ' (—)', 26, P.main));
    body.push(txt(160, 940, T.pp + ' = ' + fmt(o, p, 1) + (Math.abs(p - 4) < 0.15 ? '   ' + T.p4 : Math.abs(p) < 0.15 ? '   ' + T.p0 : Math.abs(p - 1.3) < 0.15 ? '   ' + T.p13 : ''), 34, P.main));
    const [r, g, b] = linearRGB(spec); counts.p = p; counts.blueOverRed = r > 0 ? b / r : 0; counts.sun = sunHex; counts.scattered = scatHex;
  }

  function sunset() {
    const h = o.h != null ? o.h : 8.5 + 16.5 * Math.cos(2 * Math.PI * s), sx = [120, 500], SW = 320, Y0 = 300, SH = 560, rows = 50, rh = SH / rows;
    const Lz = luminance(skySpectrum(90, 1, h, ao)); let nPix = 0;
    [1, -1].forEach((side, si) => {
      for (let r = 0; r < rows; r++) {
        const e = 90 * (r + 0.5) / rows, spec = skySpectrum(e, side, h, ao), Y = luminance(spec), hex = displayColour(spec, adaptExposure(Math.max(Lz, 1e-7) * 0.5 + Y * 0.5)); nPix++;
        body.push(rect(sx[si], Y0 + SH - (r + 1) * rh, SW, rh, hex));
      }
      body.push(rect(sx[si], Y0 + SH, SW, 36, P.ink, ' fill-opacity=".75"'));
    });
    // the sun disc (towards-the-sun strip) at its elevation, only above the horizon
    const sunY = Y0 + SH - (h / 90) * SH; if (h > -0.5) body.push('<circle cx="' + r1((sx[0] + SW / 2) * k) + '" cy="' + r1(Math.min(sunY, Y0 + SH) * k) + '" r="' + r1(16 * k) + '" fill="' + chroma(sunSpectrum(Math.max(h, 0), ao)) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(2.5 * k) + '"/>');
    body.push(txt(sx[0], Y0 - 20, T.toward, 28, P.ink), txt(sx[1], Y0 - 20, T.away, 28, P.ink));
    // right: transmitted fractions against elevation
    const pl = plot(P, o, { x: 980 * k, y: 330 * k, w: 760 * k, h: 340 * k, xlim: [0, 30], ylim: [0, 1], k, xlabel: T.hel + ' (°)', ylabel: T.trans, ticks: { x: [0, 10, 20, 30].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const colr = { 450: '#1F5F99', 550: '#2E8B3A', 650: P.main }; const i450 = lamIdx(440), i550 = lamIdx(540), i650 = lamIdx(640);
    const tr = (idx, hh) => { const sp = sunSpectrum(Math.max(hh, 0.0), ao); return sp[idx] / SUN0[idx]; };
    for (const [nm, idx] of [[450, i450], [550, i550], [650, i650]]) { const c = []; for (let hh = 0.2; hh <= 30; hh += 0.6) c.push([hh, tr(idx, hh)]); body.push(curve(c, pl.tf, colr[nm], 5, k)); const q = pl.tf([Math.max(h, 0.2), tr(idx, Math.max(h, 0.2))]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(9 * k) + '" fill="' + colr[nm] + '"/>'); }
    // colour bar of the sun against elevation, marker
    for (let hh = 0; hh < 30; hh += 0.5) { const a = pl.tf([hh, 0]), b = pl.tf([hh + 0.5, 0]); body.push('<rect x="' + r1(a[0]) + '" y="' + r1(720 * k) + '" width="' + r1(b[0] - a[0] + 0.6) + '" height="' + r1(46 * k) + '" fill="' + chroma(sunSpectrum(hh + 0.25, ao)) + '"/>'); }
    const mx = pl.tf([Math.max(0, Math.min(30, h)), 0])[0]; body.push('<path d="M' + r1(mx) + ' ' + r1(330 * k) + ' V' + r1(776 * k) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    body.push(txt(980, 810, T.sunc, 26, P.ink), txt(980, 255, T.blue, 26, colr[450]), txt(1250, 255, T.green, 26, colr[550]), txt(1520, 255, T.red, 26, colr[650]));
    const m = h > 0 ? airMass(h) : airMass(0.0), phase = phaseOf(h), sunHex = chroma(sunSpectrum(Math.max(h, 0), ao));
    body.push(txt(120, 960, T.hel + ' ' + fmt(o, h, 0) + '°  –  ' + (h > 0 ? T.am + ' ' + fmt(o, m, 1) + '  –  ' : '') + T[phase], 32, P.main), txt(120, 1020, T.note, 22, P.ink));
    counts.h = h; counts.airMass = m; counts.sunHex = sunHex; counts.pixels = nPix; counts.phase = phase;
  }

  function twilight() {
    const h = o.h != null ? o.h : 0.5 + 9.5 * Math.cos(2 * Math.PI * s), X0 = 160, ao = { aerosol: Math.min(o.aerosol, 0.02) }, BW = 1560, cols = 78, cw = BW / cols, hs = (i) => 10 - 19 * (i + 0.5) / cols;
    let b0 = 0, b1 = 0;
    for (const [row, y0, withO] of [[0, 300, true], [1, 450, false]]) {
      for (let i = 0; i < cols; i++) { const hh = hs(i), sp = skySpectrum(90, 1, hh, { ...ao, ozone: withO }); body.push(rect(X0 + i * cw, y0, cw, 110, displayColour(sp, 0.8 / Math.max(luminance(sp), 1e-12)))); }
      const sp = skySpectrum(90, 1, h, { ...ao, ozone: withO }), [r, g, b] = linearRGB(sp); if (row === 0) b0 = r > 0 ? b / r : 0; else b1 = r > 0 ? b / r : 0;
    }
    const mx = X0 + BW * (10 - h) / 19; body.push('<path d="M' + r1(mx * k) + ' ' + r1(270 * k) + ' V' + r1(590 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>');
    body.push(txt(X0, 285, T.withO, 28, P.accent), txt(X0, 435, T.noO, 28, P.main));
    // elevation axis labels
    for (const v of [10, 5, 0, -5]) { const x = X0 + BW * (10 - v) / 19; body.push('<path d="M' + r1(x * k) + ' ' + r1(570 * k) + ' V' + r1(582 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(2.5 * k) + '"/>', txt(x - 14, 625, String(v), 26, P.ink)); }
    body.push(txt(X0 + BW / 2 - 140, 665, T.elev, 28, P.ink));
    // ozone transmission at the current path
    const F = Math.min(40, ozonePath(Math.max(h, -9))), pl = plot(P, o, { x: 160 * k, y: 735 * k, w: 760 * k, h: 190 * k, xlim: [400, 700], ylim: [0, 1], k, xlabel: T.wl, ylabel: T.ozt, ticks: { x: [400, 500, 600, 700].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); for (let nm = 400; nm < 700; nm += 4) { const y = Math.exp(-ozoneTau(nm + 2) * F), a = pl.tf([nm, y]), b = pl.tf([nm + 4, 0]); body.push('<rect x="' + r1(a[0]) + '" y="' + r1(a[1]) + '" width="' + r1(b[0] - a[0] + 0.6) + '" height="' + r1(b[1] - a[1]) + '" fill="' + wavelengthColour(nm + 2) + '" fill-opacity=".85"/>'); }
    const cz = []; for (let nm = 400; nm <= 700; nm += 5) cz.push([nm, Math.exp(-ozoneTau(nm) * F)]); body.push(curve(cz, pl.tf, P.ink, 4, k));
    body.push(txt(1020, 780, T.path + ': ' + fmt(o, F, 1) + ' ' + T.times, 28, P.ink), txt(1020, 830, T.hel + ' ' + fmt(o, h, 1) + '°  –  ' + T[phaseOf(h)], 30, P.main), txt(1020, 880, T.zen + ' (log): ' + fmt(o, Math.log10(Math.max(luminance(skySpectrum(90, 1, h, ao)), 1e-12) / 0.013), 1), 28, P.ink), txt(160, 1062, T.hue, 22, P.ink));
    counts.h = h; counts.blueOverRedOzone = b0; counts.blueOverRedNoOzone = b1; counts.ozonePath = F;
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'lambda': [0.0, 2.0, 4.0, 8.0],
  'sunset': [0.0, 2.0, 4.0, 8.0],
  'twilight': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
