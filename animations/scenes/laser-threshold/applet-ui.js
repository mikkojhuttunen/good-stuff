// applet-ui.js: live laser-threshold applet (slider for pump and output mirror). Inlined by
// build-applet.mjs after core.mjs and laser-threshold.mjs. URL options:
//   ?mode=pulse|photons  &pump=0.6  &R=0.4  &ui=0 (hide controls, e.g. in OBS)  &text=0
//   &palette=slide  &style=chalk  &lang=fi  &transparent=1  &speed=1  &plot=0
// Keys: ←/→ pump, ↑/↓ output mirror R, M mode, Space pause, 0 reset. PgUp/PgDn go to the parent
// so a clicker keeps working while the applet has focus.
(() => {
  const q = new URLSearchParams(location.search || location.hash.slice(1));
  const o = { ...DEFAULTS, width: 1920, height: 1080, text: q.get('text') !== '0', transparent: q.get('transparent') === '1',
    palette: q.get('palette') || 'nightlab', style: q.get('style') || 'glow', lang: q.get('lang') || 'en',
    Rout: +(q.get('R') || DEFAULTS.Rout), uid: 'app' };
  let mode = q.get('mode') === 'photons' ? 'photons' : 'pulse', pump = +(q.get('pump') || 0.6), speed = +(q.get('speed') || 1);
  const showPlot = q.get('plot') !== '0', view = document.getElementById('v');
  const fi = o.lang === 'fi', L = fi
    ? { pump: 'pumppaus', R: 'ulostulopeilin R', mode: 'pulssi / fotonit', reset: 'alusta', pause: 'tauko', gain: 'vahvistus', loss: 'häviöt', out: 'ulos', power: 'lähtöteho', thr: 'kynnys', below: 'kynnyksen alapuolella', above: 'laseroi', at: 'kynnyksellä', pulse: 'pulssi', photons: 'fotonit', title: 'Laserin kynnys' }
    : { pump: 'pump', R: 'output mirror R', mode: 'pulse / photons', reset: 'reset', pause: 'pause', gain: 'gain', loss: 'loss', out: 'out', power: 'output power', thr: 'threshold', below: 'below threshold', above: 'lasing', at: 'at threshold', pulse: 'pulse', photons: 'photons', title: 'Laser threshold' };
  const k = 1, G = geom(860, 420, 560, k);
  let sim, t = 0, paused = false, qAvg = 0, outs = [];
  function reset() {
    t = 0; qAvg = 0; outs = [];
    sim = mode === 'pulse' ? new PacketSim(o, G, { I0: 0.05, sat: true }) : new PhotonSim({ ...o, seed: (Date.now() % 100000) }, G);
  }
  function setR(r) { o.Rout = Math.max(0.05, Math.min(0.98, r)); sim.o.Rout = o.Rout; sim.p = lightPath(G, sim.o); }
  reset();

  // controls
  const ui = document.getElementById('ui');
  if (q.get('ui') === '0') ui.hidden = true;
  ui.innerHTML = '<label>' + L.pump + ' <input id="pump" type="range" min="0" max="3" step="0.01"><b id="pv"></b></label>' +
    '<label>' + L.R + ' <input id="rr" type="range" min="0.1" max="0.95" step="0.01"><b id="rv"></b></label>' +
    '<button id="md"></button><button id="ps">' + L.pause + '</button><button id="rs">' + L.reset + '</button>';
  const $ = (id) => document.getElementById(id);
  const sync = () => { $('pump').value = pump; $('pv').textContent = pump.toFixed(2); $('rr').value = o.Rout; $('rv').textContent = Math.round(o.Rout * 100) + ' %'; $('md').textContent = mode === 'pulse' ? L.pulse + ' → ' + L.photons : L.photons + ' → ' + L.pulse; };
  $('pump').oninput = (e) => { pump = +e.target.value; sync(); };
  $('rr').oninput = (e) => { setR(+e.target.value); sync(); };
  $('md').onclick = () => { mode = mode === 'pulse' ? 'photons' : 'pulse'; reset(); sync(); };
  $('ps').onclick = () => { paused = !paused; };
  $('rs').onclick = () => { reset(); };
  sync();
  addEventListener('keydown', (e) => {
    const kk = e.key;
    if (kk === 'PageDown' || kk === 'PageUp') { if (parent !== window) parent.postMessage({ laserApplet: kk }, '*'); return; }
    if (kk === 'ArrowRight') pump = Math.min(3, pump + 0.05); else if (kk === 'ArrowLeft') pump = Math.max(0, pump - 0.05);
    else if (kk === 'ArrowUp') setR(o.Rout + 0.02); else if (kk === 'ArrowDown') setR(o.Rout - 0.02);
    else if (kk === 'm' || kk === 'M') { mode = mode === 'pulse' ? 'photons' : 'pulse'; reset(); }
    else if (kk === ' ') paused = !paused; else if (kk === '0') reset(); else return;
    e.preventDefault(); sync();
  });

  const P = palette(o.palette), st = style(o), T = (TXT[o.lang] || TXT.en);
  let last = performance.now();
  function tick(now) {
    let real = Math.min(0.1, (now - last) / 1000) * speed; last = now;
    if (!paused) {
      const dt = mode === 'pulse' ? 0.002 : 0.01;
      for (let s = 0; s < real; s += dt) {
        sim.step(dt, pump); t += dt;
        const qi = mode === 'pulse' ? sim.I : sim.qEquiv();
        qAvg += Math.min(1, dt / o.Trt) * (qi - qAvg);
      }
    }
    view.innerHTML = draw(); requestAnimationFrame(tick);
  }
  function draw() {
    const kap = kappaOf(o), Iref = steady(2.5, kappaOf({ Rout: 0.4, Rback: o.Rback }), o.beta).q, b = [], xMax = 1890;
    let state;
    if (mode === 'pulse') {
      const s0 = sim, tau = s0.tau, I = s0.I, g = s0.g == null ? pump : s0.g;
      state = { g, g0: pump, packet: { tauAt: (tt) => tau + (tt - t), ampAt: () => Math.min(1.6, Math.sqrt(I / Iref)), gAt: () => g } };
    } else {
      const sn = sim.snapshot();
      state = { g: sn.g == null ? pump : sn.g, g0: pump, balls: [{ snap: sn, op: 1 }] };
    }
    b.push(scene(P, o, st, G, t, state, xMax));
    b.push(mirrorLabels(P, o, G, T));
    b.push(bars(P, o, st, T, 300, 720, 240, state.g, pump, 1));
    const word = state.g < kap * 0.97 && qAvg < 0.05 ? L.below : qAvg > 0.08 && pump > kap * 1.03 ? L.above : L.at;
    b.push(lab(80, 120, L.title, 54, P.ink) + lab(80, 170, word + ' · ' + L.gain + ' ' + state.g.toFixed(2) + ' · ' + L.loss + ' ' + kap.toFixed(2) + (mode === 'photons' ? ' · ' + L.out + ' ' + sim.outCount : ''), 30, P.ink, 0.8));
    if (showPlot) b.push(plot(P, 1260, 560, 560, 290, kap));
    return svgDoc(P, o, b.join(''), L.title);
  }
  function lab(x, y, s, size, col, op = 1) { if (!o.text) return ''; return '<text x="' + x + '" y="' + y + '" font-family="' + fontFamily(o) + '" font-weight="700" font-size="' + size + '" fill="' + col + '" fill-opacity="' + op + '">' + esc(s) + '</text>'; }
  // output vs pump: steady-state theory for the current mirrors + live (round-trip averaged) dot
  function plot(P, x0, y0, w, h, kap) {
    const gmax = 3, qmax = Math.max(0.5, steady(gmax, kap, o.beta).q * 1.15), X = (g) => x0 + w * g / gmax, Y = (qq) => y0 + h - h * Math.min(1.05, qq / qmax);
    const pts = []; for (let i = 0; i <= 120; i++) { const g = gmax * i / 120; pts.push([X(g), Y(steady(g, kap, o.beta).q)]); }
    return '<path d="' + poly([[x0, y0], [x0, y0 + h], [x0 + w, y0 + h]]) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="3"/>' +
      '<line x1="' + r1(X(kap)) + '" y1="' + y0 + '" x2="' + r1(X(kap)) + '" y2="' + (y0 + h) + '" stroke="' + P.accent + '" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="10 8"/>' +
      '<path d="' + poly(pts) + '" fill="none" stroke="' + P.main + '" stroke-opacity=".55" stroke-width="4"/>' +
      glowDot(st, P, X(pump), Y(qAvg), 11, P.accent) +
      lab(x0 + 10, y0 - 10, L.power, 26, P.main) + lab(x0 + w - 70, y0 + h + 38, L.pump + ' →', 26, P.ink, 0.8) + lab(X(kap) - 50, y0 + h + 38, L.thr, 24, P.accent);
  }
  requestAnimationFrame(tick);
})();
