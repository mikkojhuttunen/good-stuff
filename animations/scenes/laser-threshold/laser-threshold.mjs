import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// laser-threshold.mjs: how lasing starts. Independent clips for slides, OBS, video, plus the
// steppers (PacketSim, PhotonSim) that the live applet drives with a pump slider.
// Contract: export CLIPS, DEFAULTS, duration(o), frame(o) -> { svg, counts, box, dur }.
//
// MODEL: a linear (Fabry-Perot) cavity, back mirror R_b, output mirror R_o, gain medium of
// refractive index n in the middle third. Light is followed along its path (travel time tau).
//   Speed: c in air, c/n in the medium (round trip Trt fixed on screen, so c follows from Trt).
//   Gain: intensity grows as exp(g * (time spent in the medium) / (medium time per round trip)),
//         so one round trip multiplies it by exp(g); g = round-trip (log) gain.
//   Mirrors: on reaching a mirror the field splits: reflected intensity R, transmitted 1 - R
//         (energy conserved; nothing leaves the cavity except at a mirror hit).
//   Loss per round trip kappa = -ln(R_o R_b) (R_b lumps the back mirror and internal losses).
//   Threshold: g = kappa, i.e. R_o R_b exp(g) = 1.
//   Saturation (gain medium as a reservoir): dg/dt = [(g0 - g) - g I] / tau_g, I in units of the
//   saturation intensity; steady state above threshold: g = kappa, I = g0/kappa - 1.
//   Spontaneous emission seeds the mode: dI = beta g dt / Trt.
// Pulse mode: one wave packet (field amplitude ~ sqrt(I)); it shortens and its wavelength
//   shrinks by n inside the medium; at the output mirror a sqrt(1 - R_o) copy leaves the cavity.
// Photon mode (stochastic, energy-conserving bookkeeping): balls move along the axis; in the
//   medium each ball clones itself (stimulated emission) at rate g / (medium time per round trip)
//   and every new photon (stimulated or spontaneous) takes eps from g; the pump refills g towards
//   g0 with time constant tau_g. At the output mirror each ball is reflected with probability R_o
//   or transmitted; at the back mirror it is lost with probability 1 - R_b. Spontaneous photons
//   appear in random directions; most leave sideways, a few start along the axis.
//
// DISPLAY CHOICES (what is exaggerated or left out)
// - Time: a round trip lasts Trt = 4 s (a 30 cm cavity: 2 ns): slowed ~2x10^9 times. Speed rule:
//   nothing moves faster than ~1/3 of the frame width per second (eyes must be able to follow).
// - Leaky output mirror (R_o = 0.4) and big gain (e^g of 2 to 12 per round trip) so the build-up
//   takes a few round trips; real lasers use R_o ~ 0.9 to 0.99 and take hundreds of round trips.
// - beta = 0.01 and the spontaneous rate are hugely exaggerated (real beta ~ 1e-8), so the threshold
//   kink is rounded and photons below threshold are visible at all.
// - The light is a single packet / a few hundred balls; a real CW laser fills the cavity with a
//   standing wave of ~10^15 photons. One mode; no transverse modes, hole burning, thermal effects.
// - Gain recovers with tau_g = 0.5 Trt (real solid-state media: ~10^5 round trips), which damps
//   the relaxation oscillations quickly.
import { anchoredLabel, BASE, r1, clamp01, seg, lerp, eio, eo, rng, palette, style, glowPath, glowDot, words, svgDoc, poly } from '../../engine/core.mjs';

export const DEFAULTS = {
  ...BASE, clip: 'cavity', mode: 'pulse',
  Rout: 0.4, Rback: 0.92,   // mirror reflectances (intensity); kappa = -ln(Rout Rback) ~ 1
  n: 1.6,                   // refractive index of the gain medium
  g0Below: 0.6, g0Above: 3, pumpMax: 3,
  beta: 0.01, tauG: 0.5,    // spontaneous seed, gain recovery time (in round trips)
  eps: 0.02, spont: 5, axialFrac: 0.35, cap: 700,   // photon mode (spont: per round trip)
  Trt: 4, seed: 7,           // 4 s per round trip: light moves <= ~650 px/s on a 1920 px frame
};
export const kappaOf = (o) => -Math.log(o.Rout * o.Rback);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const TXT = {
  en: {
    cavity: (o) => ['A laser cavity', 'light is slower in the gain medium (n = ' + o.n + ') · light leaves only where it hits the output mirror'],
    'below-threshold': () => ['Below threshold', 'gain < loss: spontaneous photons die out'],
    'at-threshold': () => ['At threshold', 'gain = loss: the light just survives each round trip'],
    'above-threshold': () => ['Above threshold', 'light grows until the gain is clamped at the loss'],
    curve: () => ['More pump → more light, not more gain', 'above threshold the gain stays at the loss level'],
    summary: () => ['Below · at · above threshold', 'gain vs. loss decides whether light builds up'],
    gain: 'gain', loss: 'loss', pump: 'pump', medium: 'gain medium', output: 'output', power: 'output power',
    threshold: 'threshold', below: 'below', at: 'at', above: 'above', nolight: 'gain without light', out: 'out',
    slow: '~10⁹× slower',
  },
  fi: {
    cavity: (o) => ['Laserin resonaattori', 'valo on hitaampaa vahvistavassa aineessa (n = ' + o.n + ') · valoa pääsee ulos vain peilin kohdalla'],
    'below-threshold': () => ['Kynnyksen alapuolella', 'vahvistus < häviöt: spontaanit fotonit sammuvat'],
    'at-threshold': () => ['Kynnyksellä', 'vahvistus = häviöt: valo juuri ja juuri säilyy kierroksen'],
    'above-threshold': () => ['Kynnyksen yläpuolella', 'valo kasvaa, kunnes vahvistus lukittuu häviötasolle'],
    curve: () => ['Lisää pumppausta → lisää valoa, ei vahvistusta', 'kynnyksen yläpuolella vahvistus pysyy häviötasolla'],
    summary: () => ['Alle · kynnyksellä · yli', 'vahvistus vs. häviöt ratkaisee, kasvaako valo'],
    gain: 'vahvistus', loss: 'häviöt', pump: 'pumppaus', medium: 'vahvistava aine', output: 'ulos', power: 'lähtöteho',
    threshold: 'kynnys', below: 'alle', at: 'kynnyksellä', above: 'yli', nolight: 'vahvistus ilman valoa', out: 'ulos',
    slow: '~10⁹× hidastettuna',
  },
};

export const CLIPS = {
  cavity: { clip: 'cavity' },
  'below-threshold': { clip: 'below-threshold', mode: 'photons' },
  'at-threshold': { clip: 'at-threshold' },
  'above-threshold': { clip: 'above-threshold' },
  'above-threshold-photons': { clip: 'above-threshold', mode: 'photons' },
  curve: { clip: 'curve' },
  summary: { clip: 'summary' },
};

export function duration(o) {
  o = { ...DEFAULTS, ...o };
  const T = o.Trt, ph = o.mode === 'photons';
  return { cavity: T, 'below-threshold': T, 'at-threshold': 2 * T, 'above-threshold': (ph ? 3.25 : 3) * T, curve: 4.5, summary: T }[o.clip] || 4;
}

// ---------- physics: steady state of the rate equations ----------
export function steady(g0, kappa = 1, beta = 0.01) {
  const b = g0 - kappa, q = (b + Math.sqrt(b * b + 4 * kappa * beta * g0)) / (2 * kappa);
  return { q, g: g0 / (1 + q) };
}

// ---------- geometry and the light path ----------
export const geom = (cx, cy, halfL, k, sc) => ({ xL: cx - halfL, xR: cx + halfL, yc: cy, s: sc || k * halfL / 550, k });
// tau = travel time from the back mirror (going right); one round trip = Trt.
export function lightPath(G, o) {
  const L = G.xR - G.xL, a = G.xL + 0.33 * L, b = G.xL + 0.67 * L, w = b - a, n = o.n, T = o.Trt;
  const v = (2 * (L - w) + 2 * n * w) / T, t1 = (a - G.xL) / v, t2 = n * w / v, t3 = (G.xR - b) / v, H = T / 2, Ts = 2 * t2;
  const mod = (x) => ((x % T) + T) % T;
  const posF = (d) => (d < t1 ? G.xL + v * d : d < t1 + t2 ? a + (d - t1) * v / n : b + (d - t1 - t2) * v);
  const X = (tau) => { const m = mod(tau); return m <= H ? posF(m) : posF(T - m); };
  const slabIn = (m) => (m <= H ? clamp(m - t1, 0, t2) : t2 + clamp(m - H - t3, 0, t2));
  const cumSlab = (tau) => { const k = Math.floor(tau / T); return k * Ts + slabIn(tau - k * T); };
  const nOut = (tau) => Math.floor((tau - H) / T), nBack = (tau) => Math.floor(tau / T);
  const lnRo = Math.log(o.Rout), lnRb = Math.log(o.Rback);
  const logF = (tau, g) => g * cumSlab(tau) / Ts + nOut(tau) * lnRo + nBack(tau) * lnRb;   // ln of intensity factor
  return { L, a, b, w, v, n, T, t1, t2, t3, H, Ts, X, cumSlab, nOut, nBack, logF, mod, Ro: o.Rout };
}

// ---------- steppers (used by the clips through a cache, and live by the applet) ----------
export class PacketSim {
  constructor(o, G, { I0 = 0.02, sat = true, tau0 } = {}) {
    this.o = o; this.p = lightPath(G, o); this.sat = sat;
    this.t = 0; this.tau = tau0 != null ? tau0 : this.p.t1 + this.p.t2 / 2; this.I = I0; this.g = null; this.out = 0;
  }
  step(dt, g0) {
    const p = this.p, o = this.o, old = this.tau; if (this.g == null) this.g = g0;
    this.tau += dt; this.t += dt;
    this.I *= Math.exp(this.g * (p.cumSlab(this.tau) - p.cumSlab(old)) / p.Ts);
    if (p.nOut(this.tau) !== p.nOut(old)) { this.out += this.I * (1 - o.Rout); this.I *= o.Rout; }
    if (p.nBack(this.tau) !== p.nBack(old)) this.I *= o.Rback;
    this.I += o.beta * this.g * dt / o.Trt;
    if (this.sat) this.g = Math.max(0, this.g + dt * ((g0 - this.g) - this.g * this.I) / (o.tauG * o.Trt));
    else this.g = g0;
  }
}
export class PhotonSim {
  constructor(o, G, { g = null } = {}) {
    this.o = o; this.G = G; this.p = lightPath(G, o); this.R = rng(o.seed);
    this.t = 0; this.g = g; this.balls = []; this.outs = []; this.side = []; this.nid = 0;
    this.outCount = 0; this.stimRate = 0; this.outRate = 0;
  }
  step(dt, g0) {
    const o = this.o, p = this.p, R = this.R, G = this.G, s = G.s; if (this.g == null) this.g = g0;
    let stim = 0, nout = 0;
    // pump refills the gain; spontaneous emission (random direction) also takes energy from it
    this.g += dt * (g0 - this.g) / (o.tauG * o.Trt);
    if (R() < o.spont * this.g * dt / o.Trt) {
      this.g -= o.eps;
      if (R() < o.axialFrac) {
        const d = p.t1 + R() * p.t2;
        this.balls.push({ tau: R() < 0.5 ? d : p.T - d, y: (R() - 0.5) * 36 * s, id: this.nid++ });
      } else {
        const ang = R() * 2 * Math.PI, x = lerp(p.a, p.b, R()), y = G.yc + (R() - 0.5) * 60 * s;
        if (Math.abs(Math.sin(ang)) > 0.25) this.side.push({ x, y, vx: Math.cos(ang) * 0.6 * p.v, vy: Math.sin(ang) * 0.6 * p.v, age: 0, id: this.nid++ });
      }
    }
    const next = [];
    for (const b of this.balls) {
      const old = b.tau; b.tau += dt;
      const pr = this.g * (p.cumSlab(b.tau) - p.cumSlab(old)) / p.Ts;    // stimulated emission in this step
      if (pr > 0 && this.balls.length + next.length < o.cap && R() < pr) {
        this.g -= o.eps; stim++;
        next.push({ tau: b.tau - R() * 0.012 * p.T, y: clamp(b.y + (R() - 0.5) * 30 * s, -34 * s, 34 * s), id: this.nid++, born: this.t });
      }
      if (p.nOut(b.tau) !== p.nOut(old)) {                                  // output mirror: R or T
        if (R() >= o.Rout) { const over = b.tau - (p.H + p.T * p.nOut(b.tau)); this.outs.push({ x: G.xR + p.v * over, y: b.y, id: b.id }); nout++; continue; }
      }
      if (p.nBack(b.tau) !== p.nBack(old) && R() >= o.Rback) continue;     // lost at the back mirror
      next.push(b);
    }
    this.balls = next; this.g = Math.max(0, this.g);
    for (const b of this.outs) b.x += p.v * dt;
    this.outs = this.outs.filter((b) => b.x < G.xR + 900 * G.k);
    for (const b of this.side) { b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt; }
    this.side = this.side.filter((b) => b.age < 0.4 * o.Trt);
    this.outCount += nout; this.t += dt;
    const a = Math.min(1, dt / o.Trt);                                       // rates averaged over ~1 round trip
    this.stimRate += a * (stim / dt - this.stimRate); this.outRate += a * (nout / dt - this.outRate);
  }
  // equivalent of I (units of saturation intensity) from the stimulated-emission rate
  qEquiv() { return this.g > 0.05 ? this.o.eps * this.o.tauG * this.o.Trt * this.stimRate / this.g : 0; }
  snapshot() {
    const p = this.p, G = this.G, lag = 0.03 * this.o.Trt, life = 0.4 * this.o.Trt;
    return {
      g: this.g, outCount: this.outCount, n: this.balls.length,
      pts: [
        ...this.balls.map((b) => [p.X(b.tau), G.yc + b.y, p.X(b.tau - lag), G.yc + b.y, b.born != null ? clamp01((this.t - b.born) / 0.15) : 1]),
        ...this.outs.map((b) => [b.x, G.yc + b.y, b.x - p.v * lag, G.yc + b.y, 1 - clamp01((b.x - G.xR) / (800 * G.k))]),
        ...this.side.map((b) => [b.x, b.y, b.x - b.vx * lag, b.y - b.vy * lag, clamp01(b.age / 0.1) * (1 - clamp01(b.age / life))]),
      ],
    };
  }
}

// ---------- drawing ----------

function mirrors(P, G) {
  const mh = 130 * G.s, k = G.s, b = 16 * k;
  return '<path d="M' + r1(G.xL) + ' ' + r1(G.yc - mh) + 'Q' + r1(G.xL - 2 * b) + ' ' + r1(G.yc) + ' ' + r1(G.xL) + ' ' + r1(G.yc + mh) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(11 * k) + '" stroke-linecap="round"/>' +
    '<path d="M' + r1(G.xR) + ' ' + r1(G.yc - mh) + 'Q' + r1(G.xR + 2 * b) + ' ' + r1(G.yc) + ' ' + r1(G.xR) + ' ' + r1(G.yc + mh) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".55" stroke-width="' + r1(7 * k) + '" stroke-linecap="round"/>';
}
function slab(P, p, G, g, gRef) {
  const hh = 70 * G.s, op = 0.08 + 0.26 * clamp01(g / gRef);
  return '<rect x="' + r1(p.a) + '" y="' + r1(G.yc - hh) + '" width="' + r1(p.w) + '" height="' + r1(2 * hh) + '" rx="' + r1(10 * G.s) + '" fill="' + P.extra + '" fill-opacity="' + r1(op) + '" stroke="' + P.extra + '" stroke-opacity=".55" stroke-width="' + r1(2 * G.s) + '"/>';
}
function pumpArrows(P, p, G, g0, gRef, t, Trt) {
  const y1 = G.yc + 82 * G.s, y2 = G.yc + 170 * G.s, k = G.s;
  const op = 0.25 + 0.75 * clamp01(g0 / gRef), off = r1(-24 * k * (((Math.round(t / Trt * 2e6) % 1e6) + 1e6) % 1e6) / 1e6), out = [];
  for (let i = 0; i < 5; i++) {
    const x = r1(p.a + p.w * (i + 0.5) / 5);
    out.push('<line x1="' + x + '" y1="' + r1(y2) + '" x2="' + x + '" y2="' + r1(y1 + 10 * k) + '" stroke="' + P.extra + '" stroke-opacity="' + r1(op) + '" stroke-width="' + r1(4 * k) + '" stroke-dasharray="' + r1(14 * k) + ' ' + r1(10 * k) + '" stroke-dashoffset="' + off + '"/>');
    out.push('<path d="M' + r1(x - 9 * k) + ' ' + r1(y1 + 16 * k) + 'L' + x + ' ' + r1(y1) + 'L' + r1(x + 9 * k) + ' ' + r1(y1 + 16 * k) + 'Z" fill="' + P.extra + '" fill-opacity="' + r1(op) + '"/>');
  }
  return out.join('');
}
export function bars(P, o, st, T, x0, y, U, g, g0, k, small = false) {
  const bh = 26 * k, kap = kappaOf(o), xl = x0 + U * kap, out = [];
  out.push('<rect x="' + r1(x0) + '" y="' + r1(y - bh / 2) + '" width="' + r1(U * g0) + '" height="' + r1(bh) + '" rx="' + r1(4 * k) + '" fill="none" stroke="' + P.extra + '" stroke-opacity=".7" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(6 * k) + '"/>');
  out.push('<rect x="' + r1(x0) + '" y="' + r1(y - bh / 2) + '" width="' + r1(Math.max(0, U * g)) + '" height="' + r1(bh) + '" rx="' + r1(4 * k) + '" fill="' + P.extra + '" fill-opacity=".85"/>');
  out.push('<line x1="' + r1(xl) + '" y1="' + r1(y - bh * 1.25) + '" x2="' + r1(xl) + '" y2="' + r1(y + bh * 1.25) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>');
  if (st.markers && Math.abs(g - kap) < 0.03 * kap) out.push(glowDot(st, P, xl, y - bh * 1.25, 9 * k, P.accent));
  const fs = small ? 24 : 30;
  out.push(anchoredLabel(P, o, x0 - 18 * k, y + 10 * k, T.gain, fs, P.extra, 'end'));
  out.push(anchoredLabel(P, o, xl, y + bh * 1.25 + 34 * k, T.loss, fs - 2, P.ink, 'middle'));
  if (U * (g0 - g) > 60 * k) out.push(anchoredLabel(P, o, x0 + U * g0 + 14 * k, y + 10 * k, T.pump, fs - 4, P.extra, 'start', 0.85));
  return out.join('');
}
const SIG = 0.033, LAM = 0.018;   // packet width and carrier period, in round trips (time units)
// Wave packet with its transmitted copies. ampAt(tt): sqrt(I/Iref) of the packet centre at time tt.
function packetSvg(P, st, p, G, t, tauAt, ampAt, gAt, xMax) {
  const T = p.T, sig = SIG * T, lam = LAM * T, Hpx = 115 * G.s, out = [];
  const inside = (tt) => {
    const tc = tauAt(tt), A = Hpx * ampAt(tt), g = gAt(tt), lc = p.logF(tc, g), pts = [];
    for (let i = 0; i <= 160; i++) {
      const d = -2.1 * sig + 4.2 * sig * i / 160, tau = tc + d;
      pts.push([p.X(tau), G.yc - A * Math.exp(-((d / sig) ** 2) + 0.5 * (p.logF(tau, g) - lc)) * Math.sin(2 * Math.PI * d / lam)]);
    }
    return poly(pts);
  };
  const leaks = (tt) => {   // transmitted copies from the previous, current and next hit of the output mirror
    const tc = tauAt(tt), A = Hpx * ampAt(tt), g = gAt(tt), lc = p.logF(tc, g), ds = [];
    const k0 = Math.floor((tc - p.H) / T);
    for (const kk of [k0 + 1, k0, k0 - 1]) {
      const tk = p.H + kk * T, Ak = A * Math.sqrt(1 - p.Ro) * Math.exp(0.5 * (p.logF(tk - 1e-9, g) - lc)), pts = [];
      for (let i = 0; i <= 120; i++) {
        const d = -2.1 * sig + 4.2 * sig * i / 120, e = tc + d - tk;
        if (e <= 0) continue;
        const x = G.xR + p.v * e; if (x > xMax) continue;
        pts.push([x, G.yc - Ak * (1 - clamp01((x - G.xR) / (xMax - G.xR))) * Math.exp(-((d / sig) ** 2)) * Math.sin(2 * Math.PI * d / lam)]);
      }
      if (pts.length > 1 && Ak > 1.5 * G.s) ds.push([poly(pts), clamp01(Ak / (14 * G.s))]);
    }
    return ds;
  };
  const vis = clamp01(Hpx * ampAt(t) / (10 * G.s));
  if (vis > 0.02) out.push('<g opacity="' + r1(vis) + '">' + glowPath(st, P, inside, t, G.s, { strobeD: (j, J) => inside(t - (j + 1) / J * T) }) + '</g>');
  for (const [d, op] of leaks(t)) out.push('<g opacity="' + r1(op) + '">' + glowPath({ ...st, strobe: 0, envelope: false, trails: 0 }, P, () => d, t, G.s * 0.8) + '</g>');
  if (st.markers && ampAt(t) > 0.05) {   // accent: the packet centre
    const tc = tauAt(t), x = p.X(tc), g = gAt(t);
    let best = 0, by = G.yc;
    for (let i = -6; i <= 6; i++) { const d = i * lam / 12, y = Hpx * ampAt(t) * Math.exp(-((d / sig) ** 2) + 0.5 * (p.logF(tc + d, g) - p.logF(tc, g))) * Math.sin(2 * Math.PI * d / lam); if (y > best) { best = y; by = G.yc - y; } }
    out.push(glowDot(st, P, x, by, 8 * G.s, P.accent, clamp01(ampAt(t) * 3)));
  }
  return out.join('');
}
function ballsSvg(P, st, snap, s, op = 1) {
  const out = [];
  for (const [x, y, px, py, a] of snap.pts) {
    const f = a * op; if (f < 0.03) continue;
    if (st.trails || st.glow) out.push('<path d="M' + r1(px) + ' ' + r1(py) + 'L' + r1(x) + ' ' + r1(y) + '" stroke="' + P.main + '" stroke-opacity="' + r1(0.35 * f) + '" stroke-width="' + r1(3 * s) + '" stroke-linecap="round"/>');
    out.push(glowDot(st, P, x, y, 6 * s, P.main, f));
  }
  return out.join('');
}
// A whole cavity scene from a state: { g, g0, packet: {tauAt, ampAt, gAt} | balls: [{snap, op}] }
export function scene(P, o, st, G, t, state, xMax) {
  const p = lightPath(G, o);
  const out = [mirrors(P, G), slab(P, p, G, state.g, o.g0Above), pumpArrows(P, p, G, state.g0, o.g0Above, t, o.Trt)];
  if (state.packet) out.push(packetSvg(P, st, p, G, t, state.packet.tauAt, state.packet.ampAt, state.packet.gAt, xMax));
  if (state.balls) for (const b of state.balls) out.push(ballsSvg(P, st, b.snap, G.s, b.op));
  return out.join('');
}
export function mirrorLabels(P, o, G, T) {
  const k = G.k;
  return anchoredLabel(P, o, G.xL, G.yc - 160 * G.s, 'R = ' + Math.round(o.Rback * 100) + ' %', 28, P.ink, 'middle', 0.85) +
    anchoredLabel(P, o, G.xR, G.yc - 160 * G.s, 'R = ' + Math.round(o.Rout * 100) + ' % · T = ' + Math.round((1 - o.Rout) * 100) + ' %', 28, P.ink, 'middle', 0.85) +
    anchoredLabel(P, o, (G.xL + G.xR) / 2, G.yc + 215 * G.s, T.medium + ' (n = ' + o.n + ') + ' + T.pump, 28, P.extra, 'middle') + (k ? '' : '');
}

// steady lasing (g = kappa): the centre amplitude follows gain and mirror steps, same every round trip
const steadyAmp = (p, tauAt, a0, g) => { const l0 = p.logF(tauAt(0), g); return (tt) => a0 * Math.exp(0.5 * (p.logF(tauAt(tt), g) - l0)); };

// ---------- cached runs (frames stay pure functions of the options) ----------
const CACHE = new Map();
function cached(key, make) { if (!CACHE.has(key)) { if (CACHE.size > 40) CACHE.clear(); CACHE.set(key, make()); } return CACHE.get(key); }
const pumpAt = (o, t) => {
  if (o.clip === 'at-threshold') return lerp(o.g0Below, kappaOf(o), eio(seg(t, 0.2, 1.2 * o.Trt)));
  if (o.clip === 'above-threshold') return o.g0Above;   // pump already on: gain charged before light builds up
  return o.g0Below;
};
function packetRun(o, G, dur) {
  const key = ['pk', o.clip, o.Rout, o.Rback, o.n, o.g0Below, o.g0Above, o.beta, o.tauG, o.Trt, G.xL, G.xR, dur].join('|');
  return cached(key, () => {
    const sat = o.clip !== 'at-threshold', dt = 0.002, N = Math.ceil(dur / dt) + 2;
    const sim = new PacketSim(o, G, { I0: sat ? 0.1 : 1, sat }), I = new Float64Array(N), g = new Float64Array(N), tau = new Float64Array(N), out = new Float64Array(N);
    for (let i = 0; i < N; i++) { const p0 = pumpAt(o, i * dt); if (sim.g == null) sim.g = p0; I[i] = sim.I; g[i] = sim.g; tau[i] = sim.tau; out[i] = sim.out; sim.step(dt, pumpAt(o, (i + 1) * dt)); }
    const at = (arr, t) => { const x = clamp(t / dt, 0, N - 1.001), i = Math.floor(x); return lerp(arr[i], arr[i + 1], x - i); };
    return { I: (t) => at(I, t), g: (t) => at(g, t), tau: (t) => at(tau, t), out: (t) => at(out, t) };
  });
}
function photonRun(o, G, from, to, gFixed) {
  const key = ['ph', o.clip, o.Rout, o.Rback, o.n, o.g0Below, o.g0Above, o.eps, o.spont, o.axialFrac, o.tauG, o.Trt, o.seed, G.xL, G.xR, G.s, from, to, gFixed].join('|');
  return cached(key, () => {
    const dt = 0.01, sim = new PhotonSim(o, G), snaps = [];
    for (let t = -from; t < to + dt / 2; t += dt) {
      const p0 = gFixed != null ? gFixed : pumpAt(o, Math.max(0, t));
      if (t >= -1e-9) snaps.push(sim.snapshot());
      sim.step(dt, p0);
    }
    return (t) => snaps[clamp(Math.round(t / dt), 0, snaps.length - 1)];
  });
}
// photon steady state as a seamless loop of length D (crossfade of two copies one period apart)
function photonLoop(o, G, g0, t, D) {
  const at = photonRun(o, G, 3 * o.Trt, 2 * D, g0), w = seg(t, D - 0.8, D);
  return { snapA: at(D + t), snapB: at(t), w };
}

// ---------- frame ----------
function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o);
  const W = o.width, H = o.height, k = W / 1920, t = o.t, T = TXT[o.lang] || TXT.en, dur = duration(o), kap = kappaOf(o);
  const body = [], counts = {}, xMax = W - 40 * k;
  const G = geom(880 * k, (o.text ? 500 : 470) * k, 550 * k, k);
  const barsY = (o.text ? 880 : 850) * k, U = 260 * k, bx = 640 * k;
  const Iss = steady(o.g0Above, kap, o.beta).q;
  const ph = o.mode === 'photons';

  if (o.clip === 'cavity') {
    const p = lightPath(G, o), tau0 = p.t1 + p.t2 / 2;
    const tauAt = (tt) => tau0 + o.Trt * (((Math.round(tt / o.Trt * 1e6) % 1e6) + 1e6) % 1e6) / 1e6;   // phase only: exact loop
    // steady lasing: g = kappa, the packet is the same every round trip
    const ampAt = steadyAmp(p, tauAt, 0.8, kap);
    body.push(scene(P, o, st, G, t, { g: kap, g0: kap, packet: { tauAt, ampAt, gAt: () => kap } }, xMax));
    body.push(mirrorLabels(P, o, G, T));
    body.push(anchoredLabel(P, o, xMax, G.yc - 50 * k, T.output, 30, P.main, 'end'));
    if (!o.caption) body.push(anchoredLabel(P, o, xMax, G.yc + 215 * G.s, T.slow, 24, P.ink, 'end', 0.6));
    Object.assign(counts, { roundTrips: dur / o.Trt, kappa: r1(kap * 100) / 100 });
  } else if (ph && o.clip === 'below-threshold') {
    const g0 = o.g0Below, L = photonLoop(o, G, g0, t, dur), g = L.snapA.g * (1 - L.w) + L.snapB.g * L.w;
    body.push(scene(P, o, st, G, t, { g, g0, balls: [{ snap: L.snapA, op: 1 - L.w }, { snap: L.snapB, op: L.w }] }, xMax));
    body.push(mirrorLabels(P, o, G, T));
    body.push(bars(P, o, st, T, bx, barsY, U, g, g0, k));
    Object.assign(counts, { g: r1(g * 100) / 100, balls: L.snapA.n });
  } else if (ph) {   // at / above threshold with photon balls, from an empty cavity
    const at = photonRun(o, G, 0, dur), s = at(t), g0 = pumpAt(o, t);
    body.push(scene(P, o, st, G, t, { g: s.g, g0, balls: [{ snap: s, op: 1 }] }, xMax));
    body.push(mirrorLabels(P, o, G, T));
    body.push(bars(P, o, st, T, bx, barsY, U, s.g, g0, k));
    body.push(anchoredLabel(P, o, xMax, G.yc - 50 * k, T.out + ': ' + s.outCount, 30, P.main, 'end'));
    Object.assign(counts, { g: Math.round(s.g * 100) / 100, balls: s.n, out: s.outCount });
  } else if (o.clip === 'below-threshold' || o.clip === 'at-threshold' || o.clip === 'above-threshold') {
    const R = packetRun(o, G, dur), ref = o.clip === 'above-threshold' ? Iss : 1;
    const ampAt = (tt) => Math.min(1.35, Math.sqrt(R.I(Math.max(0, tt)) / ref)), g0 = pumpAt(o, t);
    body.push(scene(P, o, st, G, t, { g: R.g(t), g0, packet: { tauAt: (tt) => R.tau(Math.max(0, tt)) + Math.min(0, tt), ampAt, gAt: (tt) => R.g(Math.max(0, tt)) } }, xMax));
    body.push(mirrorLabels(P, o, G, T));
    body.push(bars(P, o, st, T, bx, barsY, U, R.g(t), g0, k));
    Object.assign(counts, { g: r1(R.g(t) * 100) / 100, g0: r1(g0 * 100) / 100, I: r1(R.I(t) * 100) / 100 });
  } else if (o.clip === 'curve') {
    const p = lerp(0, o.pumpMax, eio(seg(t, 0.3, dur - 0.6)));
    const top = (o.text ? 330 : 250) * k, bot = 900 * k, pw = 640 * k, panels = [[200 * k, 'power'], [1080 * k, 'gain']];
    const qMax = steady(o.pumpMax, kap, o.beta).q * 1.1, gMax = o.pumpMax * 1.05;
    for (const [x0, kind] of panels) {
      const X = (g0) => x0 + pw * g0 / o.pumpMax, Y = kind === 'power' ? (g0) => bot - (bot - top) * steady(g0, kap, o.beta).q / qMax : (g0) => bot - (bot - top) * steady(g0, kap, o.beta).g / gMax;
      const col = kind === 'power' ? P.main : P.extra, xt = X(kap), tOp = seg(p, kap - 0.1, kap + 0.2);
      body.push('<path d="' + poly([[x0, top - 20 * k], [x0, bot], [x0 + pw + 20 * k, bot]]) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + r1(3 * k) + '"/>');
      body.push('<line x1="' + r1(xt) + '" y1="' + r1(top) + '" x2="' + r1(xt) + '" y2="' + r1(bot) + '" stroke="' + P.accent + '" stroke-opacity="' + r1(0.25 + 0.5 * tOp) + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
      if (kind === 'gain') {
        const yl = bot - (bot - top) * kap / gMax;
        body.push('<line x1="' + r1(x0) + '" y1="' + r1(yl) + '" x2="' + r1(x0 + pw) + '" y2="' + r1(yl) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>');
        body.push('<path d="' + poly([[x0, bot], [X(Math.max(p, 0.001)), bot - (bot - top) * p / gMax]]) + '" fill="none" stroke="' + P.extra + '" stroke-opacity=".45" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(6 * k) + '"/>');
        body.push(anchoredLabel(P, o, x0 + pw, yl - 14 * k, T.loss, 26, P.ink, 'end'));
        if (p > 1.6) body.push(anchoredLabel(P, o, X(p) - 10 * k, bot - (bot - top) * p / gMax - 14 * k, T.nolight, 24, P.extra, 'end', 0.8));
      }
      const d = (tt) => { const pp = lerp(0, o.pumpMax, eio(seg(tt, 0.3, dur - 0.6))), n = Math.max(2, Math.ceil(120 * pp / o.pumpMax) + 1); return poly(Array.from({ length: n }, (_, i) => { const g0 = Math.max(0, pp) * i / (n - 1); return [X(g0), Y(g0)]; })); };
      body.push(glowPath({ ...st, strobe: 0, envelope: false }, P, d, t, k, { color: col }));
      if (st.markers) body.push(glowDot(st, P, X(p), Y(p), 10 * k, P.accent));
      body.push(anchoredLabel(P, o, x0 + pw + 20 * k, bot + 44 * k, T.pump + ' →', 28, P.ink, 'end', 0.85));
      body.push(anchoredLabel(P, o, x0 + 14 * k, top - 4 * k, kind === 'power' ? T.power : T.gain, 30, col, 'start'));
      body.push(anchoredLabel(P, o, xt, bot + 44 * k, T.threshold, 26, P.accent, 'middle', 0.4 + 0.6 * tOp));
    }
    const s = steady(p, kap, o.beta);
    Object.assign(counts, { pump: r1(p * 100) / 100, gain: r1(s.g * 100) / 100, output: r1(s.q * 100) / 100 });
  } else if (o.clip === 'summary') {
    const sst = { ...st, strobe: st.strobe || 6, trails: Math.min(st.trails, 1) }, sk = 0.42 * k;
    const cols = [[300 * k, 'below', o.g0Below], [920 * k, 'at', kap], [1540 * k, 'above', o.g0Above]];
    for (const [cx, name, g0] of cols) {
      const Gs = geom(cx, (o.text ? 560 : 520) * k, 210 * k, k, 0.62 * k), p = lightPath(Gs, o), xm = cx + 330 * k;
      const tauAt = (tt) => p.t1 + p.t2 / 2 + o.Trt * (((Math.round(tt / o.Trt * 1e6) % 1e6) + 1e6) % 1e6) / 1e6;
      let state;
      if (name === 'below') {
        const L = photonLoop({ ...o, spont: o.spont * 1.5 }, Gs, g0, t, duration(o));
        state = { g: g0, g0, balls: [{ snap: L.snapA, op: 1 - L.w }, { snap: L.snapB, op: L.w }] };
      } else state = { g: kap, g0, packet: { tauAt, ampAt: steadyAmp(p, tauAt, name === 'at' ? 0.45 : 0.95, kap), gAt: () => kap } };
      body.push(scene(P, o, sst, Gs, t, state, xm));
      body.push(bars(P, o, st, T, cx - 110 * k, Gs.yc + 200 * k, 110 * k * 0.9, state.g, g0, sk * 1.6, true));
      body.push(anchoredLabel(P, o, cx, Gs.yc - 125 * k, T[name], 34, P.ink, 'middle'));
    }
    Object.assign(counts, { columns: 3 });
  }
  const svg = svgDoc(P, o, body.join('') + words(P, o, o.labels || (T[o.clip] && T[o.clip](o))), o.clip);
  return { svg, counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'cavity': [0.2, 1.8, 2.3, 3.8],
  'below-threshold': [0.15, 1.0, 2.0, 3.6],
  'at-threshold': [0.25, 2.5, 4.8, 7.5],
  'above-threshold': [0.3, 3.0, 6.0, 11.5],
  'above-threshold-photons': [0.3, 3.0, 6.0, 11.5],
  'curve': [0.3, 1.5, 2.4, 3.4],
  'summary': [0.3, 1.5, 2.4, 3.4],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
