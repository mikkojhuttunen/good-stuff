// music: pure functions for the physics of music: harmonic spectra of tone colours, tuning (just intonation against equal
// temperament, cents), beats between two tones, and resonances of open and closed pipes. No clock, no randomness.
// Tests: music.test.mjs (closed forms: 12-tone ratio, the cent of an octave, beat count, pipe harmonics).

const TAU = 2 * Math.PI;

// ---- tone colour: amplitudes of the harmonics 1..nMax --------------------------------------------------------------
// Returns an array amp[1..nMax] (index 0 unused, 0) scaled so that the first harmonic has amplitude 1.
export const TIMBRES = {
  sawtooth: (n) => 1 / n,                              // all harmonics, 1/n (bowed string, brass-like)
  square: (n) => (n % 2 ? 1 / n : 0),                  // odd harmonics only, 1/n (clarinet-like)
  triangle: (n) => (n % 2 ? 1 / (n * n) : 0),          // odd harmonics, 1/n^2 (soft, flute-like)
  flute: (n) => Math.exp(-0.9 * (n - 1)),              // quickly falling
  pluck: (n) => Math.abs(Math.sin(n * Math.PI * 0.2)) / (n * n),   // string plucked at one fifth of its length (zero at every 5th)
};
export function harmonicAmps(kind, nMax) {
  const f = TIMBRES[kind]; if (!f) throw new Error('unknown timbre ' + kind);
  const out = [0]; for (let n = 1; n <= nMax; n++) out.push(f(n));
  const a1 = out[1] || 1; return out.map((v) => v / a1);
}
// One period of the tone at phase u in [0, 1): sum of the first nTerms harmonics with the given amplitudes (sines, phase 0).
export function toneAt(amps, u, nTerms = amps.length - 1) {
  let y = 0; for (let n = 1; n <= nTerms; n++) y += amps[n] * Math.sin(TAU * n * (u % 1));
  return y;
}

// ---- tuning --------------------------------------------------------------------------------------------------------
export const cents = (ratio) => 1200 * Math.log2(ratio);
export const equalRatio = (semitones) => 2 ** (semitones / 12);
// Five-limit just intonation, one ratio per semitone step above the tonic.
export const JUST = [
  { name: 'unison', short: '1', semitones: 0, num: 1, den: 1 }, { name: 'minor second', short: 'm2', semitones: 1, num: 16, den: 15 },
  { name: 'major second', short: 'M2', semitones: 2, num: 9, den: 8 }, { name: 'minor third', short: 'm3', semitones: 3, num: 6, den: 5 },
  { name: 'major third', short: 'M3', semitones: 4, num: 5, den: 4 }, { name: 'fourth', short: 'P4', semitones: 5, num: 4, den: 3 },
  { name: 'tritone', short: 'TT', semitones: 6, num: 45, den: 32 }, { name: 'fifth', short: 'P5', semitones: 7, num: 3, den: 2 },
  { name: 'minor sixth', short: 'm6', semitones: 8, num: 8, den: 5 }, { name: 'major sixth', short: 'M6', semitones: 9, num: 5, den: 3 },
  { name: 'minor seventh', short: 'm7', semitones: 10, num: 9, den: 5 }, { name: 'major seventh', short: 'M7', semitones: 11, num: 15, den: 8 },
  { name: 'octave', short: '8', semitones: 12, num: 2, den: 1 },
];
// Equal-tempered interval minus the just one, in cents (positive: the equal-tempered interval is wider).
export const centsError = (iv) => 100 * iv.semitones - cents(iv.num / iv.den);
// Beat frequency in Hz when the tonic f0 and the interval above it are sounded together in the two tunings.
export const tuningBeat = (iv, f0) => Math.abs(f0 * equalRatio(iv.semitones) - (f0 * iv.num) / iv.den);

// ---- beats ---------------------------------------------------------------------------------------------------------
export const beatFrequency = (f1, f2) => Math.abs(f1 - f2);
// cos(2 pi f1 t) + cos(2 pi f2 t) = 2 cos(pi (f1 - f2) t) cos(pi (f1 + f2) t): { y, envelope (signed), carrier }
export function twoTones(f1, f2, t) {
  return { a: Math.cos(TAU * f1 * t), b: Math.cos(TAU * f2 * t), y: Math.cos(TAU * f1 * t) + Math.cos(TAU * f2 * t), envelope: 2 * Math.cos(Math.PI * (f1 - f2) * t), mean: (f1 + f2) / 2 };
}

// ---- pipes ---------------------------------------------------------------------------------------------------------
// open: open at both ends; otherwise closed at x = L and open at x = 0. c = speed of sound (m/s), L = length (m).
// endCorrection: effective length added per open end (about 0.6 radius); pass the radius to include it.
export function pipeLength(L, radius, open) { return L + (open ? 1.2 : 0.6) * (radius || 0); }
// Frequency of the m-th resonance (m = 1, 2, ...). Open: m c / 2L. Closed: (2m - 1) c / 4L.
export function pipeFrequency({ L, c = 343, open = true, radius = 0 }, m) { const Le = pipeLength(L, radius, open); return open ? (m * c) / (2 * Le) : ((2 * m - 1) * c) / (4 * Le); }
// Harmonic number of the m-th resonance: open 1, 2, 3 ...; closed 1, 3, 5 ...
export const pipeHarmonic = (open, m) => (open ? m : 2 * m - 1);
// Air displacement shape at u = x / L (x = 0 is an open end). Open: cos(n pi u); closed at u = 1: cos((2m - 1) pi u / 2). Amplitude between -1 and 1.
export const pipeShape = (open, m, u) => (open ? Math.cos(m * Math.PI * u) : Math.cos(((2 * m - 1) * Math.PI * u) / 2));
// Number of displacement nodes strictly inside the pipe: open m - 1; closed m - 1 inside plus the closed end itself.
export const pipeNodes = (open, m) => m - 1;
// Pressure shape at u = x / L for the same resonance: p ~ -d(displacement)/dx, so it is a sine where the displacement is a cosine.
// Open: sin(n pi u) (zero at both open ends: the air there is at atmospheric pressure). Closed at u = 1: sin((2m - 1) pi u / 2) (zero at the open end, largest at the closed end).
// Time: displacement ~ shape * cos(w t), pressure ~ pressureShape * sin(w t): a quarter of a period apart.
export const pipePressureShape = (open, m, u) => (open ? Math.sin(m * Math.PI * u) : Math.sin(((2 * m - 1) * Math.PI * u) / 2));
