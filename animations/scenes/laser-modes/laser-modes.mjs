import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// laser-modes.mjs: standing vs travelling waves, spatial hole burning, several longitudinal modes.
// Contract: export CLIPS, DEFAULTS, duration(o), frame(o) -> { svg, counts, box, dur }.
//
// FIELDS (display units; z along the cavity, 0..L)
//   Linear (standing-wave) cavity, mode q: E_q = A_q sin(k_q z) cos(w_q t + phi_q), k_q = q pi / L,
//     w_q = 2 pi q df with df = v / 2L (free spectral range). sin(kz)cos(wt) = 1/2[sin(kz - wt) + sin(kz + wt)]:
//     two counter-propagating waves; intensity ~ sin^2(k z): nodes and antinodes fixed in space.
//   Ring cavity (with an optical diode: one direction only), mode q: E_q = A_q sin(2 pi q (s - v t) / P),
//     s along the loop of length P, df = v / P; intensity uniform along the loop.
//   Several modes: total field = sum of modes; output field at the output mirror
//     E_out ~ sum (-1)^q A_q exp(i (w_q t + phi_q)); its |.|^2 beats with period 1/df = one round trip.
//     Random phases: noisy beating. Equal phases (mode locking): one short pulse per round trip.
//
// GAIN WITH SPATIAL HOLE BURNING (homogeneously broadened medium in 0.35 L .. 0.65 L, 7 modes q0-3..q0+3)
//   local gain:  dg(z)/dt = r_g [ (g0 - g) - g sum_q I_q S_q(z) ],   S_q = 2 sin^2(k_q z) (linear), 1 (ring)
//   modal gain:  G_q = L_q <g S_q>_medium,   L_q = 1 / (1 + ((q - q0)/w)^2)  (gain line shape)
//   mode power:  dI_q/dt = r_I [ (G_q - kappa) I_q + beta L_q ],   kappa = 1
//   The lasing mode burns gain at its antinodes only; at its nodes the gain stays high and a
//   neighbouring mode, whose antinodes sit there (in the cavity middle q and q+1 are a quarter period
//   apart), reaches threshold too. In a ring every mode sees the same uniformly saturated gain,
//   so only the mode nearest the gain peak lases (homogeneous mode competition).
//
// DISPLAY CHOICES (what is exaggerated or left out)
// - Speed rule: the waves move at v = 240 px/s (cavity 1200 px: round trip 10 s; optical frequency
//   shown at ~1.5 Hz, i.e. ~10^14 times slower). Build-up and gain dynamics are shown on a different,
//   much faster scale (seconds instead of ~10^4 round trips): two clocks, said on screen.
// - Only q ~ 15 half-wavelengths fit in the cavity (real: ~10^6), so mode spacing / frequency = 1/15.
// - Modes are drawn in separate rows for clarity; they occupy the same space.
// - No gain diffusion (it washes the holes out), no inhomogeneous broadening, one transverse mode,
//   interference between different modes in the gain averaged out (fast beating).
import { anchoredLabel, BASE, r1, clamp01, seg, lerp, eio, rng, palette, style, glowPath, glowDot, words, svgDoc, poly } from '../../engine/core.mjs';

export const DEFAULTS = {
  ...BASE, clip: 'standing-vs-travelling',
  v: 240,              // px/s wave speed (speed rule: <= ~650 px/s)
  q0: 15,              // half-wavelengths in the linear cavity at the gain peak
  width: 1920, height: 1080,
  gainW: 3,            // gain line half width, in modes
  g0From: 0.6, g0To: 3, // pump ramp (kappa = 1)
  rI: 6, rG: 1.5, beta: 1e-4,
  nModes: 3, locked: false, seed: 11,
};

const TXT = {
  en: {
    'standing-vs-travelling': ['Standing wave vs. travelling wave', 'two mirrors: waves both ways → fixed nodes · ring: one way → even intensity'],
    'hole-burning': ['Spatial hole burning', 'the lasing mode uses gain only at its antinodes · a neighbour lases in the holes between'],
    'ring-no-holes': ['Ring cavity: no hole burning', 'a travelling wave saturates the gain evenly → one mode wins'],
    'several-modes': ['Several longitudinal modes', 'random phases: the output beats and fluctuates'],
    'mode-locked': ['Locked phases: mode locking', 'equal phases: the modes add up to one pulse per round trip'],
    right: '→ wave', left: '← wave', sum: 'sum: standing wave', ring: 'ring: travelling wave', intensity: 'intensity',
    node: 'nodes', even: 'even', gainz: 'gain along the medium', nolight: 'no light', modes: 'modes', gain: 'gain', loss: 'loss',
    power: 'power per mode', pump: 'pump', out: 'output power', time: 'time →', clocks: 'gain build-up shown much faster than the wave',
    diode: 'one way', field: 'total field', medium: 'gain medium',
  },
  fi: {
    'standing-vs-travelling': ['Seisova vs. etenevä aalto', 'kaksi peiliä: aallot molempiin suuntiin → kiinteät solmut · rengas: yhteen suuntaan → tasainen intensiteetti'],
    'hole-burning': ['Spatiaalinen reikien poltto', 'laseroiva moodi kuluttaa vahvistusta vain kupuistaan · naapuri laseroi väliin jääneissä rei\'issä'],
    'ring-no-holes': ['Rengasresonaattori: ei reikien polttoa', 'etenevä aalto kyllästää vahvistuksen tasaisesti → yksi moodi voittaa'],
    'several-modes': ['Useita pitkittäismoodeja', 'satunnaiset vaiheet: ulostulo huojuu ja vaihtelee'],
    'mode-locked': ['Lukitut vaiheet: moodilukitus', 'samat vaiheet: moodit summautuvat yhdeksi pulssiksi kierrosta kohti'],
    right: '→ aalto', left: '← aalto', sum: 'summa: seisova aalto', ring: 'rengas: etenevä aalto', intensity: 'intensiteetti',
    node: 'solmut', even: 'tasainen', gainz: 'vahvistus aineen sisällä', nolight: 'ilman valoa', modes: 'moodit', gain: 'vahvistus', loss: 'häviöt',
    power: 'moodin teho', pump: 'pumppaus', out: 'lähtöteho', time: 'aika →', clocks: 'vahvistuksen kehitys näytetty paljon aaltoa nopeammin',
    diode: 'yksisuuntainen', field: 'kokonaiskenttä', medium: 'vahvistava aine',
  },
};

export const CLIPS = {
  'standing-vs-travelling': { clip: 'standing-vs-travelling' },
  'hole-burning': { clip: 'hole-burning' },
  'ring-no-holes': { clip: 'ring-no-holes' },
  'several-modes': { clip: 'several-modes', nModes: 3, locked: false },
  'mode-locked': { clip: 'mode-locked', nModes: 7, locked: true },
};

export function duration(o) {
  o = { ...DEFAULTS, ...o };
  const rt = 2 * 1200 / o.v;   // round trip of the linear cavity (10 s at 240 px/s)
  return { 'standing-vs-travelling': rt / o.q0 * 6, 'hole-burning': 14, 'ring-no-holes': 14, 'several-modes': rt, 'mode-locked': rt }[o.clip] || 10;
}

// ---------- helpers ----------
const TAU = 2 * Math.PI;

const line = (P, x1, y1, x2, y2, col, w, op = 1, dash) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + col + '" stroke-width="' + r1(w) + '"' + (op < 1 ? ' stroke-opacity="' + r1(op) + '"' : '') + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' stroke-linecap="round"/>';
function mirrorV(P, x, yc, h, k, out = false, bulge = 1) {
  return '<path d="M' + r1(x) + ' ' + r1(yc - h) + 'Q' + r1(x - bulge * 30 * k) + ' ' + r1(yc) + ' ' + r1(x) + ' ' + r1(yc + h) + '" fill="none" stroke="' + P.ink + '" stroke-opacity="' + (out ? '.55' : '1') + '" stroke-width="' + r1((out ? 7 : 11) * k) + '" stroke-linecap="round"/>';
}
// Linear cavity standing-wave field of mode q at row y: E = A sin(k z) cos(w t + phi)
function standingD(x0, L, y, A, q, w, phi, n = 241) {
  return (tt) => poly(Array.from({ length: n }, (_, i) => { const z = i / (n - 1); return [x0 + L * z, y - A * Math.sin(q * Math.PI * z) * Math.cos(w * tt + phi)]; }));
}
function travellingD(x0, L, y, A, q, v, dir, n = 241) {   // sin(k(z - dir v t)) with k = q pi / L
  return (tt) => poly(Array.from({ length: n }, (_, i) => { const z = i / (n - 1); return [x0 + L * z, y - A * Math.sin(q * Math.PI * (L * z - dir * v * tt) / L)]; }));
}
// Ring: rectangle loop, clockwise from the top-left corner. Returns geometry + travelling-wave paths.
function ringGeom(x0, y0, W, H) {
  const P = 2 * (W + H);
  const at = (s) => {   // position and inward normal
    s = ((s % P) + P) % P;
    if (s < W) return [x0 + s, y0, 0, 1];
    if (s < W + H) return [x0 + W, y0 + (s - W), -1, 0];
    if (s < 2 * W + H) return [x0 + W - (s - W - H), y0 + H, 0, -1];
    return [x0, y0 + H - (s - 2 * W - H), 1, 0];
  };
  return { x0, y0, W, H, P, at };
}
function ringWaveDs(R, A, q, v, tt, inset = 0, gap = 16) {
  const out = [], sides = [[0, R.W], [R.W, R.W + R.H], [R.W + R.H, 2 * R.W + R.H], [2 * R.W + R.H, R.P]];
  for (const [a, b] of sides) {
    const pts = [], n = Math.max(8, Math.round((b - a) / 5));
    for (let i = 0; i <= n; i++) {
      const s = a + gap + (b - a - 2 * gap) * i / n, [x, y, nx, ny] = R.at(s), e = A * Math.sin(TAU * q * (s - v * tt) / R.P);
      pts.push([x + nx * (inset - e), y + ny * (inset - e)]);
    }
    out.push(poly(pts));
  }
  return out.join('');
}
function ringMirrors(P, R, k) {
  const m = 26 * k, out = [];
  const corners = [[R.x0, R.y0, 1, 1], [R.x0 + R.W, R.y0, -1, 1], [R.x0 + R.W, R.y0 + R.H, -1, -1], [R.x0, R.y0 + R.H, 1, -1]];
  corners.forEach(([x, y, sx, sy], i) => {   // 45-degree mirrors just outside each corner
    const cx = x - sx * 12 * k, cy = y - sy * 12 * k;
    out.push(line(P, cx - m * 0.7, cy + sx * sy * m * 0.7, cx + m * 0.7, cy - sx * sy * m * 0.7, P.ink, (i === 1 ? 7 : 10) * k, i === 1 ? 0.55 : 1));
  });
  return out.join('');
}
function diode(P, o, x, y, k, label) {   // optical diode (isolator): a box with an arrow
  return '<rect x="' + r1(x - 34 * k) + '" y="' + r1(y - 22 * k) + '" width="' + r1(68 * k) + '" height="' + r1(44 * k) + '" rx="' + r1(6 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>' +
    '<path d="M' + r1(x - 18 * k) + ' ' + r1(y) + 'L' + r1(x + 14 * k) + ' ' + r1(y) + 'M' + r1(x + 4 * k) + ' ' + r1(y - 10 * k) + 'L' + r1(x + 16 * k) + ' ' + r1(y) + 'L' + r1(x + 4 * k) + ' ' + r1(y + 10 * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    anchoredLabel(P, o, x, y - 34 * k, label, 22, P.ink, 'middle', 0.8);
}
// Intensity strip: stripes with opacity ~ intensity (sampled)
function strip(P, x0, w, y, h, f, col, n = 160) {
  const out = [], dw = w / n;
  for (let i = 0; i < n; i++) { const v = clamp01(f((i + 0.5) / n)); if (v > 0.02) out.push('<rect x="' + r1(x0 + i * dw) + '" y="' + r1(y) + '" width="' + r1(dw + 0.6) + '" height="' + r1(h) + '" fill="' + col + '" fill-opacity="' + r1(v) + '"/>'); }
  return '<rect x="' + r1(x0) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="1.5"/>' + out.join('');
}

// ---------- spatial hole burning simulation (cached; frames stay pure) ----------
const CACHE = new Map();
function shb(o, ring) {
  const key = [ring, o.q0, o.gainW, o.g0From, o.g0To, o.rI, o.rG, o.beta].join('|');
  if (CACHE.has(key)) return CACHE.get(key);
  const a = 0.35, b = 0.65, N = 240, M = 7, qs = Array.from({ length: M }, (_, i) => o.q0 - 3 + i), Lq = qs.map((q) => 1 / (1 + ((q - o.q0) / o.gainW) ** 2));
  const z = Array.from({ length: N }, (_, i) => a + (b - a) * (i + 0.5) / N), S = qs.map((q) => z.map((zz) => (ring ? 1 : 2 * Math.sin(q * Math.PI * zz) ** 2)));
  const dt = 0.002, every = 20, T = 14.2, snaps = [], pumpAt = (t) => lerp(o.g0From, o.g0To, seg(t, 0.5, 10));
  let g = z.map(() => pumpAt(0)), I = qs.map(() => 0), G = qs.map(() => 0);
  for (let s = 0, t = 0; t <= T; s++, t = s * dt) {
    const g0 = pumpAt(t);
    G = qs.map((_, m) => { let acc = 0; for (let i = 0; i < N; i++) acc += g[i] * S[m][i]; return Lq[m] * acc / N; });
    if (s % every === 0) snaps.push({ t, g0, I: I.slice(), G: G.slice(), g: g.filter((_, i) => i % 2 === 0) });
    I = I.map((x, m) => Math.max(0, x + dt * o.rI * ((G[m] - 1) * x + o.beta * Lq[m])));
    g = g.map((gg, i) => { let tot = 0; for (let m = 0; m < M; m++) tot += I[m] * S[m][i]; return gg + dt * o.rG * ((g0 - gg) - gg * tot); });
  }
  const res = { qs, Lq, at: (t) => snaps[Math.max(0, Math.min(snaps.length - 1, Math.round(t / (dt * every))))] };
  if (CACHE.size > 20) CACHE.clear(); CACHE.set(key, res); return res;
}

// Panels shared by the hole-burning and ring clips
function gainPanel(P, o, st, T, sim, snap, x0, y0, w, h, k, ring) {
  const out = [], gmax = o.g0To * 1.1, Y = (g) => y0 + h - h * g / gmax, n = snap.g.length;
  out.push('<rect x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(2 * k) + '"/>');
  const pts = snap.g.map((g, i) => [x0 + w * (i + 0.5) / n, Y(g)]);
  out.push('<path d="' + poly([[x0, y0 + h], ...pts, [x0 + w, y0 + h]]) + 'Z" fill="' + P.extra + '" fill-opacity=".28"/>');
  out.push(glowPath({ ...st, trails: 0, strobe: 0, envelope: false }, P, () => poly(pts), 0, k * 0.8, { color: P.extra }));
  out.push(line(P, x0, Y(snap.g0), x0 + w, Y(snap.g0), P.extra, 2.5 * k, 0.6, r1(10 * k) + ' ' + r1(8 * k)));
  out.push(anchoredLabel(P, o, x0 + w - 8 * k, Y(snap.g0) - 10 * k, T.nolight, 22, P.extra, 'end', 0.8));
  // intensity pattern of each lasing mode (thin), q0 in main, the others in accent
  const Imax = Math.max(...snap.I, 0.05);
  sim.qs.forEach((q, m) => {
    const f = clamp01(snap.I[m] / Imax); if (snap.I[m] < 0.01) return;
    const col = q === o.q0 ? P.main : P.accent, ip = [];
    for (let i = 0; i <= 200; i++) { const zz = 0.35 + 0.3 * i / 200, s = ring ? 1 : 2 * Math.sin(q * Math.PI * zz) ** 2; ip.push([x0 + w * i / 200, y0 + h - h * 0.45 * s * f]); }
    out.push('<path d="' + poly(ip) + '" fill="none" stroke="' + col + '" stroke-opacity="' + r1(0.35 + 0.5 * f) + '" stroke-width="' + r1(2.5 * k) + '"/>');
  });
  out.push(anchoredLabel(P, o, x0, y0 - 14 * k, T.gainz, 28, P.extra));
  return out.join('');
}
function spectrumPanel(P, o, st, T, sim, snap, x0, y0, w, h, k) {
  const out = [], M = sim.qs.length, gmax = o.g0To * 1.1, Y = (g) => y0 + h - h * g / gmax, X = (m) => x0 + w * (m + 0.5) / M;
  out.push(line(P, x0, y0 + h, x0 + w, y0 + h, P.ink, 2.5 * k, 0.7));
  const cur = []; for (let i = 0; i <= 80; i++) { const m = -0.5 + M * i / 80, q = o.q0 - 3 + m; cur.push([x0 + w * (m + 0.5) / M, Y(snap.g0 / (1 + ((q - o.q0) / o.gainW) ** 2))]); }
  out.push('<path d="' + poly(cur) + '" fill="none" stroke="' + P.extra + '" stroke-opacity=".55" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(6 * k) + '"/>');
  out.push(line(P, x0, Y(1), x0 + w, Y(1), P.ink, 3 * k));
  out.push(anchoredLabel(P, o, x0 + w + 8 * k, Y(1) + 8 * k, T.loss, 24, P.ink));
  // power bars under the axis, modal gain dots on top
  const Imax = Math.max(o.g0To / 1 - 1, 0.5), bh = 120 * k;
  sim.qs.forEach((q, m) => {
    const x = X(m), col = q === o.q0 ? P.main : P.accent, Iv = snap.I[m];
    out.push(line(P, x, y0 + h, x, y0 + h + 8 * k, P.ink, 2 * k, 0.6));
    if (Iv > 0.004) out.push('<rect x="' + r1(x - 14 * k) + '" y="' + r1(y0 + h + 14 * k) + '" width="' + r1(28 * k) + '" height="' + r1(bh * clamp01(Iv / Imax)) + '" fill="' + col + '" fill-opacity=".9"/>');
    out.push(glowDot(st, P, x, Y(snap.G[m]), 8 * k, P.extra, 1));
  });
  out.push(anchoredLabel(P, o, x0, y0 - 14 * k, T.gain + ' · ' + T.modes, 28, P.extra));
  out.push(anchoredLabel(P, o, x0 - 12 * k, y0 + h + 40 * k, T.power, 22, P.main, 'end', 0.9));
  out.push(anchoredLabel(P, o, x0 + w, y0 + 20 * k, T.pump + ' ' + snap.g0.toFixed(1), 24, P.extra, 'end', 0.85));
  return out.join('');
}

// ---------- frame ----------
function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o);
  const W = o.width, k = W / 1920, t = o.t, T = TXT[o.lang] || TXT.en, dur = duration(o), body = [], counts = {};
  const L = 1200 * k, x0 = 360 * k, v = o.v * k, df = v / (2 * L), wq = (q) => TAU * q * df;

  if (o.clip === 'standing-vs-travelling') {
    const q = o.q0, A = 30 * k, yR = 290 * k, yL = 350 * k, yS = 435 * k, w = wq(q);
    body.push(mirrorV(P, x0 - 14 * k, 375 * k, 130 * k, k), mirrorV(P, x0 + L + 14 * k, 375 * k, 130 * k, k, false, -1));
    const sub = { ...st, trails: Math.min(st.trails, 1), strobe: 0, envelope: false };
    body.push('<g opacity=".55">' + glowPath(sub, P, travellingD(x0, L, yR, A * 0.75, q, v, 1), t, k * 0.7) + glowPath(sub, P, travellingD(x0, L, yL, A * 0.75, q, v, -1), t, k * 0.7) + '</g>');
    body.push(glowPath(st, P, standingD(x0, L, yS, A * 1.5, q, w, 0), t, k, { envelope: [standingD(x0, L, yS, A * 1.5, q, 0, 0)(0), standingD(x0, L, yS, -A * 1.5, q, 0, 0)(0)], strobeD: (j, J) => standingD(x0, L, yS, A * 1.5, q, w, 0)(t - j / J / (w / TAU)) }));
    if (st.markers) for (let n = 1; n < q; n++) body.push(glowDot(st, P, x0 + L * n / q, yS, 7 * k, P.accent));
    body.push(strip(P, x0, L, 525 * k, 24 * k, (z) => Math.sin(q * Math.PI * z) ** 2, P.main));
    body.push(anchoredLabel(P, o, x0 - 40 * k, yR + 10 * k, T.right, 26, P.ink, 'end', 0.8), anchoredLabel(P, o, x0 - 40 * k, yL + 10 * k, T.left, 26, P.ink, 'end', 0.8));
    body.push(anchoredLabel(P, o, x0 - 40 * k, yS + 10 * k, T.sum, 26, P.main, 'end'), anchoredLabel(P, o, x0 - 40 * k, 545 * k, T.intensity, 24, P.ink, 'end', 0.8));
    // ring: P = 2L so its mode spacing matches; the wave goes round one way only
    const R = ringGeom(x0 + 100 * k, 680 * k, 1000 * k, 200 * k);
    body.push(ringMirrors(P, R, k));
    body.push(glowPath(st, P, (tt) => ringWaveDs(R, A, q, v, tt), t, k, { strobeD: (j, J) => ringWaveDs(R, A, q, v, t - j / J * R.P / q / v) }));
    body.push(diode(P, o, R.x0 + R.W / 2, R.y0, k, T.diode));
    body.push(strip(P, R.x0, R.W, 945 * k, 24 * k, () => 0.55, P.main));
    body.push(anchoredLabel(P, o, R.x0 - 40 * k, R.y0 + R.H / 2 + 10 * k, T.ring, 26, P.main, 'end'), anchoredLabel(P, o, R.x0 - 20 * k, 965 * k, T.intensity, 24, P.ink, 'end', 0.8));
    body.push(anchoredLabel(P, o, R.x0 + R.W + 20 * k, 965 * k, T.even, 24, P.main, 'start', 0.9), anchoredLabel(P, o, x0 + L + 40 * k, 545 * k, T.node, 24, P.accent, 'start', 0.9));
    Object.assign(counts, { q, periods: r1(dur * w / TAU) });
  } else if (o.clip === 'hole-burning' || o.clip === 'ring-no-holes') {
    const ring = o.clip === 'ring-no-holes', sim = shb(o, ring), snap = sim.at(t), Iref = Math.max(o.g0To - 1, 0.5), A = 30 * k;
    const lasing = sim.qs.map((q, m) => [q, m, snap.I[m]]).filter(([, , I]) => I > 0.004);
    let mx0, mx1, my;   // gain medium box (for the zoom lines)
    if (!ring) {
      const yc = 380 * k, rows = { [o.q0 - 1]: -78 * k, [o.q0]: 0, [o.q0 + 1]: 78 * k };
      mx0 = x0 + 0.35 * L; mx1 = x0 + 0.65 * L; my = yc + 120 * k;
      body.push('<rect x="' + r1(mx0) + '" y="' + r1(yc - 120 * k) + '" width="' + r1(mx1 - mx0) + '" height="' + r1(240 * k) + '" rx="' + r1(10 * k) + '" fill="' + P.extra + '" fill-opacity=".12" stroke="' + P.extra + '" stroke-opacity=".5" stroke-width="' + r1(2 * k) + '"/>');
      body.push(mirrorV(P, x0 - 14 * k, yc, 140 * k, k), mirrorV(P, x0 + L + 14 * k, yc, 140 * k, k, true, -1));
      for (const [q, , I] of lasing) {
        if (!(q in rows)) continue;
        const a = A * Math.min(1.3, Math.sqrt(I / Iref)), col = q === o.q0 ? P.main : P.accent, y = yc + rows[q];
        body.push('<g opacity="' + r1(clamp01(a / (6 * k))) + '">' + glowPath({ ...st, strobe: 0 }, P, standingD(x0, L, y, a, q, wq(q), 0), t, k * 0.85, { color: col, envelope: [standingD(x0, L, y, a, q, 0, 0)(0), standingD(x0, L, y, -a, q, 0, 0)(0)] }) + '</g>');
        body.push(anchoredLabel(P, o, x0 - 40 * k, y + 9 * k, 'q = ' + q, 24, col, 'end', 0.9));
      }
    } else {
      const R = ringGeom(x0 + 100 * k, 280 * k, 1000 * k, 200 * k);
      mx0 = R.x0 + 0.35 * R.W; mx1 = R.x0 + 0.65 * R.W; my = R.y0 + R.H + 40 * k;
      body.push('<rect x="' + r1(mx0) + '" y="' + r1(R.y0 + R.H - 40 * k) + '" width="' + r1(mx1 - mx0) + '" height="' + r1(80 * k) + '" rx="' + r1(10 * k) + '" fill="' + P.extra + '" fill-opacity=".12" stroke="' + P.extra + '" stroke-opacity=".5" stroke-width="' + r1(2 * k) + '"/>');
      body.push(ringMirrors(P, R, k));
      for (const [q, , I] of lasing) {
        const a = A * Math.min(1.3, Math.sqrt(I / Iref)), col = q === o.q0 ? P.main : P.accent, inset = (q - o.q0) * 30 * k, qq = q;   // P = 2L: same mode orders as the linear cavity
        body.push('<g opacity="' + r1(clamp01(a / (6 * k))) + '">' + glowPath({ ...st, strobe: 0 }, P, (tt) => ringWaveDs(R, a, qq, v, tt, inset), t, k * 0.85, { color: col }) + '</g>');
      }
      body.push(diode(P, o, R.x0 + R.W / 2, R.y0, k, T.diode));
    }
    const gx = 300 * k, gy = 600 * k, gw = 880 * k, gh = 250 * k;
    body.push(line(P, mx0, my, gx, gy, P.ink, 1.5 * k, 0.35, r1(6 * k) + ' ' + r1(6 * k)), line(P, mx1, my, gx + gw, gy, P.ink, 1.5 * k, 0.35, r1(6 * k) + ' ' + r1(6 * k)));
    body.push(gainPanel(P, o, st, T, sim, snap, gx, gy, gw, gh, k, ring));
    body.push(spectrumPanel(P, o, st, T, sim, snap, 1340 * k, 600 * k, 440 * k, 250 * k, k));
    body.push(anchoredLabel(P, o, 1780 * k, 1050 * k, T.clocks, 20, P.ink, 'end', 0.55));
    Object.assign(counts, { pump: r1(snap.g0 * 10) / 10, lasing: lasing.filter(([, , I]) => I > 0.05).map(([q]) => q).join(' ') });
  } else if (o.clip === 'several-modes' || o.clip === 'mode-locked') {
    const n = o.nModes, qs = Array.from({ length: n }, (_, i) => o.q0 - Math.floor(n / 2) + i), R = rng(o.seed);
    const amps = qs.map((q) => Math.exp(-(((q - o.q0) / (n > 3 ? 2.2 : 3)) ** 2))), phis = qs.map(() => (o.locked ? 0 : R() * TAU));
    const rowH = n > 3 ? 24 * k : 46 * k, a0 = n > 3 ? 10 * k : 18 * k, top = 250 * k, yc = top + rowH * (n - 1) / 2;
    qs.forEach((q, i) => {
      const y = top + i * rowH, col = q === o.q0 ? P.main : P.accent;
      body.push('<g opacity=".7">' + glowPath({ ...st, trails: 0, strobe: 0, envelope: false, glow: false }, P, standingD(x0, L, y, a0 * amps[i], q, wq(q), phis[i]), t, k * 0.5, { color: col }) + '</g>');
      body.push(anchoredLabel(P, o, x0 - 40 * k, y + 8 * k, 'q = ' + q, 20, col, 'end', 0.8));
    });
    // total field: the sum of all modes (same space; rows above are the parts)
    const yT = top + rowH * (n - 1) + 150 * k, sumA = 120 * k / amps.reduce((s, a) => s + a, 0);
    const totD = (tt) => poly(Array.from({ length: 481 }, (_, j) => { const z = j / 480; let e = 0; qs.forEach((q, i) => { e += amps[i] * Math.sin(q * Math.PI * z) * Math.cos(wq(q) * tt + phis[i]); }); return [x0 + L * z, yT - sumA * e]; }));
    const mt = top - 50 * k, mb = yT + 135 * k;
    body.push(mirrorV(P, x0 - 14 * k, (mt + mb) / 2, (mb - mt) / 2, k), mirrorV(P, x0 + L + 14 * k, (mt + mb) / 2, (mb - mt) / 2, k, true, -1));
    body.push(glowPath({ ...st, strobe: 0, envelope: false }, P, totD, t, k));
    body.push(anchoredLabel(P, o, x0 - 40 * k, yT + 8 * k, T.field, 26, P.main, 'end'));
    // output power vs time (cycle-averaged): window of two round trips, newest at the right
    const rt = 1 / df, pw = (tt) => { let re = 0, im = 0; qs.forEach((q, i) => { const s = q % 2 ? -1 : 1, ph = wq(q) * tt + phis[i]; re += s * amps[i] * Math.cos(ph); im += s * amps[i] * Math.sin(ph); }); return re * re + im * im; };
    const pmax = amps.reduce((s, a) => s + a, 0) ** 2, sx = x0, sw = L, sy = 980 * k, sh = 200 * k, win = 2 * rt;
    const tr = []; for (let j = 0; j <= 400; j++) { const tt = t - win + win * j / 400; tr.push([sx + sw * j / 400, sy - sh * pw(tt) / pmax]); }
    body.push(line(P, sx, sy, sx + sw, sy, P.ink, 2.5 * k, 0.6));
    body.push(glowPath({ ...st, trails: 0, strobe: 0, envelope: false }, P, () => poly(tr), t, k * 0.8, { color: P.main }));
    if (st.markers) body.push(glowDot(st, P, sx + sw, sy - sh * pw(t) / pmax, 9 * k, P.accent));
    body.push(anchoredLabel(P, o, sx - 40 * k, sy - sh * 0.5, T.out, 24, P.main, 'end'), anchoredLabel(P, o, sx + sw, sy + 34 * k, T.time, 22, P.ink, 'end', 0.7));
    Object.assign(counts, { modes: n, locked: o.locked, roundTrip: r1(rt) });
  }
  const svg = svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]), o.clip);
  return { svg, counts, box: [0, 0, W, o.height], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'standing-vs-travelling': [0.0, 0.167, 0.333, 0.5],
  'hole-burning': [0.3, 3.0, 7.0, 12.0],
  'ring-no-holes': [0.3, 3.0, 7.0, 12.0],
  'several-modes': [0.0, 2.5, 5.0, 7.5],
  'mode-locked': [0.0, 2.5, 5.0, 7.5],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
