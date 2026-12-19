import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
import { palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve, poly } from '../../engine/plot.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { driftPerPeriod, orbit, offshore, phaseSpeed, longSpeed, beachRun, pulseArea, pulseHeight, pulseLength } from '../../engine/physics/water.mjs';

export const DEFAULTS = {
  clip: 'speed', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus', text: true,
  lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'water',
};
// The cached simulation is read-only. Samples are two model seconds apart.
let beach;
function beachAt(t) {
  beach ??= beachRun();
  const start = 150, end = 480, rate = 25;
  const peak = beach.reduce((best, row, i) => row.land > beach[best].land ? i : best, 0);
  const elapsed = Math.max(0, t - 0.6);
  const pause = Math.min(2, Math.max(0, elapsed - (peak - start) / rate));
  const index = Math.min(end, start + Math.round(rate * (elapsed - pause)));
  return { index, peak, ...beach[index] };
}

export const CLIPS = { drift: { clip: 'drift' }, orbits: { clip: 'orbits' }, ellipses: { clip: 'ellipses' }, volume: { clip: 'volume' }, runup: { clip: 'runup' }, speed: { clip: 'speed' }, limit: { clip: 'limit' }, tsunami: { clip: 'tsunami' } };
export const duration = o => o?.clip === 'runup' ? 17 : o?.clip === 'tsunami' ? 14 : 12;
const TXT = {
  fi: {
    drift: ['Stokesin ajautuminen', 'Pisteet näyttävät paikat jakson välein. λ = 16 m'],
    perCycle: 'Siirtymä jaksossa', completed: 'Jaksoja',
    orbits: ['Miten vesi liikkuu aallossa?', 'Seuraa punaista kohoa ja kahta vedenalaista hiukkasta.'],
    ellipses: ['Pitkä aalto tuntuu pohjan lähellä', 'Vertaa vaakasuoraa ja pystysuoraa liikettä.'],
    paths: 'Radat suurennettuina', cork: 'Koho',
    deepNote: 'Aalto etenee oikealle. Hiukkasten radat pienenevät syvemmällä.',
    longNote: 'Lähellä pohjaa vesi liikkuu pääasiassa edestakaisin.',
    volume: ['Kuinka paljon vettä aallossa on?', 'Mittaamme lisäveden metrin levyisellä kaistalla.'],
    runup: ['Tsunami nousee rannalle', 'Vesimäärät yhtä rantametriä kohti.'],
    length: 'Aallon leveys', height: 'Huipun korkeus', mean: 'Keskikorkeus', measured: 'Mitattu lisävesi',
    stagesBeach: ['Aalto lähestyy', 'Vesi nousee maalle', 'Maalla on nyt eniten vettä', 'Vesi virtaa takaisin'],
    land: 'Maalla', sea: 'Lisävesi meressä', sum: 'Yhteensä', shore: 'Alkuperäinen rantaviiva', time: 'Aika (min)',
    speed: ['Pinta-aallon nopeus', 'Syvyys pysyy samana. Seuraa aaltojen harjanteita.'],
    limit: ['Pitkien aaltojen approksimaatio', 'Aallonpituus pysyy samana. Mitä jos vesi madaltuu?'],
    tsunami: ['Tsunamin synty ja eteneminen', 'Merenpohjan nopea nousu nostaa vesipatsasta.'],
    stages: ['Merenpohja kohoaa', 'Aallot etenevät eri suuntiin', 'Aalto hidastuu ja kasvaa matalikolla'],
    deep: 'Avomeri', shelf: 'Matalikko', exaggeration: 'Korkeuseroja on liioiteltu.',
    wavelength: 'Aallonpituus λ (m)', depth: 'Syvyys h (m)', speedAxis: 'Nopeus c (m/s)',
    estimate: 'Arvio', error: 'Virhe', exact: 'Tarkka',
  },
  en: {
    drift: ['Stokes drift', 'Dots mark positions one period apart. λ = 16 m'],
    perCycle: 'Drift per period', completed: 'Periods completed',
    orbits: ['How does water move in a wave?', 'Follow the red float and two submerged tracers.'],
    ellipses: ['Long waves reach down to the bed', 'Compare horizontal and vertical motion.'],
    paths: 'Magnified paths', cork: 'Float',
    deepNote: 'The wave travels right. Particle orbits shrink with depth.',
    longNote: 'Near the bed the water moves mostly back and forth.',
    volume: ['How much water is in a wave?', 'Measure the excess in a strip one metre wide.'],
    runup: ['A tsunami reaches the beach', 'Water volumes per metre of coastline.'],
    length: 'Pulse length', height: 'Peak height', mean: 'Mean elevation', measured: 'Excess measured',
    stagesBeach: ['The wave approaches', 'Water flows inland', 'Water volume on land peaks', 'Water flows back'],
    land: 'On land', sea: 'Excess at sea', sum: 'Total', shore: 'Original shoreline', time: 'Time (min)',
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
function drawFrame(opts = {}) {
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
  const single = !['speed','limit'].includes(o.clip), local = single ? t : t % 4;
  const paths = o.clip === 'orbits' || o.clip === 'ellipses';
  const opacity = o.caption || paths ? 1 : Math.min(1, local * 3, ((single ? dur : 4) - local) * 3);
  body.push(`<g opacity="${opacity}">`);
  const dashed = 'stroke-dasharray="8 9" opacity=".65"';
  const litres = v => (Math.round(v)*1000).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ') + ' l';
  const shade = (top,base) => body.push(`<path d="${poly([...top,...base.slice().reverse()].map(xy))}Z" fill="${P.extra}" opacity=".72"/>`);
  if (o.clip === 'drift') {
    const cycles = Math.min(3,Math.max(0,(t-0.8)/3));
    counts.cycles = cycles;
    body.push(ballDefs([ATOM_RED,ATOM_BLUE]));
    for (const [d,y,color] of [[0,435,ATOM_RED],[3,826,ATOM_BLUE]]) {
      const drift = driftPerPeriod(10,16,0.5,d);
      const at = u => {
        const { dx, dz } = orbit(10,16,0.5,d,2*Math.PI*u);
        return [600+268*(dx+u*drift), y-268*dz];
      };
      write(120,y+10,d === 0 ? T.cork : '3 m',45,color);
      line([[600,y-163],[600,y+163]],P.ink,2,dashed);
      line([[405,y],[1290,y]],P.ink,2,dashed);
      line(sample(300,u => at(cycles*u)),color,4);
      for (let i=0;i<=Math.floor(cycles);i++) {
        const [x0,y0] = at(i);
        body.push(ball(x0*k,y0*k,8*k,color,0.65));
      }
      const [x,yNow] = at(cycles);
      body.push(ball(x*k,yNow*k,18*k,color));
      write(1350,y-18,T.perCycle,34);
      write(1350,y+54,fmt(drift*100,1)+' cm',48,color);
    }
    write(120,995,T.completed + ' ' + Math.floor(cycles) + ' / 3',34);
  } else if (paths) {
    const short = o.clip === 'orbits', L = short ? 16 : 60;
    const phase = 2*Math.PI*t/(short ? 3 : 6), scale = 56;
    const centre = 680, level = 355;
    const state = (x,d) => orbit(10,L,0.5,d,phase-2*Math.PI*x/L);
    const point = (x,d) => {
      const p = state(x,d);
      return [centre+scale*(x+p.dx),level+scale*(d-p.dz)];
    };
    // Intersect the displaced surface with the two edges of the viewing window.
    const surface = sample(480,u => point(24*u-12,0));
    const boundary = x => {
      const j = surface.findIndex(p => p[0] >= x);
      const [x0,y0] = surface[j-1], [x1,y1] = surface[j];
      return [x,y0+(x-x0)*(y1-y0)/(x1-x0)];
    };
    water([boundary(120),...surface.filter(([x]) => x>120 && x<1240),boundary(1240)],
      [[120,915],[1240,915]]);
    line([[120,level],[1240,level]],P.ink,2,dashed);
    write(120,263,'λ = ' + L + ' m',36,P.accent);
    write(495,263,'h = 10 m',36,P.accent);
    write(855,263,'T = ' + fmt(L/phaseSpeed(10,L),1) + ' s',36,P.accent);
    write(1380,258,T.paths,36);
    body.push(ballDefs([ATOM_RED,ATOM_BLUE,P.extra]));
    const sphere = (x,y,r,c) => body.push(ball(x*k,y*k,r*k,c));
    const depths = [0,3,8];
    counts.markers = depths.map(d => state(0,d));
    depths.forEach((d,i) => {
      const color = [ATOM_RED,ATOM_BLUE,P.extra][i], p = counts.markers[i];
      // Faint neighbours make the difference in phase visible.
      for (let j = -4; j <= 4; j++) if (j) {
        const [x,y] = point(j*2.1,d);
        body.push(ball(x*k,y*k,7*k,color,0.45));
      }
      const drawPath = (x,y,s,r) => {
        const move = a => [x+s*p.a*Math.sin(a),y-s*p.b*Math.cos(a)];
        line(sample(96,u => move(u*2*Math.PI)),color,2,'opacity=".55"');
        line(sample(24,u => move(phase-(1-u)*1.5)),color,5);
        sphere(...move(phase),r,color);
      };
      drawPath(centre,level+d*scale,scale,14);
      const y = 380+i*224;
      line([[1390,y],[1650,y]],P.ink,1.8,dashed);
      line([[1520,y-76],[1520,y+76]],P.ink,1.8,dashed);
      drawPath(1520,y,140,11);
      write(1650,y+12,i === 0 ? T.cork : d+' m',33,color);
    });
    write(120,1005,short ? T.deepNote : T.longNote,36);
  } else if (o.clip === 'volume') {
    const f = Math.max(0, Math.min(1, (t-1)/7)), area = pulseArea(f);
    const top = u => [210+1500*u, 534-190*pulseHeight((u-0.5)*pulseLength)];
    water(sample(300,top), [[210,610],[1710,610]]);
    shade(sample(250,u => top(u*f)), [[210,534],[top(f)[0],534]]);
    line([[210,534],[1710,534]], P.ink, 2, dashed);
    line([top(f),[top(f)[0],534]], P.extra, 4);
    dot(...top(f));
    write(210,282,T.length + ' = 6000 m');
    write(1060,282,T.height + ' = 1 m');
    write(230,715,T.mean + ' = ' + fmt(0.5,1) + ' m',40,P.accent);
    write(230,810,'6000 m x ' + fmt(0.5,1) + ' m x 1 m = 3000 m³',44);
    write(230,940,T.measured,42);
    write(940,940,litres(area),52,P.extra);
    counts.area = area;
  } else if (o.clip === 'runup') {
    const { index, peak, sea, land, depth } = beachAt(t);
    const x = m => 120 + (m+1000)*1680/1800, y = z => 460-42*z;
    const points = Array.from(depth, (d,i) => {
      const m = 4*i-998;
      return [x(m),y(m/200+d)];
    });
    const edge = depth.findLastIndex(d => d > 0.01);
    const end = points[edge][0], ground = m => [x(m),y(m/200)];
    const toe = ground(edge*4-998);
    water(points.slice(0,edge+1), [ground(-1000),toe]);
    if (edge >= 250) shade([[x(0),points[250][1]], ...points.slice(250,edge+1)], [ground(0),toe]);
    line([ground(-1000),ground(800)], P.ink, 4);
    line([[120,y(0)],ground(0)], P.ink, 2, dashed);
    line([[x(0),300],[x(0),655]],P.ink,3,dashed);
    dot(end,points[edge][1]);
    write(120,277,T.stagesBeach[index < 180 ? 0 : index < peak ? 1 : index === peak ? 2 : 3],41,P.accent);
    write(1280,277,'t = ' + fmt(index/30,1) + ' min',38);
    write(1080,620,T.shore,32);
    write(140,535,T.exaggeration,28);
    const pl = plot(P,o,{x:225*k,y:765*k,w:610*k,h:164*k,k,xlim:[5,16],ylim:[0,750],
      xlabel:T.time, ylabel:T.land + ' (1000 l)',ticks:{x:[5,10,15].map(v=>[v,String(v)]),y:[0,300,600].map(v=>[v,String(v)])}});
    body.push(pl.axes,curve(beach.slice(150,index+1).map((a,i)=>[5+i/30,a.land]),pl.tf,P.accent,4,k));
    const marker = pl.tf([index/30,land]);
    dot(marker[0]/k,marker[1]/k);
    for (const [j,name,value,color] of [[0,T.sea,sea,P.accent],[1,T.land,land,P.extra],[2,T.sum,sea+land,P.ink]]) {
      write(975,775+j*94,name,36,color);
      write(1370,775+j*94,litres(value),40,color);
    }
    Object.assign(counts,{sea,land,seconds:index*2});
  } else if (!single) {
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

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'drift': [0.8, 2.3, 3.8, 9.8],
  'orbits': [0.0, 0.75, 1.5, 2.25],
  'ellipses': [0.0, 0.75, 1.5, 2.25],
  'volume': [1.0, 3.0, 5.5, 8.0],
  'runup': [1.0, 6.0, 10.0, 15.0],
  'speed': [0.5, 3.0, 7.0, 11.0],
  'limit': [0.5, 3.0, 7.0, 11.0],
  'tsunami': [0.8, 2.0, 7.0, 12.7],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
