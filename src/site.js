/* maheshauti.com. No libraries. The seas are painted here; the spiral uses the arithmetic of VortexFlow. */
(function () {
"use strict";
// section names from the old site
var moved = { inbound: 'hello', track: 'career', foundations: 'how', shipped: 'vortexflow', overview: 'top' }[location.hash.slice(1)];
if (moved && document.getElementById(moved)) location.replace('#' + moved);
addEventListener('load', function () { setTimeout(function () { document.documentElement.classList.add('settled'); }, 200); });

/* The sea behind the spiral. Painted in the browser with short strokes, no image file. */
function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function css(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
function ramp(stops, t) {
  t = Math.max(0, Math.min(1, t));
  for (var i = 1; i < stops.length; i++) if (t <= stops[i][0]) { var a = stops[i - 1], b = stops[i]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0] || 1)); }
  return stops[stops.length - 1][1];
}
var SCENES = {
  dusk: {
    sky: [[0, '#8fa3bf'], [.34, '#b4b0bb'], [.62, '#dcbfaf'], [.86, '#efc08d'], [1, '#f0a862']],
    sun: '#ffd9a0', hills: ['#a9807a', '#8a5648', '#5f3632'], sea: [[0, '#d39a76'], [.16, '#8d8397'], [.55, '#5f6a88'], [1, '#3f4a69']], glint: '#ffd3a1'
  },
  noon: {
    sky: [[0, '#4e86b8'], [.5, '#8cb8d6'], [.85, '#cfe3ea'], [1, '#e8ece4']],
    sun: '#ffffff', hills: ['#9bb3bd', '#6d8f8c', '#3f6159'], sea: [[0, '#a5cbd3'], [.2, '#5a9db1'], [.6, '#2f7391'], [1, '#1f536f']], glint: '#f3fbff'
  },
  night: {
    sky: [[0, '#0d1734'], [.42, '#1c2d58'], [.78, '#3b4f82'], [1, '#6a7fae']],
    sun: '#eaf1ff', hills: ['#3a4a76', '#24315a', '#141d3c'], sea: [[0, '#5a70a2'], [.16, '#30467a'], [.55, '#1b2b56'], [1, '#0f1a3a']], glint: '#e4edff'
  },
  late: {
    sky: [[0, '#1d2a4d'], [.4, '#39406b'], [.7, '#7a566e'], [.9, '#c97a52'], [1, '#f0a04b']],
    sun: '#ffc46b', hills: ['#5b4560', '#3b2f4c', '#231f38'], sea: [[0, '#b26f56'], [.14, '#544b70'], [.5, '#2c345a'], [1, '#182142']], glint: '#ffb866'
  }
};
function paintSea(cv, o) {
  var S = SCENES[o.scene], w = o.w, h = o.h, d = o.dpr || 1, r = rng(o.seed || 7);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  var g = cv.getContext('2d'); g.scale(d, d); g.lineCap = 'round';
  var sky = S.sky.map(function (s) { return [s[0], hex(s[1])]; }), sea = S.sea.map(function (s) { return [s[0], hex(s[1])]; });
  var hz = Math.round(h * o.horizon), sx = w * o.sunX, sy = hz * (o.sunY || .93), sun = hex(S.sun), i, x, y, t, c, len;
  // sky: flat ramp first, then wide strokes that wander a little off it
  var lg = g.createLinearGradient(0, 0, 0, hz); sky.forEach(function (s) { lg.addColorStop(s[0], css(s[1], 1)); });
  g.fillStyle = lg; g.fillRect(0, 0, w, hz + 2);
  var n = Math.round(w * hz / 520);
  for (i = 0; i < n; i++) {
    x = r() * w; y = r() * hz; t = y / hz;
    c = ramp(sky, t + (r() - .5) * .16);
    var near = Math.exp(-(Math.pow((x - sx) / (w * .34), 2) + Math.pow((y - sy) / (hz * .5), 2)));
    c = mix(c, sun, near * .5 * r());
    len = 40 + r() * 190;
    g.strokeStyle = css(c, .10 + r() * .16); g.lineWidth = 3 + r() * 13;
    g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y - 4 + r() * 8, x + len / 2, y + (r() - .5) * 6); g.stroke();
  }
  var rg = g.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w * .3, hz * .6) * (o.glow || 1));
  rg.addColorStop(0, css(sun, .85)); rg.addColorStop(.12, css(sun, .5)); rg.addColorStop(.5, css(sun, .14)); rg.addColorStop(1, css(sun, 0));
  g.fillStyle = rg; g.fillRect(0, 0, w, hz);
  // hills: three ridges, nearer ones darker
  S.hills.forEach(function (hx, k) {
    var base = hz + 1, amp = hz * (o.hill || .16) * [1, .72, .4][k], ph = r() * 9, col = hex(hx), pts = [];
    for (x = -10; x <= w + 10; x += 6) {
      var u = x / w, e = [Math.pow(Math.max(0, 1 - Math.abs(u - .2) / .62), .8), Math.max(0, 1 - Math.abs(u - .02) / .46), Math.max(0, 1 - Math.abs(u - 1.02) / .34)][k];
      var v = .62 + .22 * Math.sin(u * 7 + ph) + .1 * Math.sin(u * 17 + ph * 2) + .04 * Math.sin(u * 43 + ph);
      pts.push([x, base - amp * e * v]);
    }
    g.save(); g.beginPath(); g.moveTo(-10, base); pts.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(w + 10, base); g.closePath();
    g.fillStyle = css(col, 1); g.fill(); g.clip();
    for (i = 0; i < w * .5; i++) {
      x = r() * w; y = base - r() * amp; len = 14 + r() * 46;
      g.strokeStyle = css(mix(col, r() > .5 ? sun : [20, 16, 34], r() * .28), .16 + r() * .2); g.lineWidth = 1.5 + r() * 5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + len * (.18 + r() * .3) * (r() > .5 ? 1 : -1)); g.stroke();
    }
    g.restore();
  });
  // sea: strokes get longer, thicker and further apart towards you
  var sh = h - hz, sg = g.createLinearGradient(0, hz, 0, h); sea.forEach(function (s) { sg.addColorStop(s[0], css(s[1], 1)); });
  g.fillStyle = sg; g.fillRect(0, hz, w, sh);
  for (y = 0; y < sh;) {
    t = y / sh; var step = 1.1 + t * 5.2, count = Math.round(w / (16 + t * 74) * 1.5);
    for (i = 0; i < count; i++) {
      x = r() * (w + 80) - 40; len = (9 + t * 88) * (.35 + r() * 1.1);
      c = ramp(sea, t + (r() - .5) * .3);
      var col2 = Math.exp(-Math.pow((x - sx) / (w * (.05 + t * .17)), 2)), hit = r() < .05 + col2 * .62;
      c = hit ? mix(c, hex(S.glint), .35 + r() * .6) : mix(c, r() > .5 ? [24, 26, 52] : [235, 214, 214], r() * .2);
      var a = hit ? .4 + r() * .5 : .25 + r() * .4;
      g.strokeStyle = css(c, a); g.lineWidth = Math.max(.8, (hit ? .7 : 1) * (1 + t * 4.4) * (.5 + r()));
      var yy = hz + y + r() * step * 1.6, b = (r() - .5) * (1 + t * 7);
      g.beginPath(); g.moveTo(x - len / 2, yy); g.quadraticCurveTo(x, yy + b, x + len / 2, yy); g.stroke();
    }
    y += step;
  }
}

var doc = document;
var $ = function (q, r) { return (r || doc).querySelector(q); };
var $$ = function (q, r) { return [].slice.call((r || doc).querySelectorAll(q)); };
var calm = matchMedia('(prefers-reduced-motion: reduce)');
var coarse = matchMedia('(pointer: coarse)');
function say(t) { var l = $('[data-live]'); if (l) l.textContent = t; }
function mark(el, s) { $('.mk', el).className = 'mk mk-' + s; }

/* ---- seas: painted when they are about to be seen ---- */
function paint(c) {
  var w = Math.round(c.clientWidth), h = Math.round(c.clientHeight);
  if (!w || !h) return;
  // phones resize as their toolbars slide: keep the picture unless the width changed or it grew a lot
  if (+c.dataset.w === w && Math.abs(c.dataset.h - h) < 140) return;
  c.dataset.w = w; c.dataset.h = h;
  paintSea(c, { scene: c.dataset.sea, w: w, h: h, dpr: Math.min(2, devicePixelRatio || 1), horizon: w < 721 && c.dataset.hzm ? +c.dataset.hzm : +c.dataset.hz, sunX: +c.dataset.sx, sunY: +c.dataset.sy, hill: +c.dataset.hill || 0, seed: +c.dataset.seed });
}
var seas = $$('canvas[data-sea]'), near = [];
var watch = new IntersectionObserver(function (list) {
  list.forEach(function (e) { if (e.isIntersecting && near.indexOf(e.target) < 0) { near.push(e.target); paint(e.target); } });
}, { rootMargin: '60% 0px' });
seas.forEach(function (c) { watch.observe(c); });
var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { near.forEach(paint); }, 160); });

/* ---- one spiral: which seat is the pointer on ---- */
var SW = Math.PI / 4;
function Spiral(el) {
  var d = el.dataset, me = { el: el, n: +d.n, hub: +d.hub, gap: +d.gap, thick: +d.thick, step: +d.step, cx: +d.cx, cy: +d.cy, i: -1 };
  var seats = $$('.seat', el), paths = $$('path[data-u]', el);
  me.seats = seats;
  me.reach = me.hub + me.gap + (me.n - 1) * me.step + me.thick;
  // x and y are measured from the hub, in spiral units. far: also answer when the pointer is past the last seat
  me.at = function (x, y, far) {
    var r = Math.hypot(x, y); if (r < me.hub + 2) return -1;
    var s = Math.floor(((Math.atan2(y, x) + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2)) / SW) % 8;
    if (s >= me.n) return -1;
    var o = s, inner = function (i) { return me.hub + me.gap + i * me.step; };
    while (o + 8 < me.n && r > (inner(o) + me.thick + inner(o + 8)) / 2) o += 8;
    return far || r <= inner(o) + me.thick + 6 ? o : -1;
  };
  // a flick: direction only, whatever the distance
  me.flick = function (x, y) { return Math.hypot(x, y) < 14 ? -1 : me.at(x * 1e3, y * 1e3, true) % 8; };
  me.set = function (i, words) {
    if (i !== me.i) {
      me.i = i;
      seats.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      paths.forEach(function (p) { p.classList.toggle('on', +p.dataset.u === i); });
    }
    if (i >= 0 && words !== false) me.say(seats[i].dataset.k, seats[i].dataset.t, seats[i].dataset.s);
    el.classList.toggle('lit', words !== false && i >= 0);
  };
  me.say = function (k, t, s) { $('[data-hk]', el).textContent = k; $('[data-ht]', el).textContent = t; $('[data-hs]', el).textContent = s; };
  me.filter = function (q) {
    q = q.trim().toLowerCase(); var first = -1;
    seats.forEach(function (s, k) {
      var hit = !q || (s.textContent + ' ' + s.dataset.t).toLowerCase().indexOf(q) >= 0;
      s.classList.toggle('dim', !hit); s.dataset.hit = hit ? 1 : ''; if (hit && first < 0) first = k;
      paths.forEach(function (p) { if (+p.dataset.u === k) p.classList.toggle('dim', !hit); });
    });
    return first;
  };
  return me;
}

// one press of Enter is one action, however long it is held
addEventListener('keydown', function (e) { if (e.repeat && e.key === 'Enter' && e.target.closest('button,.seat')) e.preventDefault(); }, true);

var read = {}, now = null; // the sections you have seen, and the one you are in
if ($('[data-home]')) menu();
if ($('[data-hello]')) home();
if ($('[data-desk]')) desktop();

function current() {
  var y = innerHeight * .46, secs = $$('[data-sec]'), c = secs[0];
  if (scrollY > 0 && scrollY + innerHeight >= doc.documentElement.scrollHeight - 4) return secs[secs.length - 1];
  secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) c = s; });
  return c;
}

/* ---- the menu: VortexFlow's spiral, on every page ---- */
function menu() {
  var nest = $('[data-home]'), sun = $('[data-sun]');
  /* ---- the spiral that comes to the pointer ---- */
  var ov = $('[data-ov]'), ovs = $('[data-ovs]'), hint = $('[data-ovh]'), shut = $('[data-ovx]'), sp = null, pos = null, from = null, query = '', back = null, mode = 'open', bloomed = 0, size = [0, 0];
  var outside = [$('#main'), $('.ft'), $('.skip'), sun];
  var enabled = true; try { enabled = localStorage.getItem('spiral') !== 'off'; } catch (e) {}
  function nextUnread(p) {
    for (var i = 0; i < p.n; i++) { var h = p.seats[i].getAttribute('href'); if (h[0] === '#' && !read[h.slice(1)] && h.slice(1) !== now) return i; }
    return 0;
  }
  function open(x, y, how) {
    if (!ov.hidden) return;
    var short = innerHeight < 480, small = innerWidth < 721 || short, node = $(small ? '.sp-m' : '.sp-d', nest).cloneNode(true);
    node.classList.remove('lit'); $$('.on', node).forEach(function (n) { n.classList.remove('on'); });
    var tag = function (v) { return v.replace(/sh-(\w+)/g, 'sh-$1o'); };
    $$('[id]', node).forEach(function (n) { n.id = tag(n.id); });
    $$('[filter]', node).forEach(function (n) { n.setAttribute('filter', tag(n.getAttribute('filter'))); });
    ovs.textContent = ''; ovs.appendChild(node); sp = Spiral(node); mode = how; query = '';
    back = doc.activeElement; ov.hidden = false; size = [innerWidth, innerHeight];
    var px = function (v) { return parseFloat(node.style.getPropertyValue(v)); }, foot = short ? 60 : small ? 78 : 64;
    var s = small ? Math.min(1.7, (innerWidth - 12) / px('--w'), (innerHeight - foot - 12) / px('--h')) : Math.max(.56, Math.min(.86, (innerHeight - foot - 12) / px('--h')));
    var W = px('--w') * s, H = px('--h') * s, l = sp.cx * s, t = sp.cy * s;
    var X = Math.min(Math.max(x, l + 4), innerWidth - (W - l) - 4), Y = Math.min(Math.max(y, t + 4), Math.max(t + 4, innerHeight - foot - (H - t)));
    pos = { x: X, y: Y, s: s }; from = { x: x, y: y, moved: false, t: performance.now() };
    ov.style.setProperty('--ox', X + 'px'); ov.style.setProperty('--oy', Y + 'px');
    ovs.style.setProperty('--s', s); ovs.style.transform = 'translate(' + X + 'px,' + Y + 'px)';
    ov.classList.add('bloom'); clearTimeout(bloomed); bloomed = setTimeout(function () { ov.classList.remove('bloom'); }, 620);
    outside.forEach(function (o) { if (o) o.inert = true; }); doc.body.classList.add('held');
    sp.set(-1); sp.want = nextUnread(sp);
    sp.seats[sp.want].focus({ preventScroll: true });
    if (how === 'keys') sp.set(sp.want); else idle();
    label();
  }
  function idle() { if (mode === 'hold') sp.say('', 'Flick', 'and let go'); else sp.say('Where to?', query || 'Pick one', ''); }
  function label() {
    hint.textContent = query ? 'Find: ' + query : mode === 'hold' ? 'Let go on one to go there' : coarse.matches ? 'Tap where you want to go' : 'Pick one, or type to find it';
  }
  function close(keep) {
    if (ov.hidden) return;
    ov.hidden = true; ovs.textContent = ''; doc.body.classList.remove('held'); mode = 'open';
    outside.forEach(function (o) { if (o) o.inert = false; });
    if (keep) return;
    var t = back && back !== doc.body && back.isConnected ? back : $('h1,h2', current() || $('#main'));
    if (t) t.focus({ preventScroll: true });
  }
  // turned or resized: the spiral was placed for the old window. A phone's toolbars sliding don't count
  addEventListener('resize', function () { if (!ov.hidden && (innerWidth !== size[0] || Math.abs(innerHeight - size[1]) > 140)) close(); });
  function go(i) {
    var h = sp.seats[i].getAttribute('href'); close(true);
    if (h[0] !== '#') { location.href = h; return; }
    var t = $(h); if (!t) return;
    keep(); try { history.pushState(null, '', h); } catch (e) {} // first, so Back remembers where you were
    t.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    var f = $('h1,h2', t); if (f) f.focus({ preventScroll: true });
  }
  // Back pressed while the page is still gliding: the browser lets the glide win, so go back to the old place here
  var jumped = -1e4;
  function keep() { jumped = performance.now(); try { history.replaceState({ y: scrollY }, ''); } catch (e) {} }
  addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey) keep(); });
  addEventListener('popstate', function (e) {
    if (!e.state || e.state.y == null || performance.now() - jumped > 2500) return;
    var y = e.state.y; requestAnimationFrame(function () { scrollTo({ top: y, behavior: 'instant' }); });
  });
  function free(i) { return i >= 0 && sp.seats[i].dataset.hit !== '' ? i : -1; }
  function point(x, y) {
    if (!from.moved && Math.hypot(x - from.x, y - from.y) < 9) return;
    from.moved = true;
    // a fast flick counts from where you pressed; once you have had time to look, it is the seat under the pointer
    var quick = mode === 'hold' && performance.now() - from.t < 260;
    var i = quick ? sp.flick(x - from.x, y - from.y) : sp.at((x - pos.x) / pos.s, (y - pos.y) / pos.s, mode === 'hold');
    if (mode === 'hold' && !quick) { var u = doc.elementFromPoint(x, y); if (u && u.closest('.ov-h')) i = -1; }
    i = free(i); if (i < 0 && mode === 'keys') i = free(sp.seats.indexOf(doc.activeElement)); // pointer is on no seat you can pick: the one the keyboard chose stays lit
    sp.set(i); if (i < 0) idle();
  }
  ov.addEventListener('pointermove', function (e) { if (mode !== 'hold') point(e.clientX, e.clientY); });
  var ate = -1e4;
  ov.addEventListener('click', function (e) {
    if (e.detail && mode === 'open' && performance.now() - from.t < 400) { e.preventDefault(); return; } // second half of a double-click on the button
    if (e.target.closest('[data-ovx]')) { close(); return; }
    var a = e.target.closest('.seat');
    if (a) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(+a.dataset.i); return; }
    // the gap between the middle and a seat belongs to the seat: what is lit is what you get
    var i = sp.at((e.clientX - pos.x) / pos.s, (e.clientY - pos.y) / pos.s);
    if (i >= 0 && sp.seats[i].dataset.hit !== '') { go(i); return; }
    if (Math.hypot(e.clientX - pos.x, e.clientY - pos.y) > sp.hub * pos.s) close();
  });
  ov.addEventListener('mousedown', function (e) { if (!e.target.closest('a,button')) e.preventDefault(); }); // keep focus, so the keyboard still works
  ov.addEventListener('keydown', function (e) {
    var k = e.key, cur = sp.i >= 0 ? sp.i : sp.want, d = 0, onShut = e.target === shut;
    if (e.repeat && (k.length === 1 || k === 'Enter')) { e.preventDefault(); return; } // V or Enter held down
    var hits = sp.seats.map(function (s, i) { return s.dataset.hit !== '' ? i : -1; }).filter(function (i) { return i >= 0; });
    if (onShut && (k === 'Enter' || k === ' ')) return;
    if (k === 'Tab' && !onShut && (!hits.length || cur === (e.shiftKey ? hits[0] : hits[hits.length - 1]))) { e.preventDefault(); sp.set(-1); idle(); shut.focus(); return; }
    if (k === 'Tab' && onShut) { e.preventDefault(); if (!hits.length) return; mode = 'keys'; cur = e.shiftKey ? hits[hits.length - 1] : hits[0]; sp.seats[cur].focus({ preventScroll: true }); sp.set(cur); return; }
    if (k === 'Escape') { e.preventDefault(); if (query) { query = ''; sp.filter(''); idle(); label(); return; } close(); return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) d = 1;
    if (k === 'ArrowLeft' || k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) d = -1;
    if (d) {
      e.preventDefault(); mode = 'keys';
      for (var n = 0, j = cur; n < sp.n; n++) { if (n || sp.i >= 0) j = (j + d + sp.n) % sp.n; if (sp.seats[j].dataset.hit !== '') break; }
      sp.seats[j].focus({ preventScroll: true }); sp.set(j); return;
    }
    if (k === 'Enter') { e.preventDefault(); if (sp.seats[cur].dataset.hit !== '') go(cur); return; }
    if (k === 'Backspace') { e.preventDefault(); query = query.slice(0, -1); }
    else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); if (k === ' ' && !query) return; query += k; } else return;
    mode = 'keys'; var f = sp.filter(query); label();
    if (f >= 0) { sp.seats[f].focus({ preventScroll: true }); sp.set(f); } else { sp.set(-1); sp.say('Nothing called', query, ''); say('Nothing called ' + query); }
  });

  /* press and hold, on the sea or any open space. Never on words, so selecting text still works */
  var ring = $('[data-ring]'), press = null, held = null;
  function drop() { if (!press) return; clearTimeout(press.t); clearTimeout(press.r); ring.classList.remove('go'); press = null; }
  addEventListener('pointerdown', function (e) {
    if (!enabled || !ov.hidden || !e.isPrimary || e.button || e.ctrlKey || e.clientX >= doc.documentElement.clientWidth) return; // not Ctrl+click, not the scrollbar
    if (e.target.closest('video,button,input,a:not(.seat),p,h1,h2,h3,h4,li,dt,dd,td,th,figcaption,[data-desk],[data-film],[data-hello]')) return;
    var ms = e.pointerType === 'touch' ? 500 : 230, x = e.clientX, y = e.clientY;
    press = { x: x, y: y, id: e.pointerId };
    press.r = setTimeout(function () { ring.style.transform = 'translate(' + x + 'px,' + y + 'px)'; ring.style.setProperty('--t', (ms - 90) / 1000 + 's'); ring.classList.add('go'); }, 90);
    press.t = setTimeout(function () { // a busy phone can be late with the news that the finger has moved: hear it first
      if (press) press.t = setTimeout(function () { var p = press; drop(); if (p) { open(p.x, p.y, 'hold'); held = p.id; } }, 50);
    }, ms - 50);
  });
  addEventListener('pointermove', function (e) {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) drop();
    if (held !== null && e.pointerType === 'mouse' && !(e.buttons & 1)) letGo();
    if (held !== null && e.pointerId === held) point(e.clientX, e.clientY);
  }, { passive: true });
  function up(e) {
    drop(); if (held === null || e.pointerId !== held) return;
    held = null; ate = performance.now(); if (ov.hidden) return;
    if (sp.i >= 0 && from.moved && e.type === 'pointerup') { go(sp.i); return; }
    var u = doc.elementFromPoint(e.clientX, e.clientY);
    if (from.moved && e.type === 'pointerup' && u && u.closest('[data-ovx]')) { close(); return; }
    mode = 'open'; from = { x: e.clientX, y: e.clientY, moved: false, t: 0 }; idle(); label();
  }
  // the release never came (a context menu or another window took it): leave the spiral open for a click
  function letGo() {
    drop(); if (held === null) return; held = null; if (ov.hidden) return;
    mode = 'open'; from = { x: pos.x, y: pos.y, moved: false, t: 0 }; sp.set(-1); idle(); label();
  }
  addEventListener('pointerup', up);
  addEventListener('pointercancel', function (e) { if (held === null) drop(); else up(e); });
  // touch: once the spiral is up the finger steers it, not the page
  addEventListener('touchmove', function (e) { if (held !== null && e.cancelable) e.preventDefault(); }, { passive: false });
  addEventListener('click', function (e) { if (performance.now() - ate < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', function (e) { if (held !== null || (press && coarse.matches)) e.preventDefault(); });
  addEventListener('scroll', drop, { passive: true });
  addEventListener('blur', letGo);

  /* the V key and the buttons */
  var mouse = null; addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  addEventListener('keydown', function (e) {
    if (!enabled || !ov.hidden || e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.key !== 'v' && e.key !== 'V')) return;
    e.preventDefault(); var m = mouse || { x: innerWidth / 2, y: innerHeight / 2 }; open(m.x, m.y, 'keys');
  });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function (e) { var r = b.getBoundingClientRect(); open(r.left + r.width / 2, r.top + r.height / 2, e.detail ? 'open' : 'keys'); }); });
  var tog = $('[data-toggle]');
  function showTog() { tog.setAttribute('aria-pressed', enabled); tog.textContent = enabled ? 'Turn off press-and-hold and the V key' : 'Turn on press-and-hold and the V key'; }
  tog.addEventListener('click', function () { enabled = !enabled; try { localStorage.setItem('spiral', enabled ? 'on' : 'off'); } catch (e) {} showTog(); });
  showTog();
}

function home() {
  var since = 0, tick = 0;
  function look() {
    var c = current().dataset.sec, t = performance.now(); if (c === now) return;
    if (now && t - since > 700) read[now] = 1; now = c; since = t;
  }
  addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; look(); }); }, { passive: true });
  look();
  function answer() { var c = $('[data-hello]'); c.classList.add('is-ok'); mark(c, 'ok'); }
  $$('[data-hello] .card-a a').forEach(function (a) { a.addEventListener('click', answer); });
  $('[data-copy]').addEventListener('click', function () {
    var b = this, fail = function () { b.textContent = 'Select it to copy'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(b.dataset.copy).then(function () { b.textContent = 'Copied'; say('Email address copied'); answer(); setTimeout(function () { b.textContent = 'Copy'; }, 1800); }, fail);
  });

  /* ---- Limbo: four agents to judge ---- */
  var film = $('[data-film]'), says = JSON.parse($('[data-says]').textContent), jobs = $$('[data-job]'), end = $('[data-end]'), chips = $$('.fchip'), picks = {};
  var DID = { ship: 'Ship it', back: 'Send it back', ask: 'Ask first' }, MINE = { ship: 'I’d ship it.', back: 'I’d send it back.', ask: 'I’d ask first.' };
  function left() { return jobs.map(function (_, i) { return i; }).filter(function (i) { return !picks[i]; }); }
  var shownAt = 0;
  function show(i, focus) {
    shownAt = performance.now();
    jobs.forEach(function (j, k) { j.classList.toggle('on', k === i); });
    end.classList.toggle('on', i < 0);
    chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i); });
    if (!focus) return;
    var card = i < 0 ? end : jobs[i], q = $('.job-q', card); q.focus({ preventScroll: true });
    if (q.getBoundingClientRect().top < 20) card.scrollIntoView({ block: 'start' });
  }
  function choose(i, c) {
    var j = jobs[i], me = says[i]; picks[i] = c; j.classList.add('done');
    $('strong', j).textContent = (c === me.right ? 'Same here. ' : '') + MINE[me.right];
    $('[data-why]', j).textContent = me.says[c];
    $('[data-next]', j).textContent = left().length ? 'Next one' : 'See how we did';
    mark(j, 'ok'); mark(chips[i], 'ok'); chips[i].dataset.s = 'ok'; $('[data-fs]', chips[i]).textContent = ', answered';
    film.dataset.glow = left().length ? 'need' : 'ok';
    say($('strong', j).textContent + ' ' + me.says[c]);
    $('[data-next]', j).focus({ preventScroll: true });
  }
  function finish() {
    var n = says.filter(function (s, i) { return s.right === picks[i]; }).length, body = $('tbody', end); body.textContent = '';
    says.forEach(function (s, i) {
      var r = body.insertRow(), h = doc.createElement('th'); h.scope = 'row'; h.textContent = s.title; r.appendChild(h);
      [picks[i], s.right].forEach(function (c) { var d = r.insertCell(); d.textContent = DID[c]; if (picks[i] === s.right) d.className = 'same'; });
    });
    var score = $('[data-score]'); score.textContent = n === 4 ? 'We agree on all four.' : n ? 'We agree on ' + ['', 'one', 'two', 'three'][n] + ' of the four.' : 'We don’t agree on any. ';
    if (!n) { var why = doc.createElement('a'); why.href = $('[data-hello] .card-a a').href; why.textContent = 'Tell me why.'; score.appendChild(why); }
    show(-1, true);
  }
  function next() { var l = left(); if (l.length) show(l[0], true); else finish(); }
  film.addEventListener('click', function (e) {
    if (e.detail && performance.now() - shownAt < 400 && !e.target.closest('[data-f]')) { e.preventDefault(); return; } // second half of a double-click
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) choose(+b.closest('[data-job]').dataset.job, b.dataset.c);
    else if (b.hasAttribute('data-next')) next();
    else if (b.dataset.f) show(+b.dataset.f);
    else if (b.hasAttribute('data-again')) {
      picks = {}; film.dataset.glow = 'need';
      jobs.forEach(function (j) { j.classList.remove('done'); mark(j, 'need'); });
      chips.forEach(function (c) { c.dataset.s = 'need'; mark(c, 'need'); $('[data-fs]', c).textContent = ', needs you'; });
      show(0, true);
    }
  });
  show(0);
}

/* ---- VortexFlow: a small desktop ---- */
// One keyboard stop for the spiral. Arrow keys move between its windows.
function aurora(sp, onSelect) {
  var lights = $$('.lights i', sp.el);
  function select(i) {
    if (i < 0 || i === sp.i) return;
    sp.set(i);
    sp.el.style.setProperty('--hue', lights[i].style.getPropertyValue('--hue'));
    lights.forEach(function (light, k) {
      light.classList.toggle('on', i === k);
      sp.seats[k].tabIndex = i === k ? 0 : -1;
      sp.seats[k].setAttribute('aria-pressed', String(i === k));
    });
    if (sp.seats.includes(doc.activeElement) && doc.activeElement !== sp.seats[i]) {
      sp.seats[i].focus({ preventScroll: true });
    }
    if (onSelect) onSelect(i);
  }
  sp.seats.forEach(function (seat, i) {
    seat.addEventListener('focus', function () { if (seat.matches(':focus-visible')) select(i); });
    seat.addEventListener('keydown', function (e) {
      var n = sp.seats.length, k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') select((sp.i + 1) % n);
      else if (k === 'ArrowLeft' || k === 'ArrowUp') select((sp.i + n - 1) % n);
      else if (k === 'Home' || k === 'End') select(k === 'Home' ? 0 : n - 1);
      else return;
      e.preventDefault();
      sp.seats[sp.i].focus({preventScroll:true});
    });
  });
  return select;
}

function desktop() {
  var desk = $('[data-desk]'), nestD = $('[data-dspiral]'), dsp = Spiral($('.sp', nestD)), wins = $$('[data-win]', desk), again = $('[data-dopen]'), dsay = $('[data-dsay]'), dpos = null, drag = null, deaten = -1e4, kind = '', opened = false;
  // Leave room for a raised seat and the menu bar even on narrow screens.
  function scaleD() {
    return Math.min(1.06, (desk.clientWidth / 2 - 12) / (dsp.cx + 9), (desk.clientHeight * .53 - 42) / (dsp.cy + 9));
  }
  function centerSpiral() {
    nestD.style.setProperty('--s', scaleD());
    nestD.style.removeProperty('--dx0');
    nestD.style.removeProperty('--dy0');
    dpos = dMiddle();
  }
  function deskAt(e) { var r = desk.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; }
  function dMiddle() { return { x: desk.clientWidth / 2, y: desk.clientHeight * .53 }; }
  centerSpiral();
  var demo = $('[data-demo]'), choices = $$('[data-preview]', demo);
  var intensity = $('#intensity', demo), output = $('output', demo);
  var minimal = matchMedia('(prefers-contrast: more), (prefers-reduced-transparency: reduce), (forced-colors: active)');
  var select = aurora(dsp, function (i) {
    choices.forEach(function (btn) { btn.setAttribute('aria-pressed', String(+btn.dataset.preview === i)); });
  });
  var cover = $('.cs-sp');
  if (cover) {
    var mini = Spiral($('.sp', cover)), preview = aurora(mini);
    mini.seats.forEach(function (seat, i) {
      seat.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') preview(i); });
      seat.addEventListener('click', function () { preview(i); });
    });
    preview(+choices[0].dataset.preview);
  }
  function glow() {
    var value = minimal.matches ? 0 : intensity.valueAsNumber;
    intensity.disabled = minimal.matches;
    $('.vf-minimal', demo).hidden = !minimal.matches;
    output.value = value + '%';
    intensity.setAttribute('aria-valuetext', output.value);
    demo.style.setProperty('--intensity', value / 100);
    if (cover) cover.style.setProperty('--intensity', value / 100);
  }
  intensity.addEventListener('input', glow);
  minimal.addEventListener('change', glow);
  glow();
  choices.forEach(function (btn) {
    function show() {
      if (nestD.classList.contains('shut')) { var m = dMiddle(); dOpen(m.x, m.y); }
      select(+btn.dataset.preview);
    }
    btn.addEventListener('click', show);
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(); });
  });
  select(+choices[0].dataset.preview);

  function dOpen(x, y) {
    var s = scaleD(), l = dsp.cx * s, t = dsp.cy * s, W = parseFloat(dsp.el.style.getPropertyValue('--w')) * s, H = parseFloat(dsp.el.style.getPropertyValue('--h')) * s;
    dpos = { x: Math.min(Math.max(x, l + 12), desk.clientWidth - (W - l) - 12), y: Math.min(Math.max(y, t + 46), desk.clientHeight - (H - t) - 12) };
    nestD.style.setProperty('--dx0', dpos.x + 'px'); nestD.style.setProperty('--dy0', dpos.y + 'px');
    nestD.classList.remove('shut', 'pop'); void nestD.offsetWidth; nestD.classList.add('pop'); again.hidden = true;
    dsay.textContent = '';
    $('#window-help').hidden = false;
  }
  function dPick(i, keys) {
    select(i);
    var w = wins[i], seat = dsp.seats[i];
    wins.forEach(function (o) { o.classList.toggle('front', o === w); o.style.zIndex = o === w ? '' : 1; });
    wins.forEach(function (o) { o.style.setProperty('--x', '0px'); o.style.setProperty('--y', '0px'); });
    var k = parseFloat(getComputedStyle(w).getPropertyValue('--k')) || 1, ww = w.offsetWidth * k, hh = w.offsetHeight * k, L = w.offsetLeft, T = w.offsetTop;
    w.style.setProperty('--x', Math.min(Math.max(L, 14), desk.clientWidth - ww - 14) - L + 'px');
    w.style.setProperty('--y', Math.min(Math.max(T, 46), desk.clientHeight - hh - 14) - T + 'px');
    $('[data-front]', desk).textContent = seat.dataset.k;
    nestD.classList.add('shut'); again.hidden = false;
    $('#window-help').hidden = true;
    dsay.textContent = seat.dataset.t + ' is in front. Click or tap the desktop to pick another.';
    if (keys) again.focus({ preventScroll: true }); else deaten = performance.now();
  }
  dsp.seats.forEach(function (seat, i) {
    seat.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.detail && performance.now() - deaten < 350) return;
      if (e.detail && kind === 'touch' && dsp.i !== i) select(i);
      else dPick(i, !e.detail);
    });
  });
  // the seat under a point on the desktop, by the same sum that lights it
  function dSeat(p) { var s = scaleD(); return nestD.classList.contains('shut') ? -1 : dsp.at((p.x - dpos.x) / s, (p.y - dpos.y) / s); }
  desk.addEventListener('pointerdown', function (e) {
    kind = e.pointerType; opened = false; // older browsers don't say on click whether it was a finger
    if (performance.now() - deaten < 400) return; // second half of a double-click
    if (kind === 'touch' || e.button > 1 || e.ctrlKey) return;
    if (e.button === 1) e.preventDefault();
    var p = deskAt(e); if (!e.button && (e.target.closest('.seat') || dSeat(p) >= 0)) return;
    opened = true; dOpen(p.x, p.y); drag = { x: e.clientX, y: e.clientY, moved: false };
  });
  desk.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || nestD.classList.contains('shut')) return;
    if (drag && !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;
    if (drag) drag.moved = true;
    var p = deskAt(e), s = scaleD(), i = dsp.at((p.x - dpos.x) / s, (p.y - dpos.y) / s, !!drag);
    select(i);
  });
  desk.addEventListener('pointercancel', function () { drag = null; opened = false; });
  addEventListener('pointerup', function (e) {
    if (!drag) return; var d = drag; drag = null; deaten = d.moved ? performance.now() : -1e4;
    if (d.moved && dsp.i >= 0) dPick(dsp.i);
  });
  desk.addEventListener('click', function (e) {
    if (opened || performance.now() - deaten < 400) return;
    var p = deskAt(e), i = dSeat(p);
    if (i >= 0) { if (kind === 'touch' && dsp.i !== i) select(i); else dPick(i); } else if (kind === 'touch') { dOpen(p.x, p.y); }
  });
  again.addEventListener('click', function (e) { var m = dMiddle(); dOpen(m.x, m.y); if (!e.detail) { dsp.seats[dsp.i].focus({ preventScroll: true }); } });
  addEventListener('resize', centerSpiral);
  // One short pass, stopped permanently as soon as the visitor takes over.
  var timer, step = 1;
  var tour = new IntersectionObserver(function (entries) {
    clearTimeout(timer);
    if (entries[0].intersectionRatio < .55 || calm.matches || minimal.matches) return;
    timer = setTimeout(function advance() {
      if (doc.hidden || calm.matches || minimal.matches) return;
      select(+choices[step++].dataset.preview);
      if (step < choices.length) timer = setTimeout(advance, 1250);
      else stop();
    }, 1250);
  }, { threshold: .55 });
  function stop() { clearTimeout(timer); tour.disconnect(); }
  ['pointerdown', 'pointermove', 'focusin', 'keydown', 'click'].forEach(function (event) {
    demo.addEventListener(event, stop, {once:true, capture:true});
  });
  calm.addEventListener('change', stop);
  minimal.addEventListener('change', stop);
  if (!calm.matches && !minimal.matches) tour.observe(desk);
}
})();
