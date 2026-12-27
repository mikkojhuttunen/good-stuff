// Demo of engine/magnets.mjs and physics/magnetics.mjs. Not a published scene.
//   node animations/engine/export-frames.mjs animations/engine/demos/magnets.mjs --clips parts,through,inout,generator,wire --palette bench --style plain --lang fi --fps 25 --out DIR
import { palette, words, svgDoc, anchoredLabel, BASE, clamp01, eio, seg, r1 } from '../core.mjs';
import { plot, curve } from '../plot.mjs';
import { drawPart, materials } from '../circuit.mjs';
import * as D from '../magnets.mjs';
import { magnet, induced, rotatingLoop, wireB } from '../physics/magnetics.mjs';

const TXT = {
  en: { parts: ['Magnets, coils and machines', 'The parts of the drawing tool'], through: ['A magnet goes through a coil', 'The voltage shows how fast the flux changes'], inout: ['In, wait, out', 'A magnet at rest gives no voltage'], generator: ['A turning loop makes alternating voltage', 'Half a turn later the voltage has changed its sign'], wire: ['A current turns compasses', 'Change the direction of the current and the needles turn round'],
    names: ['bar magnet', 'compass', 'field out and in', 'wires', 'coil', 'meter', 'turning loop', 'transformer', 'eddy currents'], time: 'time (s)', flux: 'magnetic flux (Wb)', volt: 'voltage (mV)', u: 'voltage (V)', cur: 'current', slow: 'The earth’s field turns the needles up when there is no current' },
  fi: { parts: ['Magneetit, käämit ja koneet', 'Piirtotyökalun osat'], through: ['Magneetti kulkee käämin läpi', 'Jännite kertoo, kuinka nopeasti magneettivuo muuttuu'], inout: ['Sisään, odota, ulos', 'Paikallaan oleva magneetti ei synnytä jännitettä'], generator: ['Pyörivä silmukka tuottaa vaihtojännitteen', 'Puolen kierroksen päästä jännite on vaihtanut suuntaa'], wire: ['Virta kääntää kompassit', 'Kun virran suunta vaihtuu, neulat kääntyvät toisin päin'],
    names: ['sauvamagneetti', 'kompassi', 'kenttä ulos ja sisään', 'johtimet', 'käämi', 'mittari', 'pyörivä silmukka', 'muuntaja', 'pyörrevirrat'], time: 'aika (s)', flux: 'magneettivuo (Wb)', volt: 'jännite (mV)', u: 'jännite (V)', cur: 'virta', slow: 'Ilman virtaa Maan kenttä kääntää neulat ylöspäin' },
};
const DUR = { parts: 8, through: 8, inout: 8, generator: 8, wire: 10 };
export const CLIPS = Object.fromEntries(Object.keys(DUR).map(n => [n, { clip: n }]));
export const duration = (o = {}) => DUR[o.clip] || 8;

// One magnet and one coil for the two induction clips. 1 cm is 36 px in the picture.
const PX = 36, MAG = magnet({ Br: 1.2, a: 0.0111, L: 0.0889 }), COIL = { N: 300, r: 0.0333, l: 0.0722 };
const LINES = [1, -1].flatMap(s => MAG.lines({ n: 5, zMax: 0.2, rhoMax: 0.075 }).flatMap(l => (l.closed ? [l.pts] : [l.pts, l.pts.slice().reverse().map(([z, r]) => [-z, r])])).map(l => l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map(([z, r]) => [z, s * r])));
const MOVE = { through: t => -0.16 + 0.32 * clamp01((t - 1) / 6), inout: t => -0.16 + 0.16 * (eio(seg(t, 0.8, 2.6)) - eio(seg(t, 4.6, 6.4))) };
const RUN = {}; const run = clip => (RUN[clip] ||= induced(MAG, COIL, MOVE[clip], { tEnd: 8, dt: 0.04, R: 100 }));

export function frame(opts = {}) {
  const o = { ...BASE, clip: 'parts', palette: 'bench', style: 'plain', ...opts }, P = palette(o.palette), k = o.width / 1920, T = TXT[o.lang] || TXT.en, d = duration(o), t = ((o.t % d) + d) % d, out = [];
  const num = (x, n) => x.toFixed(n).replace('.', o.lang === 'fi' ? ',' : '.').replace('-', '−'), say = (x, y, s, size = 32, c = P.ink, a = 'middle') => out.push(anchoredLabel(P, o, x * k, y * k, s, size, c, a)), dot = (tf, p) => { const q = tf(p); return '<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(11 * k) + '" fill="' + P.extra + '"/>'; };
  if (o.clip === 'parts') {
    const cell = i => [(260 + (i % 5) * 350) * k, (i < 5 ? 390 : 780) * k], at = (i, draw) => { const [x, y] = cell(i); out.push(draw(x, y)); say(x / k, y / k + 190, T.names[i], 32); };
    at(0, (x, y) => D.barMagnet(P, o, { x, y, k, length: 230, width: 64 })); at(1, (x, y) => D.compass(P, o, { x, y, k, r: 70, turn: 65 }));
    at(2, (x, y) => D.page(P, o, { k, dir: 1, r: 18, pts: [-90, -30].flatMap(a => [-60, 0, 60].map(b => [x + a * k, y + b * k])) }) + D.page(P, o, { k, dir: -1, r: 18, pts: [30, 90].flatMap(a => [-60, 0, 60].map(b => [x + a * k, y + b * k])) }));
    at(3, (x, y) => D.currentWire(P, o, { x: x - 60 * k, y, k, r: 42, dir: 1 }) + D.currentWire(P, o, { x: x + 60 * k, y, k, r: 42, dir: -1 }));
    at(4, (x, y) => { const c = D.coil(P, o, { x, y: y - 10 * k, k, length: 200, radius: 80, turns: 7, e: 20, lead: 30 }); return c.back + c.front; });
    at(5, (x, y) => D.galvanometer(P, o, { x, y, k, value: 0.5 })); at(6, (x, y) => D.loop3d(P, o, { x, y, k, angle: 30, half: 85, depth: [70, -46] }).svg);
    at(7, (x, y) => D.transformer(P, o, { x, y, k, n1: 7, n2: 3 }).svg); at(8, (x, y) => D.eddyPlate(P, o, { x, y, k, r: 130 }));
  } else if (o.clip === 'through' || o.clip === 'inout') {
    const R = run(o.clip), s = R.at(t), cx = 960 * k, cy = 420 * k, mx = cx + s.z * 100 * PX * k, uMax = 1.15 * Math.max(...R.rows.map(r => Math.abs(r.u))) * 1000, fMax = 1.12 * Math.max(...R.rows.map(r => r.flux));
    const C = D.coil(P, o, { x: cx, y: cy, k, length: 260, radius: 120, turns: 8, lead: 46, moved: s.q * 4e5 }), mag = D.barMagnet(P, o, { x: mx, y: cy, k, length: 320, width: 80 });
    out.push(D.fieldLines(P, o, { lines: LINES, k, op: 0.55, tf: ([z, r]) => [mx + z * 100 * PX * k, cy - r * 100 * PX * k], keep: ([x, y]) => x > 60 * k && x < 1860 * k && y > 225 * k && y < 625 * k }));
    const my = 760, [A, B] = C.ends, wire = (p, x) => '<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + 'L' + r1(p[0]) + ' ' + 640 * k + 'L' + x * k + ' ' + 640 * k + 'L' + x * k + ' ' + 700 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-linejoin="round"/>';
    out.push(C.back, mag, wire(A, 914), wire(B, 1006), C.front, D.galvanometer(P, o, { x: 960 * k, y: my * k, k, value: (s.u * 1000) / uMax }));
    say(960, 890, num(Math.abs(s.u * 1000) < 0.5 ? 0 : s.u * 1000, 0) + ' mV', 40);
    const g1 = plot(P, o, { x: 230 * k, y: 730 * k, w: 480 * k, h: 200 * k, xlim: [0, 8], ylim: [0, fMax], xlabel: T.time, ylabel: T.flux, k, ticks: { x: [[0, '0'], [8, '8']] } }), g2 = plot(P, o, { x: 1230 * k, y: 730 * k, w: 480 * k, h: 200 * k, xlim: [0, 8], ylim: [-uMax, uMax], xlabel: T.time, ylabel: T.volt, k, ticks: { x: [[0, '0'], [8, '8']], y: [[0, '0']] } }), past = R.rows.filter(r => r.t <= t);
    const zero = [g2.tf([0, 0]), g2.tf([8, 0])]; out.push('<path d="M' + zero.map(p => p.map(r1).join(' ')).join('L') + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 2 * k + '" stroke-dasharray="' + 2 * k + ' ' + 9 * k + '"/>');
    for (const [g, f, c] of [[g1, r => r.flux, P.accent], [g2, r => r.u * 1000, P.main]]) out.push(g.axes, past.length > 1 ? curve(past.map(r => [r.t, f(r)]), g.tf, c, 5, k) : '', dot(g.tf, [t, f(s)]));
  } else if (o.clip === 'generator') {
    const w = (2 * Math.PI) / 4, G = { N: 100, B: 0.25, S: 0.02, w }, s = rotatingLoop(G, t), top = 1.2 * G.N * G.B * G.S * w, cx = 480, cy = 520, M = materials(P);
    out.push(D.poleShoe(P, o, { x: (cx - 290) * k, y: cy * k, k, pole: 'N' }));
    for (const dy of [-80, 0, 80]) out.push(D.fieldLines(P, o, { k, op: 0.5, lines: [[[cx - 160, cy + dy], [cx - 60, cy + dy], [cx + 60, cy + dy], [cx + 130, cy + dy], [cx + 228, cy + dy]]], tf: p => [p[0] * k, p[1] * k], mark: 0.8 }));
    // The marks swing to and fro with the charge that has passed: q is proportional to the change of flux.
    const L = D.loop3d(P, o, { x: cx * k, y: cy * k, k, half: 95, depth: [66, -43], angle: (s.angle * 180) / Math.PI, moved: 70 * (1 - Math.cos(s.angle)) });
    out.push(L.svg, D.poleShoe(P, o, { x: (cx + 290) * k, y: cy * k, k, pole: 'S', side: -1 }));
    // Slip rings and leads to a lamp; its brightness follows the power.
    const S = D.slipRings(P, o, { x: cx * k, y: cy * k, k, depth: [66, -43], ends: L.ends }), [b1, b2] = S.brushes, ly = 860, pt = (x, y) => r1(x) + ' ' + r1(y);
    out.push(S.svg, '<path d="M' + pt(...b2) + 'L' + pt(b2[0], ly * k) + 'L' + pt((cx - 60) * k, ly * k) + 'M' + pt(...b1) + 'L' + pt(b1[0], (cy + 190) * k) + 'L' + pt((cx + 60) * k, (cy + 190) * k) + 'L' + pt((cx + 60) * k, ly * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '" stroke-linejoin="round"/>');
    out.push(drawPart(P, o, 'lamp', { x: cx * k, y: ly * k, k, lead: 60, look: 'symbol', on: (s.u / (top / 1.2)) ** 2 }));
    const g = plot(P, o, { x: 1040 * k, y: 380 * k, w: 700 * k, h: 400 * k, xlim: [0, 8], ylim: [-top, top], xlabel: T.time, ylabel: T.u, k, ticks: { x: [[0, '0'], [4, '4'], [8, '8']], y: [[0, '0']] } }), pts = Array.from({ length: 161 }, (_, i) => (i * 8) / 160), z = [g.tf([0, 0]), g.tf([8, 0])];
    out.push('<path d="M' + z.map(p => p.map(r1).join(' ')).join('L') + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 2 * k + '" stroke-dasharray="' + 2 * k + ' ' + 9 * k + '"/>', g.axes, curve(pts.map(x => [x, rotatingLoop(G, x).u]), g.tf, P.main, 3, k, 'stroke-opacity=".25"'), t > 0.1 ? curve([...pts.filter(x => x < t), t].map(x => [x, rotatingLoop(G, x).u]), g.tf, P.main, 5, k) : '', dot(g.tf, [t, s.u]));
  } else {
    const I = 10 * Math.sin((2 * Math.PI * t) / 10), cx = 800, cy = 590, r = 210, EARTH = 15e-6, b = wireB(I, 0.05);
    out.push([0.62, 1, 1.42].map(f => '<circle cx="' + cx * k + '" cy="' + cy * k + '" r="' + r1(r * f * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + 3 * k + '" stroke-opacity="' + r1(6 * Math.abs(I) / f / 10) / 10 + '" stroke-dasharray="' + 14 * k + ' ' + 12 * k + '"/>').join(''));
    // At angle a round the wire the field points along (-sin a, cos a) for a current out of the page; the earth's field points up.
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; out.push(D.compass(P, o, { x: (cx + r * Math.cos(a)) * k, y: (cy - r * Math.sin(a)) * k, k, r: 46, turn: (Math.atan2(b * Math.cos(a) + EARTH, -b * Math.sin(a)) * 180) / Math.PI })); }
    out.push(D.currentWire(P, o, { x: cx * k, y: cy * k, k, r: 44, dir: Math.abs(I) < 0.15 ? 0 : Math.sign(I) })); say(1240, 540, T.cur, 40, P.ink, 'start'); say(1240, 610, num(Math.abs(I) < 0.05 ? 0 : I, 1) + ' A', 60, P.extra, 'start'); say(120, 1000, T.slow, 30, P.ink, 'start');
  }
  const op = o.clip === 'parts' ? 1 : clamp01(Math.min(t * 3, (d - t) * 3));
  return { svg: svgDoc(P, o, '<g opacity="' + Math.round(op * 100) / 100 + '">' + out.join('') + '</g>' + words(P, o, T[o.clip]), o.clip), counts: {}, box: [0, 0, o.width, o.height], dur: d };
}
