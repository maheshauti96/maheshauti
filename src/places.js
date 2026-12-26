/* Behind the climb: the city he started in, thinning out into the village he works from now.
   Everything is laid out along one long shore, and the shore slides past as he climbs. */
window.PLACES = function (T, clamp, ease) {
"use strict";
var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } function between(a, b) { return a + (b - a) * rnd(); } function pick(a) { return a[Math.floor(rnd() * a.length)]; }
var land = new T.Group(), M = new T.Matrix4(), O = new T.Object3D(), C = new T.Color(), C2 = new T.Color(), V = new T.Vector3();

O.rotation.order = 'YXZ';

/* many small shapes drawn as one */
function flat(geo) { var g = geo.index ? geo.toNonIndexed() : geo; g.computeBoundingBox(); var f = { p: g.attributes.position.array, n: g.attributes.normal.array, u: g.attributes.uv && g.attributes.uv.array, count: g.attributes.position.count, lo: g.boundingBox.min.y, hi: g.boundingBox.max.y - g.boundingBox.min.y || 1 }; geo.flat = f; return f; }
function Batch(material) { this.p = []; this.n = []; this.c = []; this.u = []; this.m = material; }
Batch.prototype.put = function (geo, colour, x, y, z, o) {
  o = o || {}; O.position.set(x, y, z); O.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); O.scale.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1); O.updateMatrix(); M.copy(O.matrix);
  var g = geo.flat || flat(geo), a = g.p, b = g.n, i, j, d = o.dark === undefined ? .25 : o.dark, e = M.elements, q0 = O.quaternion; C.set(colour);
  for (i = 0, j = 0; i < g.count; i++, j += 3) {
    var x0 = a[j], y0 = a[j + 1], z0 = a[j + 2], t = 1 - d * (1 - (y0 - g.lo) / g.hi); this.p.push(e[0] * x0 + e[4] * y0 + e[8] * z0 + e[12], e[1] * x0 + e[5] * y0 + e[9] * z0 + e[13], e[2] * x0 + e[6] * y0 + e[10] * z0 + e[14]);
    if (!o.box || j % 18 === 0) V.set(b[j] / O.scale.x, b[j + 1] / O.scale.y, b[j + 2] / O.scale.z).normalize().applyQuaternion(q0); this.n.push(V.x, V.y, V.z); this.c.push(C.r * t, C.g * t, C.b * t);
    if (o.uv) { var q = o.uv(g.u[i * 2], g.u[i * 2 + 1], Math.floor(i / 6)); this.u.push(q[0], q[1]); } else this.u.push(.02, .02);
  }
  return this;
};
Batch.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); return g; };
Batch.prototype.mesh = function (p) { var o = new T.Mesh(this.geo(), this.m); (p || land).add(o); return o; };
var cube = new T.BoxGeometry(1, 1, 1), row = new T.PlaneGeometry(1, 1).translate(0, 0, .5).toNonIndexed(), lid = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, .5, 0).toNonIndexed(), blob = new T.SphereGeometry(1, 14, 9), rod = new T.CylinderGeometry(1, 1, 1, 10), hill = new T.SphereGeometry(1, 40, 14, 0, 6.2832, 0, 1.5708), cone = new T.ConeGeometry(1, 1, 14), dome = new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.5708), leaf = (function () { // one palm frond, bending over
  var g = new T.PlaneGeometry(.34, 1.5, 2, 6).toNonIndexed(), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var y = p.getY(i) + .75, w = p.getX(i) * Math.sin(Math.min(1, y / 1.5 + .12) * 3) * 1.1; p.setXYZ(i, w, Math.sin(y * 1.25) * .42 - Math.abs(w) * .35 - y * y * .16, y * .92); } g.computeVertexNormals(); return g; })();
var roof = (function () { var g = new T.BufferGeometry(), a = [-.5, 0, .5], b = [.5, 0, .5], c = [.5, 0, -.5], d = [-.5, 0, -.5], e = [-.5, 1, 0], f = [.5, 1, 0]; g.setAttribute('position', new T.Float32BufferAttribute([].concat(a, b, f, a, f, e, c, d, e, c, e, f, b, c, f, d, a, e), 3)); g.computeVertexNormals(); return g; })();

/* walls with windows that light up at night */
function paint(draw, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
var lit = []; for (var i = 0; i < 64; i++) lit.push(rnd());
function panes(g, night) { g.fillStyle = night ? '#000' : '#fff'; g.fillRect(0, 0, 256, 256); for (var i = 0; i < 64; i++) { var x = (i % 8) * 32, y = (i >> 3) * 32; g.fillStyle = night ? lit[i] > .46 ? ['#ffd48a', '#ffe7b8', '#ffc069', '#cfe4ff'][i % 4] : '#05070d' : lit[i] > .7 ? '#8fb3cc' : '#6f96b4'; g.fillRect(x + 7, y + 8, 18, 17); if (!night) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 7, y + 8, 18, 5); } } }
var wall = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, map: paint(function (g) { panes(g); }, 256, 256), emissiveMap: paint(function (g) { panes(g, true); }, 256, 256), emissive: '#ffffff', emissiveIntensity: 0 });
var plain = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }), leafy = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide }), glow = new T.MeshBasicMaterial({ vertexColors: true }), glowing = [];
function lamps(b) { var o = b.mesh(); glowing.push(o); return o; }

var tall = [new Batch(wall), new Batch(wall), new Batch(wall)], things = [], lights = [], greens = []; for (i = 0; i < 6; i++) { things.push(new Batch(plain)); greens.push(new Batch(leafy)); lights.push(new Batch(glow)); }
function part(x) { return clamp(Math.floor((x + 40) / 36), 0, 5); }
function T_(x) { return things[part(x)]; } function G_(x) { return greens[part(x)]; } function L_(x) { return lights[part(x)]; }

var jobs = [], x, w, h, thin; // built a slice at a time, so the page never freezes

/* ---- ground ---- */
jobs.push(function () {
  var g = new T.PlaneGeometry(760, 360, 126, 30).rotateX(-Math.PI / 2).translate(80, 0, -180), p = g.attributes.position, col = [], road = new T.Color('#b9b4ac'), soil = new T.Color('#c2a06e'), grass = new T.Color('#86b04f'), wet = new T.Color('#5f9a45');
  for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), v = ease((x - 66 + Math.sin(z * .2) * 5) / 34), n = Math.sin(x * .31 + z * .17) * .5 + Math.sin(x * .13 - z * .41) * .5; C.copy(road).lerp(C2.copy(grass).lerp(n > .1 ? wet : soil, Math.abs(n) * .5), v); col.push(C.r, C.g, C.b); p.setY(i, .35 + v * (Math.max(0, -z - 70) * .012 + Math.max(0, n) * .12 * Math.min(1, -z / 30))); }
  p = g.attributes.position; g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); var o = new T.Mesh(g, plain); o.position.z = -12.5; land.add(o);
  for (x = -120; x < 86; x += 6) T_(x).put(cube, '#d8d2c6', x + 3, .1, -12.45, { sx: 5.92, sy: 1.1, sz: .5, dark: .4 }).put(cube, '#efe9dd', x + 3, .7, -12.45, { sx: 6, sy: .12, sz: .7, dark: 0 });       // the city's sea wall
  for (x = 84; x < 240; x += 1.5) { G_(x).put(blob, pick(['#7fae4c', '#6a9c43', '#93b957']), x + between(-.4, .4), .12, -12.2 + between(-.3, .3), { sx: between(1, 1.6), sy: between(.28, .5), sz: between(.7, 1.1) }); if (rnd() > .45) for (var k = 0; k < 4; k++) G_(x).put(cone, '#8fb84e', x + k * .13, .75, -11.75 + between(-.2, .2), { sx: .03, sy: between(.6, 1.1), sz: .03, rz: between(-.2, .2) }); } // reeds on the bank
});

/* ---- pieces ---- */
function tree(x, z, s, c) { var y = .35; T_(x).put(rod, '#7a5638', x, y + .55 * s, z, { sx: .11 * s, sy: 1.1 * s, sz: .11 * s }); c = c || pick(['#4f8a3c', '#5f9a43', '#3f7a3d', '#79a848']); [[0, 1.55, 0, .72], [.5, 1.3, .1, .52], [-.48, 1.35, -.1, .5], [.1, 1.95, .12, .46], [-.1, 1.3, .42, .45]].forEach(function (b) { G_(x).put(blob, c, x + b[0] * s, y + b[1] * s, z + b[2] * s, { s: b[3] * s, sy: b[3] * s * .86, dark: .5 }); }); }
function palm(x, z, s) { var lean = between(-.16, .16), y = .35, n = 7, px = x, j; for (j = 0; j < n; j++) { T_(x).put(rod, j % 2 ? '#9b7a52' : '#8a6b47', px, y + (j + .5) * .5 * s, z, { sx: (.1 - j * .006) * s, sy: .54 * s, sz: (.1 - j * .006) * s, rz: -lean * j * .28, dark: .1 }); px += lean * j * .16 * s; } y += n * .5 * s; for (j = 0; j < 9; j++) G_(x).put(leaf, j % 2 ? '#5c9440' : '#74a94a', px, y, z, { ry: j * .7 + x, rx: between(-.15, .3), s: s, dark: 0 }); for (j = 0; j < 3; j++) T_(x).put(blob, '#8a6a35', px + Math.cos(j * 2.1) * .13 * s, y - .1 * s, z + Math.sin(j * 2.1) * .13 * s, { s: .1 * s }); }
function house(x, z, s, ry, c, plaster) { // whitewashed or mud walls, a clay-tile roof, a porch
  var b = T_(x), y = .35, cs = Math.cos(ry), sn = Math.sin(ry), at = function (u, v) { return [x + (u * cs + v * sn) * s, z + (-u * sn + v * cs) * s]; }, q, box = function (c, u, h, v, w, t, d, k) { q = at(u, v); b.put(cube, c, q[0], y + h * s, q[1], { sx: w * s, sy: t * s, sz: d * s, ry: ry, dark: k === undefined ? .2 : k }); };
  box('#a98b6a', 0, .07, .15, 3, .14, 2.5); box(plaster, 0, .85, 0, 2.5, 1.45, 1.6); box(C2.set(plaster).multiplyScalar(.72), 0, .28, .002, 2.52, .32, 1.62);
  q = at(0, -.02); b.put(roof, c, q[0], y + 1.52 * s, q[1], { sx: 3 * s, sy: .95 * s, sz: 2.3 * s, ry: ry, dark: .12 }); for (var k = 0; k < 9; k++) { var u = -1.36 + k * .34; [1, -1].forEach(function (f) { q = at(u, f * .57); b.put(cube, C2.set(c).multiplyScalar(1.14), q[0], y + 2.0 * s, q[1], { sx: .07 * s, sy: .05 * s, sz: 1.44 * s, ry: ry, rx: f * .69, dark: 0 }); }); }
  q = at(0, 1.12); b.put(cube, c, q[0], y + 1.32 * s, q[1], { sx: 2.7 * s, sy: .06 * s, sz: .85 * s, ry: ry, rx: .32, dark: 0 }); [-1.2, 1.2].forEach(function (u) { q = at(u, 1.42); b.put(rod, '#7a5638', q[0], y + .62 * s, q[1], { sx: .05 * s, sy: 1.2 * s, sz: .05 * s }); });
  box('#4a6f8e', 0, .72, .81, .52, 1.1, .04, .1); [-.82, .82].forEach(function (u) { box('#5c4630', u, .95, .805, .52, .5, .03, 0); q = at(u, .828); L_(x).put(cube, '#ffcf7d', q[0], y + .95 * s, q[1], { sx: .4 * s, sy: .38 * s, sz: .02 * s, ry: ry, dark: 0 }); });
}
function cow(x, z, s, ry, c) { var b = T_(x), y = .35, cs = Math.cos(ry), sn = Math.sin(ry), at = function (g, col, u, h, v, w, t, d) { b.put(g, col, x + (u * cs + v * sn) * s, y + h * s, z + (-u * sn + v * cs) * s, { sx: w * s, sy: t * s, sz: d * s, ry: ry }); }; at(blob, c, 0, .68, 0, .55, .3, .26); at(blob, c, .28, .92, 0, .17, .15, .14); at(blob, c, .66, .86, 0, .2, .16, .14); at(blob, '#d9a58c', .82, .8, 0, .09, .09, .1); [-.34, .34].forEach(function (u) { [-.13, .13].forEach(function (v) { at(rod, c, u, .25, v, .055, .5, .055); }); }); [-.09, .09].forEach(function (v) { at(cone, '#4a4038', .6, 1.08, v, .025, .2, .025); }); }
function hay(x, z, s) { T_(x).put(rod, '#d9b45a', x, .35 + .4 * s, z, { sx: .72 * s, sy: .8 * s, sz: .72 * s }); T_(x).put(cone, '#e6c56c', x, .35 + 1.15 * s, z, { sx: .92 * s, sy: .8 * s, sz: .92 * s }); }
function field(x, z, w, d, soil, crop, tall_) { var b = T_(x), n = Math.round(d / .62); b.put(cube, soil, x, .4, z, { sx: w, sy: .12, sz: d, dark: 0 }); b.put(cube, '#9c7d50', x, .44, z + d / 2, { sx: w + .3, sy: .2, sz: .22, dark: 0 }); for (var i = 0; i < n; i++) for (var j = 0, m = Math.max(2, Math.round(w / 2.6)); j < m; j++) { var c = C2.set(crop).multiplyScalar(between(.88, 1.12)), h = tall_ * between(.82, 1.15), at = { sx: w / m + .02, sy: h, sz: .32, dark: .45 }; G_(x).put(row, c, x - w / 2 + (j + .5) * w / m, .46 + h / 2, z - d / 2 + (i + .5) * d / n, at).put(lid, c, x - w / 2 + (j + .5) * w / m, .46 + h / 2, z - d / 2 + (i + .5) * d / n, at); } }
function pole(x, z, h) { T_(x).put(rod, '#6b5a4a', x, .35 + h / 2, z, { sx: .055, sy: h, sz: .055 }).put(cube, '#6b5a4a', x, .1 + h, z, { sx: .08, sy: .07, sz: .9 }); }
function wire(x0, x1, z, h) { for (var j = 0; j < 6; j++) { var a = j / 6, b = (j + 1) / 6, ya = -.9 * a * (1 - a), yb = -.9 * b * (1 - b), l = (x1 - x0) / 6; T_(x0).put(cube, '#4b4740', x0 + (a + b) / 2 * (x1 - x0), .12 + h + (ya + yb) / 2, z + .4, { sx: Math.hypot(l, yb - ya), sy: .018, sz: .018, rz: Math.atan2(yb - ya, l), dark: 0 }); } }

/* ---- the city ---- */
var WALLS = ['#f0d9c0', '#d8e2ea', '#e9b99b', '#c9d5dd', '#f3e6cf', '#b8ccd9', '#e2c6a4', '#dcd6e4', '#cfdcd2'];
function block(row, x, z, w, h, d, c) {
  var cw = .58, ch = .62, ox = Math.floor(rnd() * 8), oy = Math.floor(rnd() * 8); tall[row].put(cube, c, x, .35 + h / 2, z, { sx: w, sy: h, sz: d, dark: .28, uv: function (u, v, f) { return f === 2 || f === 3 ? [.02, .02] : [(Math.round((f < 2 ? d : w) / cw) * u + ox) / 8, (Math.round(h / ch) * v + oy) / 8]; } });
  var b = T_(x), y = .35 + h; b.put(cube, C2.set(c).multiplyScalar(.82), x, y + .06, z, { sx: w + .14, sy: .14, sz: d + .14, dark: 0 }); if (rnd() > .35) b.put(cube, '#a8acb0', x + between(-.2, .2) * w, y + .35, z, { sx: w * .34, sy: .6, sz: d * .34 }); if (rnd() > .5) b.put(rod, pick(['#2f3a4a', '#e8e4da']), x - w * .28, y + .42, z + d * .2, { sx: .26, sy: .55, sz: .26 }); // a rooftop water tank
  if (h > 11 && rnd() > .4) { b.put(rod, '#8d949c', x, y + 1.4, z, { sx: .04, sy: 2.4, sz: .04 }); L_(x).put(blob, '#ff6a5a', x, y + 2.65, z, { s: .09, dark: 0 }); }
}
jobs.push(function () {
for (x = -44; x < 88;) { thin = ease((x - 58) / 30); w = between(1.9, 3.1); if (rnd() > thin * .55) { h = between(2.2, 4.6) * (1 - thin * .45); block(0, x + w / 2, -21.5 + between(-.5, .5), w, h, between(2, 2.8), pick(WALLS)); T_(x).put(cube, pick(['#ff7a4d', '#2f8f9d', '#ffc043', '#d8574f', '#4d79c7']), x + w / 2, 1.42, -19.9, { sx: w * .92, sy: .08, sz: .9, rx: .25, dark: 0 }); L_(x).put(cube, '#ffd9a0', x + w / 2, .95, -20.02, { sx: w * .74, sy: .62, sz: .05, dark: 0 }); } x += w + between(.12, .5) + thin * 2.6; }
}, function () {
for (x = -48; x < 84;) { thin = ease((x - 54) / 28); w = between(2.6, 4.4); if (rnd() > thin * .6) block(1, x + w / 2, -31 + between(-2.5, 2.5), w, between(5.5, 11.5) * (1 - thin * .6), between(2.6, 3.8), pick(WALLS)); x += w + between(.3, 1.4) + thin * 3; }
for (x = -60; x < 86;) { thin = ease((x - 52) / 32); w = between(3.6, 6); if (rnd() > thin * .5) block(2, x + w / 2, -52 + between(-6, 6), w, between(11, 21) * (1 - thin * .68), between(3.5, 5), pick(WALLS)); x += w + between(.4, 2.4) + thin * 3; }
[[22, -40, 17], [57, -36, 12]].forEach(function (c) { var b = T_(c[0]), h = c[2]; b.put(cube, '#f0b429', c[0], h / 2, c[1], { sx: .32, sy: h, sz: .32, dark: 0 }).put(cube, '#f0b429', c[0] + 2.4, h, c[1], { sx: 8.4, sy: .3, sz: .3, dark: 0 }).put(cube, '#7c8086', c[0] - 1.6, h - .4, c[1], { sx: .9, sy: .8, sz: .7 }).put(rod, '#5a5a5a', c[0] + 4.6, h - 1.9, c[1], { sx: .02, sy: 3.6, sz: .02 }); }); // cranes: the city is never finished
for (x = -44; x < 74; x += between(3.2, 5.2)) tree(x, -17.1 + between(-.2, .2), between(.62, .9));
for (x = -42; x < 90; x += 5.5) { T_(x).put(rod, '#4a5560', x, 1.55, -13.3, { sx: .045, sy: 2.4, sz: .045 }).put(cube, '#4a5560', x + .25, 2.75, -13.3, { sx: .6, sy: .06, sz: .08 }); L_(x).put(blob, '#fff0cf', x + .5, 2.68, -13.3, { sx: .14, sy: .07, sz: .1, dark: 0 }); }
T_(20).put(cube, '#6d6f76', 0, .37, -15.1, { sx: 175, sy: .06, sz: 2.6, dark: 0 }); for (x = -84; x < 86; x += 1.8) T_(x).put(cube, '#f2ecdf', x, .41, -15.1, { sx: .8, sy: .02, sz: .07, dark: 0 });

});

/* the metro: up on pillars in the city, down on the ground by the time it reaches the fields */
function railY(x) { return .5 + 3.1 * (1 - ease((x - 62) / 28)); }
jobs.push(function () { for (x = -90; x < 230; x += 2) { var ya = railY(x), yb = railY(x + 2), hi = ya > 1; T_(x).put(cube, hi ? '#cfc8bb' : '#a38b6c', x + 1, (ya + yb) / 2 - .12, -18.7, { sx: Math.hypot(2, yb - ya) + .03, sy: hi ? .34 : .3, sz: 1.05, rz: Math.atan2(yb - ya, 2), dark: .2 }); if (hi && (x / 2) % 3 === 0) T_(x).put(rod, '#b9b2a6', x, ya / 2, -18.7, { sx: .22, sy: ya, sz: .22 }).put(cube, '#b9b2a6', x, ya - .38, -18.7, { sx: .5, sy: .3, sz: 1.1 }); } });
var car = new Batch(plain), carL = new Batch(glow); car.put(new T.RoundedBoxGeometry(2.5, .82, .8, 3, .14), '#f4f2ec', 0, .5, 0, { dark: .1 }).put(cube, '#e2513a', 0, .3, .402, { sx: 2.5, sy: .12, sz: .02, dark: 0 }).put(cube, '#7d8790', 0, .93, 0, { sx: 1.6, sy: .08, sz: .5 }); for (i = 0; i < 5; i++) if (i !== 2) carL.put(cube, '#ffe0a0', -.94 + i * .47, .62, .403, { sx: .33, sy: .28, sz: .02, dark: 0 }); else car.put(cube, '#a9b4bc', -.94 + i * .47, .52, .403, { sx: .3, sy: .52, sz: .02, dark: 0 });
var train = [0, 1, 2, 3].map(function () { var g = new T.Group(); car.mesh(g); glowing.push(carL.mesh(g)); land.add(g); return g; });

/* autos, cars and a bus along the front */
function ride(kind, c) {
  var b = new Batch(plain), l = new Batch(glow), g = new T.Group(), wheels = function (xs, r) { xs.forEach(function (x) { b.put(rod, '#22242b', x, r, .28, { sx: r, sy: .14, sz: r, rx: Math.PI / 2, dark: 0 }).put(rod, '#22242b', x, r, -.28, { sx: r, sy: .14, sz: r, rx: Math.PI / 2, dark: 0 }); }); };
  if (kind === 'auto') { b.put(new T.RoundedBoxGeometry(.98, .42, .62, 3, .12), '#2b2f38', 0, .4, 0).put(new T.RoundedBoxGeometry(.9, .12, .66, 3, .05), '#f5c02c', -.06, 1.02, 0).put(cube, '#f5c02c', -.42, .75, 0, { sx: .1, sy: .5, sz: .6 }).put(rod, '#2b2f38', .3, .78, .27, { sx: .025, sy: .5, sz: .025, rz: .2 }).put(rod, '#2b2f38', .3, .78, -.27, { sx: .025, sy: .5, sz: .025, rz: .2 }); wheels([-.3, .34], .14); l.put(blob, '#fff2c8', .5, .42, 0, { s: .06, dark: 0 }); }
  else if (kind === 'bus') { b.put(new T.RoundedBoxGeometry(2.7, 1.05, .84, 3, .12), c, 0, .8, 0).put(cube, '#f6efe0', 0, 1.02, .423, { sx: 2.7, sy: .06, sz: .01, dark: 0 }); for (var i = 0; i < 5; i++) l.put(cube, '#ffe2a8', -.98 + i * .49, 1, .424, { sx: .38, sy: .34, sz: .02, dark: 0 }); wheels([-.85, .85], .2); }
  else { b.put(new T.RoundedBoxGeometry(1.45, .34, .7, 3, .12), c, 0, .38, 0).put(new T.RoundedBoxGeometry(.82, .32, .6, 3, .12), '#33475a', -.06, .66, 0).put(cube, c, -.06, .82, 0, { sx: .6, sy: .03, sz: .52, dark: 0 }); wheels([-.44, .44], .15); l.put(cube, '#fff2c8', .72, .4, .2, { sx: .04, sy: .08, sz: .14, dark: 0 }).put(cube, '#ff6a55', -.72, .42, .2, { sx: .04, sy: .08, sz: .14, dark: 0 }); }
  b.mesh(g); glowing.push(l.mesh(g)); land.add(g); return g;
}
var traffic = [['auto'], ['car', '#d9583d'], ['bus', '#c8443a'], ['car', '#e9e4da'], ['auto'], ['car', '#3f78a8'], ['auto'], ['car', '#e0a32e']].map(function (k, n) { return { g: ride(k[0], k[1]), at: n * 17.3 + between(0, 8), v: n % 2 ? -between(1.5, 2.1) : between(1.6, 2.4) }; });

/* ---- the edge of town ---- */
jobs.push(function () {
for (x = 68; x < 104; x += between(2.6, 4)) { tree(x, -17 + between(-.4, .4), between(.8, 1.2)); if (rnd() > .4) palm(x + 1.6, -23.5 + between(-2, 2), between(.95, 1.25)); if (rnd() > .5) tree(x + 1, -28 + between(-3, 3), between(1, 1.5)); }
for (x = 78; x < 206; x += 7) { pole(x, -16.6, 3.4); wire(x, x + 7, -16.6, 3.4); }

});

/* ---- the village ---- */
var FIELDS = [['#7d6a3f', '#7dbb4a', .32], ['#8a6f42', '#d9b64c', .42], ['#6d8f5a', '#a4cf5a', .2], ['#9a6f45', '#5d9b43', .55], ['#7f6a3e', '#c9c95a', .3]];
[0, 1, 2, 3, 4].forEach(function (zz) { jobs.push(function () { for (x = 92 + zz * 1.5; x < 205;) { w = between(5, 8.5); var z = -27.5 - zz * 7.2; if (!(zz === 0 && x > 112 && x < 142)) { var f = pick(FIELDS); field(x + w / 2, z, w - .35, 6.6, f[0], f[1], f[2]); } x += w; } }); });
jobs.push(function () {
T_(120).put(cube, '#cba878', 146, .385, -15, { sx: 122, sy: .05, sz: 1.9, dark: 0 }); // the lane
[[101, -21.6, .95, .25, '#c2583a', '#f3e8d2'], [113.4, -22.2, 1.12, -.1, '#b94f35', '#f6eee0'], [118.2, -25.6, 1, .35, '#c96542', '#dcb98e'], [122.6, -21.8, 1.05, .12, '#bd5638', '#e6d3b0'], [128.2, -25, 1.15, -.25, '#c2583a', '#f3e8d2'], [133.2, -21.6, 1, .2, '#b34a32', '#d6ae82'], [138.4, -24.6, 1.1, -.12, '#c96542', '#f6eee0'], [147, -22, 1, .15, '#bd5638', '#ead9b8'], [156, -23, 1.1, -.2, '#c2583a', '#f3e8d2'], [168, -22, 1, .1, '#b94f35', '#dcb98e'], [184, -22.5, 1.1, 0, '#c2583a', '#f3e8d2']].forEach(function (h) { house.apply(null, h); });
[[97, -24], [107.5, -20.6], [110.4, -26], [120.3, -20.4], [122.8, -28.2], [133.8, -29], [135.8, -20.3], [142, -21], [150.4, -26], [163, -21], [176, -23]].forEach(function (p) { palm(p[0], p[1], between(1.05, 1.5)); });
[[105, -24.6, 1.3], [116, -20.2, .8], [125.6, -21, 1.15], [130.8, -21.4, .8], [144, -25, 1.6], [152, -21, 1.1], [172, -25, 1.5], [99, -34, 1.2], [118, -36, 1.4], [137, -42, 1.5], [127, -52, 1.6], [109, -48, 1.5], [148, -46, 1.6]].forEach(function (p) { tree(p[0], p[1], p[2]); });
for (x = 84; x < 260; x += 9) { G_(x).put(hill, pick(['#7fa85a', '#8db265', '#6f9b56']), x + between(-4, 4), -.6, -72 - between(0, 14), { sx: between(10, 17), sy: between(3.4, 5.6), sz: between(8, 12), dark: .1 }); G_(x).put(hill, pick(['#86a873', '#7b9f76']), x + between(-5, 5), -1, -118 - between(0, 20), { sx: between(16, 28), sy: between(7, 12), sz: 14, dark: .1 }); if (rnd() > .3) tree(x + between(-4, 4), -62 + between(-2, 2), between(1.4, 2)); } // green hills
tree(126.6, -17.8, 1.75, '#4f8a3c'); T_(126).put(rod, '#d8c4a0', 126.6, .5, -17.8, { sx: 1.25, sy: .4, sz: 1.25 }); // the big tree with a stone seat round it
[[108.6, -19.4, 1], [110, -19.9, .8], [141, -19.2, 1.05], [159, -19.5, 1]].forEach(function (p) { hay(p[0], p[1], p[2]); });
[[104.6, -19.6, .9, .4, '#f3ede2'], [106.4, -20.2, .85, -2.6, '#b98a63'], [119.4, -19.1, .95, 2.9, '#f3ede2'], [139, -19.5, .9, .2, '#8a6248'], [150, -19.4, .95, 2.7, '#f3ede2']].forEach(function (p) { cow(p[0], p[1], p[2], p[3], p[4]); });
T_(130).put(rod, '#b7aa95', 130.2, .72, -18.2, { sx: .62, sy: .74, sz: .62 }).put(rod, '#2f5f73', 130.2, 1.1, -18.2, { sx: .48, sy: .02, sz: .48, dark: 0 }).put(rod, '#7a5638', 129.6, 1.35, -18.2, { sx: .05, sy: 1.9, sz: .05 }).put(rod, '#7a5638', 130.8, 1.35, -18.2, { sx: .05, sy: 1.9, sz: .05 }).put(rod, '#7a5638', 130.2, 2.28, -18.2, { sx: .05, sy: 1.4, sz: .05, rz: Math.PI / 2 }); // the well
['#ff7a4d', '#ffd35c', '#4d9fc7', '#e85c7a', '#f6f1e6'].forEach(function (c, n) { G_(116).put(cube, c, 114.9 + n * .52, 1.42, -19.9, { sx: .42, sy: .56 + n % 2 * .14, sz: .02, dark: .1 }); }); T_(116).put(cube, '#5a4a3a', 116, 1.72, -19.9, { sx: 2.9, sy: .02, sz: .02 }).put(rod, '#7a5638', 114.6, 1.05, -19.9, { sx: .04, sy: 1.5, sz: .04 }).put(rod, '#7a5638', 117.4, 1.05, -19.9, { sx: .04, sy: 1.5, sz: .04 }); // washing
T_(121).put(rod, '#c9ced4', 121.7, 3.0, -21.8, { sx: .035, sy: 1.1, sz: .035 }).put(dome, '#e6eaee', 121.7, 3.5, -21.7, { sx: .3, sy: .1, sz: .3, rx: -2.1, dark: 0 }); // and the dish that makes the job possible

});
tall.concat(things, greens, lights).forEach(function (b) { jobs.push(function () { if (!b.p.length) return; if (b.m === glow) lamps(b); else b.mesh(); b.p = b.n = b.c = b.u = null; }); });
var dim = new T.Color('#8a8578');
return { land: land, build: function (done) { var t = performance.now(); while (jobs.length && performance.now() - t < 24) jobs.shift()(); if (jobs.length) setTimeout(this.build.bind(this, done), 0); else done(); }, tick: function (clock, night) {
  wall.emissiveIntensity = Math.min(1.5, night * 2.1); glow.color.set('#ffffff').lerp(dim, 1 - clamp(night * 2.2, 0, 1));
  var s = (clock * 5.2) % 300 - 90; train.forEach(function (g, k) { var x = s - k * 2.58; g.position.set(x, railY(x) + .06, -18.7); g.rotation.z = Math.atan2(railY(x + .5) - railY(x - .5), 1); });
  traffic.forEach(function (t) { var L = 150, x = ((t.at + t.v * clock) % L + L) % L - 68; t.g.position.set(x, .4, t.v > 0 ? -14.5 : -15.7); t.g.rotation.y = t.v > 0 ? 0 : Math.PI; t.g.scale.setScalar(clamp((82 - x) / 5, .001, 1)); });
} };
};
