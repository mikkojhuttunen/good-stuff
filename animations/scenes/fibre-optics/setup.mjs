// Glass 1.50; a thick fibre with core 1.48 and cladding 1.46 (50 µm); a sea cable of 1173 km with 0.2 dB/km; a field and a marsh.
import { refract } from '../../engine/physics/optics/snell.mjs';
export const GLASS = 1.5, FIBRE = { n1: 1.48, n2: 1.46 }, CORE = 5e-5, KM = 1173, LOSS = 0.2, NG = 1.468, MARSH = { h1: 100, h2: 200, d: 300, v1: 3, v2: 1.2 };
export const D = Math.PI / 180, polar = (x, y, r, a, side = 1, down = 1) => [x + side * r * Math.sin(a * D), y + down * r * Math.cos(a * D)];   // a: angle from the normal
// A value that rests at stops[i] and moves to the next between the times [a, b].
export const steps = (s, stops, times) => { let v = stops[0]; times.forEach(([a, b], i) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))), z = u * u * (3 - 2 * u); v += (stops[i + 1] - stops[i]) * z; }); return v; };
export { refract };
