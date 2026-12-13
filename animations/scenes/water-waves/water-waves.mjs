import { palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve, poly } from '../../engine/plot.mjs';
import { offshore, phaseSpeed, longSpeed, propagate } from '../../engine/physics/water.mjs';

export const DEFAULTS = {
  clip: 'speed', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus', text: true,
  lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'water',
};
export const CLIPS = { speed: { clip: 'speed' }, limit: { clip: 'limit' }, tsunami: { clip: 'tsunami' } };
export const duration = o => o?.clip === 'tsunami' ? 14 : 12;
const TXT = {
  fi: {
    speed: ['Pinta-aallon nopeus', 'Syvyys pysyy samana. Seuraa aaltojen harjanteita.'],
    limit: ['Pitkien aaltojen approksimaatio', 'Aallonpituus pysyy samana. Mitä jos vesi madaltuu?'],
    tsunami: ['Tsunamin synty ja eteneminen', 'Merenpohjan nopea nousu nostaa vesipatsasta.'],
    stages: ['Merenpohja kohoaa', 'Aallot etenevät eri suuntiin', 'Aalto hidastuu ja kasvaa matalikolla'],
    deep: 'Avomeri', shelf: 'Matalikko', exaggeration: 'Korkeuseroja on liioiteltu.',
    wavelength: 'Aallonpituus λ (m)', depth: 'Syvyys h (m)', speedAxis: 'Nopeus c (m/s)',
    estimate: 'Arvio', error: 'Virhe', exact: 'Tarkka',
  },
  en: {
    speed: ['Surface wave speed', 'Depth stays fixed. Follow the crests.'],
    limit: ['The long-wave approximation', 'Wavelength stays fixed. What if the water gets shallower?'],
    tsunami: ['How a tsunami forms and travels', 'Rapid seabed uplift raises the water column.'],
    stages: ['The seabed rises', 'Waves travel in both directions', 'The wave slows and grows over the shelf'],
    deep: 'Open ocean', shelf: 'Shallow shelf', exaggeration: 'Vertical distances are exaggerated.',
    wavelength: 'Wavelength λ (m)', depth: 'Depth h (m)', speedAxis: 'Speed c (m/s)',
    estimate: 'Estimate', error: 'Error', exact: 'Exact',
  },
};

const sample = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), T = TXT[o.lang] || TXT.en;
  const k = o.width / 1920, dur = duration(o), t = o.t % dur, body = [], counts = {};
  const fmt = (v, digits = 2) => v.toFixed(digits).replace('.', o.lang === 'fi' ? ',' : '.');
  const write = (x, y, s, size = 38, color = P.ink) => body.push(label(P, o, x*k, y*k, s, size, color));
  const xy = ([x, y]) => [x*k, y*k];
  const line = (pts, color, width = 3, extra = '') => body.push(curve(pts, xy, color, width, k, extra));
  const dot = (x, y) => body.push(glowDot(style(o), P, x*k, y*k, 11*k, P.extra));
  function water(top, bed) {
    body.push(`<path d="${poly([...top, ...bed.slice().reverse()].map(xy))}Z" fill="${P.lens || P.accent}" opacity=".6"/>`);
    line(bed, P.ink, 4);
    line(top, P.accent, 5);
  }
  function root(x, y, s, w, color) {
    if (!o.text) return;
    line([[x,y-14],[x+9,y-19],[x+20,y+4],[x+33,y-46],[x+w,y-46]], color, 3);
    write(x+42, y, s, 40, color);
  }
  const sea = o.clip === 'tsunami', local = sea ? t : t % 4;
  const opacity = Math.min(1, local * 3, ((sea ? dur : 4) - local) * 3);
  body.push(`<g opacity="${opacity}">`);
  if (!sea) {
    const limit = o.clip === 'limit', j = Math.floor(t / 4);
    const h = limit ? [20, 5, 1][j] : 10, L = limit ? 100 : [15, 40, 100][j];
    const c = phaseSpeed(h, L), estimate = longSpeed(h);
    Object.assign(counts, { h, L, c, estimate });
    write(120, 280, 'h = ' + h + ' m', 40, P.accent);
    write(510, 280, 'λ = ' + L + ' m', 40, P.accent);
    write(990, 280, 'c =', 42, P.main);
    root(1085, 280, '(gλ / 2π) tanh(2πh / λ)', 520, P.main);
    const floor = 410 + 8*h;
    water(sample(880, u => [120+1680*u, 385-23*Math.cos(2*Math.PI*(220*u-2*c*local)/L)]),
      [[120,floor],[1800,floor]]);
    line([[120,385],[1800,385]], P.ink, 2, 'stroke-dasharray="7 9" opacity=".4"');
    const max = limit ? 25 : 120, ymax = limit ? 16 : 12;
    const pl = plot(P, o, { x: 220*k, y: 680*k, w: 870*k, h: 245*k, k,
      xlim: [0,max], ylim: [0,ymax], xlabel: limit ? T.depth : T.wavelength, ylabel: T.speedAxis,
      ticks: { x: sample(limit ? 5 : 6, u => [u*max, String(Math.round(u*max))]),
        y: sample(ymax/4, u => [u*ymax, String(u*ymax)]) } });
    body.push(pl.axes);
    const graph = fn => sample(300, u => [u*max, u === 0 ? 0 : fn(u*max)]);
    if (limit) body.push(curve(graph(longSpeed), pl.tf, P.accent, 5, k));
    body.push(curve(graph(x => limit ? phaseSpeed(x, L) : phaseSpeed(h, x)), pl.tf, P.main, 5, k));
    const [x,y] = pl.tf([limit ? h : L,c]);
    line([[x/k,925],[x/k,y/k]], P.ink, 2, 'stroke-dasharray="6 8" opacity=".5"');
    dot(x/k,y/k);
    write(1210, 710, (limit ? T.exact : 'c') + ' = ' + fmt(c) + ' m/s', 41, P.main);
    if (limit) {
      write(1210, 802, T.estimate + ' = ' + fmt(estimate) + ' m/s', 39, P.accent);
      write(1210, 890, T.error + ' = ' + fmt(100*(estimate/c-1)) + ' %', 39, P.extra);
      write(1210, 640, 'c', 42, P.accent);
      if (o.text) {
        for (const y of [619,631]) line(sample(30, u => [1255+36*u,y-4*Math.sin(2*Math.PI*u)]), P.accent);
      }
      root(1305,640,'gh',110,P.accent);
      write(1210, 980, '2πh / λ = ' + fmt(2*Math.PI*h/L, 3), 34);
    } else {
      write(1210, 815, 'g = ' + fmt(9.81) + ' m/s²', 38);
      write(1210, 910, 'T = λ / c = ' + fmt(L/c) + ' s', 38);
    }
  } else {
    // TSUNAMI
    // Slow down the source, then advance six model minutes per video second.
    const seconds = Math.min(4000, t < 2 ? t*60 : 120 + (t-2)*360);
    const { points, crest } = offshore(seconds);
    const speed = longSpeed(crest.h);
    Object.assign(counts, { seconds, crest, speed });
    const px = x => 600 + 2*x, py = z => 470 - 64*z;
    const surface = points.filter((p,i) => i % (p.h < 500 ? 2 : 5) === 0).map(p => [px(p.x), py(p.z)]);
    const bed = points.filter((p,i) => i % 10 === 0).map(p => [px(p.x), 550 + 0.06*p.h - 35*p.uplift]);
    water(surface, bed);
    const guide = 'stroke-dasharray="8 9" opacity=".55"';
    line([[120,470],[1800,470]], P.ink, 2, guide);
    line([[300,790],[900,790]], P.ink, 2, guide);
    dot(px(crest.x), py(crest.z));
    write(120, 276, T.stages[seconds < 120 ? 0 : seconds < 870 ? 1 : 2], 44, P.accent);
    write(1410, 276, 't = ' + fmt(seconds/60,1) + ' min', 38);
    write(150, 637, T.deep, 38, P.accent);
    write(150, 697, '4000 m', 36);
    write(1480, 639, T.shelf, 38, P.accent);
    write(1480, 699, '100 m', 36);
    write(120, 899, 'h = ' + fmt(crest.h,0) + ' m', 42, P.extra);
    write(660, 899, 'c =', 42, P.ink);
    root(756,899,'gh',110,P.ink);
    write(904,899,'= ' + fmt(speed,1) + ' m/s',42,P.extra);
    write(1390,899,fmt(speed*3.6,0) + ' km/h',42,P.extra);
    write(120, 997, T.exaggeration, 32);
  }
  body.push('</g>', words(P, o, o.labels || T[o.clip]));
  return { svg: svgDoc(P, o, body.join(''), o.clip), counts, box: [0,0,o.width,o.height], dur };
}
