// A sled of 40 kg, a rope with 50 N at 30 degrees, 35 N of friction, 10 m of snow; a hill 5 m high; a loop of 0.04 m2 in 0.5 T.
import { work, speedAfter, along, flux } from '../../engine/physics/work.mjs';
export const F = 50, DEG = 30, FR = 35, M = 40, S = 10, B = 0.5, AREA = 0.04, H = 5, W = 9.2, G = 9.81;
export const pull = (s, d = DEG) => work(F, s, d), rub = s => work(FR, s, 180), net = s => pull(s) + rub(s), vEnd = speedAfter(net(S), M), phi = d => 1000 * flux(B, AREA, d);   // mWb
const N = 300; export const STRAIGHT = Array.from({ length: N + 1 }, (_, i) => [(W * i) / N, (H * i) / N]), WAVY = STRAIGHT.map(([x, y], i) => [x, y + 1.25 * Math.sin((3 * Math.PI * i) / N)]);
export const RUNS = [STRAIGHT, WAVY].map(p => along(p, [0, -M * G])), LENGTHS = RUNS.map(r => r[N].L), STEPS = N;
