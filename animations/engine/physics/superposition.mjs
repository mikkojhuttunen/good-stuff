// physics/superposition: waves that meet. Lengths and times in any unit unless given.
//   pulse(u)                        smooth hump, height 1, width about 1
//   crossing(x, q, sign)            rope with two pulses at -q and q from the meeting point, moving towards each other (q falls)
//   atEnd(x, q, sign)               rope that ends at x = 0; q: distance still to go; sign -1 fixed end, 1 free end (mirror pulse behind the end)
//   pathGap, together               difference of the two distances; amplitude of two equal waves with this difference (0 to 2)
//   SPEAKERS, loudness(y)           two loudspeakers and a listener who walks at y; amplitude against the middle, weaker with distance included; quietAt(m): place of the m-th quiet spot
//   leftover(f, delay)              what remains of a tone when the opposite sound comes late: 1 = nothing gained; evenAt(delay): where it stops helping
//   bare, coated(wl)                share of light reflected by glass, without and with a thin layer (upright light, exact sum of all reflections)
export const pulse = u => Math.exp(-4 * u * u);
export const crossing = (x, q, sign = 1) => pulse(x + q) + sign * pulse(x - q);
export const atEnd = (x, q, sign = -1) => pulse(x + q) + sign * pulse(x - q);
export const pathGap = (p, a, b) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(p[0] - b[0], p[1] - b[1]), together = (gap, wl) => 2 * Math.abs(Math.cos((Math.PI * gap) / wl));
export const SPEAKERS = { apart: 2, away: 4, f: 680, c: 340 }, wavelength = (s = SPEAKERS) => s.c / s.f;
export const dist = (y, s = SPEAKERS) => [Math.hypot(s.away, y - s.apart / 2), Math.hypot(s.away, y + s.apart / 2)], gapAt = (y, s = SPEAKERS) => dist(y, s)[1] - dist(y, s)[0];
export const loudness = (y, s = SPEAKERS) => { const [a, b] = dist(y, s), p = (2 * Math.PI * (b - a)) / wavelength(s), m = dist(0, s)[0] / 2; return m * Math.hypot(1 / a + Math.cos(p) / b, Math.sin(p) / b); };
export const placeOf = (gap, s = SPEAKERS) => { let a = 0, b = 50; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (gapAt(m, s) < gap) a = m; else b = m; } return a; }, quietAt = (m, s = SPEAKERS) => placeOf((m - 0.5) * wavelength(s), s);
export const leftover = (f, delay) => 2 * Math.abs(Math.sin(Math.PI * f * delay)), evenAt = delay => 1 / (6 * delay);
export const FILM = { n: 1.38, glass: 1.52, wl: 550 }, thickness = (f = FILM) => f.wl / 4 / f.n, bare = (f = FILM) => ((f.glass - 1) / (f.glass + 1)) ** 2;
// Heights of the two main reflections against the incoming wave: the top and the bottom of the layer.
export const steps = (f = FILM) => [(f.n - 1) / (f.n + 1), (f.glass - f.n) / (f.glass + f.n)];
export const coated = (wl, f = FILM) => { const a = (1 - f.n) / (1 + f.n), b = (f.n - f.glass) / (f.n + f.glass), p = (4 * Math.PI * f.n * thickness(f)) / wl, c = Math.cos(p); return (a * a + b * b + 2 * a * b * c) / (1 + a * a * b * b + 2 * a * b * c); };
