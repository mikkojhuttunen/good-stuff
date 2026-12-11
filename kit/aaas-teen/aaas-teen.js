/* AAAS Teen: drawing helpers. v1.0
   Vanilla JS, no dependencies. Each helper returns an SVG string.
   Usage:
     const A = AAASTeen, id = 'fig1';
     el.innerHTML = A.svg(id, '0 0 520 220', 'Prism',
        A.edge('M200,40 L140,150 L260,150 Z', 'url(#'+id+'-prism)') +
        A.ray(id, 40,128, 167,100, {role:'white'}) +
        A.label(60,150,'white light'));
   Stroke sizes are in units of a 520-wide viewBox. Scale through the viewBox. */
(function (root) {
  var T = {
    c: { paper:'#FFFFFF', ink:'#333333', outline:'#1B1919', construct:'#808180',
         navy:'#3B4992', red:'#EE0000', green:'#008B45', purple:'#631879', teal:'#008280', marker:'#E8C547',
         gridPale:'#CCCCCC', greyLight:'#999999' },
    role: { lead:'#3B4992', key:'#EE0000', second:'#008B45', third:'#631879', white:'#333333' },
    spectrum: { long:'#EE0000', mid:'#008B45', short:'#3B4992' },
    w: { outline:2, edge:2.6, ray:3.6, wave:2.2, construct:1.6 },
    dash: '7 5', as: [19, 14], dot: 3.6, fs: 17, halo: 5,
    font: '"Trebuchet MS","Segoe UI",Verdana,sans-serif',
    glass: ['#B5BAD6', '#CACEE2', '#E0E2EE'],   // dark, mid, light
    lens:  ['#D4D7E7', '#E4E6F0', '#EFF0F6']
  };
  var f = function (n) { return +(+n).toFixed(2); };

  /* hard-edged bands, no smooth gradient */
  function banded(cs) {
    var n = cs.length, s = [];
    cs.forEach(function (c, i) { s.push([+(i / n).toFixed(4), c]); s.push([+((i + 1) / n).toFixed(4), c]); });
    return s;
  }
  function bands(kind) {
    var g = kind === 'lens' ? T.lens : T.glass;
    return (kind === 'iface' || kind === 'slab') ? [g[2], g[1], g[0]] : [g[0], g[1], g[2], g[1], g[0]];
  }
  var DIRS = {
    prism: 'x1="0.1" y1="0" x2="0.9" y2="1"', lens: 'x1="0" y1="0" x2="1" y2="0"',
    iface: 'x1="0" y1="0" x2="1" y2="0"',      slab: 'x1="0" y1="0" x2="0" y2="1"'
  };

  /* tip rule: marker is anchored where its width is 1.2 line widths and the line is shortened
     so the sharp tip lands on the true endpoint */
  function tip() {
    var r = Math.min(0.9, 1.2 * T.w.ray / T.as[1]);
    return { refX: 10 * (1 - r), os: r * T.as[0] };
  }

  /* <defs>: banded fills (id-prism, id-lens, id-iface, id-slab) and arrowheads (id-a-lead, -key, ...) */
  function defs(id) {
    var s = '<defs>', k;
    for (k in DIRS) {
      s += '<linearGradient id="' + id + '-' + k + '" ' + DIRS[k] + '>' +
        banded(bands(k)).map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>'; }).join('') +
        '</linearGradient>';
    }
    var tg = tip();
    Object.keys(T.role).forEach(function (r) {
      s += '<marker id="' + id + '-a-' + r + '" viewBox="0 0 10 10" refX="' + f(tg.refX) + '" refY="5" markerWidth="' + T.as[0] +
        '" markerHeight="' + T.as[1] + '" orient="auto-start-reverse" markerUnits="userSpaceOnUse" preserveAspectRatio="none">' +
        '<path d="M0.5,0.5 L10,5 L0.5,9.5 z" fill="' + T.role[r] + '"/></marker>';
    });
    return s + '</defs>';
  }

  /* thin line: kind 'outline' | 'construct' | 'dim' */
  function line(x1, y1, x2, y2, o) {
    o = o || {};
    var kind = o.kind || 'outline';
    var col = o.c || (kind === 'outline' ? T.c.outline : T.c.construct);
    var w = o.w || (kind === 'outline' ? T.w.outline : T.w.construct);
    var dash = kind === 'construct' ? ' stroke-dasharray="' + T.dash + '"' : '';
    return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + col +
      '" stroke-width="' + w + '" stroke-linecap="round"' + dash + '/>';
  }

  /* thick ray, optional arrowhead with the tip rule; role: lead | key | second | third | white */
  function ray(id, x1, y1, x2, y2, o) {
    o = o || {};
    var role = o.role || 'lead', arrow = o.arrow !== false;
    var ex = x2, ey = y2;
    if (arrow) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), os = tip().os;
      if (len > os * 1.5) { ex = x2 - dx / len * os; ey = y2 - dy / len * os; }
    }
    return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(ex) + '" y2="' + f(ey) + '" stroke="' + (o.c || T.role[role]) +
      '" stroke-width="' + T.w.ray + '" stroke-linecap="round"' +
      (arrow ? ' marker-end="url(#' + id + '-a-' + role + ')"' : '') + '/>';
  }

  /* outlined shape: path data + fill ('url(#id-prism)', a colour, or 'none') */
  function edge(d, fill) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + T.c.outline + '" stroke-width="' + T.w.edge +
      '" stroke-linejoin="round"/>';
  }

  /* point source / object marker */
  function dot(x, y, fill) {
    return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + T.dot + '" fill="' + (fill || T.c.marker) +
      '" stroke="' + T.c.outline + '" stroke-width="' + T.w.construct + '"/>';
  }

  /* bold rounded label with a separate paper halo copy underneath (no paint-order, no blobs) */
  function label(x, y, text, o) {
    o = o || {};
    var a = o.anchor || 'middle', sz = o.size || T.fs, col = o.c || T.c.ink;
    var base = ' x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + a + '" font-family=\'' + T.font + '\' font-weight="700" font-size="' + sz + '"';
    return '<text' + base + ' fill="' + T.c.paper + '" stroke="' + T.c.paper + '" stroke-width="' + T.halo + '" stroke-linejoin="round">' + text + '</text>' +
           '<text' + base + ' fill="' + col + '">' + text + '</text>';
  }

  /* angle arc: dotted, headless. angles in degrees, screen coordinates (y down) */
  function angle(cx, cy, r, a0, a1) {
    var p = function (a) { var t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
    var s = p(a0), e = p(a1), large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
    return '<path d="M' + f(s[0]) + ',' + f(s[1]) + ' A' + r + ',' + r + ' 0 ' + large + ' ' + sweep + ' ' + f(e[0]) + ',' + f(e[1]) +
      '" fill="none" stroke="' + T.c.construct + '" stroke-width="' + T.w.construct + '" stroke-dasharray="1 5" stroke-linecap="round"/>';
  }

  /* complete figure: defs + content on white paper */
  function svg(id, viewBox, title, inner) {
    return '<svg class="at-fig" viewBox="' + viewBox + '" role="img" aria-label="' + title + '" xmlns="http://www.w3.org/2000/svg" ' +
      'style="background:' + T.c.paper + ';width:100%;height:auto;display:block">' + defs(id) + inner + '</svg>';
  }

  var API = { T: T, banded: banded, tip: tip, defs: defs, line: line, ray: ray, edge: edge, dot: dot, label: label, angle: angle, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.AAASTeen = API;
})(typeof window !== 'undefined' ? window : globalThis);
