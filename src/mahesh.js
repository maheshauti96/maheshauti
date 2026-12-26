/* The small cartoon Mahesh: his bones, his clothes and what he carries at each job.
   His shape comes from src/body.js, which scripts/avatar.mjs sculpts. */
window.MAHESH = function (T, clamp, ease) {
"use strict";
var BODY = window.BODY, rim = { value: new T.Color('#ffffff') }, I = new T.Quaternion(), H = 1.18;
function mat(c, o) { // cloth and skin catch a little light round the edge
  var k = (o && o.glow) || .5; o = Object.assign({ color: c, roughness: .78, metalness: 0 }, o); delete o.glow; var m = new T.MeshStandardMaterial(o);
  m.onBeforeCompile = function (s) { s.uniforms.rim = rim; s.fragmentShader = 'uniform vec3 rim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float edge=1.-saturate(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=rim*(diffuseColor.rgb*.8+.06)*pow(edge,3.)*' + k.toFixed(2) + ';\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = function () { return 'rim' + k; }; return m;
}
function add(p, geo, m, x, y, z, rx, ry, rz) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
function ball(r) { return new T.SphereGeometry(r, 24, 18); }
function rod(r, l, r2) { return new T.CylinderGeometry(r2 || r, r, l, 16); }
function box(w, h, d, r) { return new T.RoundedBoxGeometry(w, h, d, 3, r || .01); }

/* ---- bones ---- */
var me = new T.Group(), b = {}, A = .88;
BODY.bones.forEach(function (n) { b[n] = new T.Bone(); });
function hang(p, c, x, y, z) { b[c].position.set(x, y, z || 0); (p ? b[p] : me).add(b[c]); }
hang('', 'hips', 0, .56); hang('hips', 'chest', 0, 0); hang('chest', 'head', 0, H - .56);
[['l', -1], ['r', 1]].forEach(function (s) {
  hang('chest', 's' + s[0], s[1] * .2, .475); hang('s' + s[0], 'u' + s[0], 0, 0); hang('u' + s[0], 'e' + s[0], 0, -.205);
  hang('hips', 'h' + s[0], s[1] * .1, -.02); hang('h' + s[0], 'k' + s[0], 0, -.24); hang('k' + s[0], 'a' + s[0], 0, -.21);
  hang('head', 'b' + s[0], 0, 1.585 - H, .24); b['s' + s[0]].rotation.z = s[1] * A;
});

/* ---- clothes ---- */
var m = {
  skin: mat('#ffffff', { vertexColors: true, roughness: .62, glow: .75 }), hair: mat('#221d22', { vertexColors: true, roughness: .42, glow: 1.6 }), brow: mat('#1d1719', { roughness: .6 }), stache: mat('#5f4032'), lips: mat('#8e4238', { roughness: .5 }),
  grin: mat('#4a1a1c', { roughness: .5 }), teeth: mat('#fffaf2', { roughness: .35 }), tongue: mat('#d5655f', { roughness: .45 }),
  tee: mat('#3b3e49', { vertexColors: true, roughness: .92, side: T.DoubleSide }), collar: mat('#2c2f39', { vertexColors: true, roughness: .95 }), coat: mat('#27375e', { vertexColors: true, roughness: .88, side: T.DoubleSide }), jeans: mat('#34588f', { vertexColors: true, roughness: .9 }),
  shoe: mat('#f8f5ee', { vertexColors: true, roughness: .6 }), midsole: mat('#ffffff', { vertexColors: true, roughness: .55 }), sole: mat('#ff5a36', { vertexColors: true, roughness: .6 }), laces: mat('#d9dce6', { roughness: .8 })
}, uses = { head: 'skin', arms: 'skin', hands: 'skin' }, parts = {}, skeleton;
function unpack(d) {
  var i = 0; function uint() { var v = 0, s = 0, c; do { c = d[i++]; v |= (c & 127) << s; s += 7; } while (c > 127); return v; } function int() { var v = uint(); return v & 1 ? -(v + 1) / 2 : v / 2; }
  function rows(n, w, k) { var a = new Float32Array(n * w); for (var c = 0; c < w; c++) for (var j = 0, q = 0; j < n; j++) { q += int(); a[j * w + c] = q * k; } return a; }
  var made = BODY.parts.map(function (p) {
    var n = p[1], t = p[2] * 3, ix = new Uint16Array(t), hi = 0, j, g = new T.BufferGeometry(); for (j = 0; j < t; j++) { var v = uint(); ix[j] = hi - v; if (!v) hi++; }
    var pos = rows(n, 3, BODY.q), col = rows(n, 3, 1 / 63), id = rows(n, 2, 1), w = rows(n, 1, 1 / 32), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (j = 0; j < n * 3; j++) col[j] = Math.pow(col[j], 2.2); for (j = 0; j < n; j++) { si[j * 4] = id[j * 2]; si[j * 4 + 1] = id[j * 2 + 1]; sw[j * 4] = 1 - w[j]; sw[j * 4 + 1] = w[j]; }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.setIndex(new T.Uint16BufferAttribute(ix, 1)); g.computeVertexNormals();
    return [p[0], g];
  });
  // bind in the pose he was sculpted in, wherever the scene has him now
  var keep = [me.position.clone(), me.quaternion.clone(), me.scale.clone(), me.parent], spin = {}; if (me.parent) me.parent.remove(me); me.position.set(0, 0, 0); me.quaternion.identity(); me.scale.set(1, 1, 1);
  BODY.bones.forEach(function (n) { spin[n] = b[n].quaternion.clone(); b[n].quaternion.identity(); }); b.sl.rotation.z = -A; b.sr.rotation.z = A; me.updateMatrixWorld(true);
  skeleton = new T.Skeleton(BODY.bones.map(function (n) { return b[n]; }));
  made.forEach(function (p) { var o = new T.SkinnedMesh(p[1], m[uses[p[0]] || p[0]]); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; me.add(o); o.updateMatrixWorld(true); o.bind(skeleton, o.matrixWorld); parts[p[0]] = o; });
  ['stache', 'lips', 'grin', 'teeth', 'tongue', 'brow'].forEach(function (n) { parts[n].castShadow = false; });
  BODY.bones.forEach(function (n) { b[n].quaternion.copy(spin[n]); }); me.position.copy(keep[0]); me.quaternion.copy(keep[1]); me.scale.copy(keep[2]); if (keep[3]) keep[3].add(me); smile(false); wear(0, true);
}

/* ---- eyes: a ball, an iris, a pupil, a spark, and a lid that closes ---- */
var eyes = [-1, 1].map(function (s) {
  var g = new T.Group(), e = new T.Group(), lid = new T.Group(), low = new T.Group(), R = .062; g.position.set(s * .107, 1.502 - H, .2); g.rotation.y = s * .16; b.head.add(g); g.add(e, lid, low);
  function disc(r, a, c, o) { var q = add(e, new T.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, a), c, 0, 0, 0, Math.PI / 2); q.castShadow = false; if (o) q.receiveShadow = false; return q; }
  add(e, ball(R), new T.MeshStandardMaterial({ color: '#fbf8f4', roughness: .22 }), 0, 0, 0).castShadow = false;
  disc(R * 1.012, .66, new T.MeshStandardMaterial({ color: '#2c1a12', roughness: .2 })); disc(R * 1.02, .56, new T.MeshStandardMaterial({ color: '#6b3f22', roughness: .2 })); disc(R * 1.03, .34, new T.MeshStandardMaterial({ color: '#0d0808', roughness: .15 }));
  var sp = add(g, ball(.0095), new T.MeshBasicMaterial({ color: '#ffffff' }), .018, .024, .0605, 0); sp.castShadow = false; sp.scale.z = .4; var s2 = add(g, ball(.005), sp.material, -.016, -.016, .0625); s2.castShadow = false; s2.scale.z = .4;
  var skin = mat('#bd8159', { roughness: .62 }), lash = mat('#1d1514');
  function half(p, up) { var q = add(p, new T.SphereGeometry(R * 1.075, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin); q.castShadow = false; if (up) { q = add(p, new T.TorusGeometry(R * 1.07, .0042, 6, 28, Math.PI), lash, 0, 0, 0, Math.PI / 2); q.castShadow = false; } else p.scale.y = -1; }
  half(lid, true); half(low); return { ball: e, lid: lid, low: low, sp: [sp, s2] };
});
function look(x, y, shut) { eyes.forEach(function (e) { e.ball.rotation.set(clamp(y, -1, 1) * .3, clamp(x, -1, 1) * .42, 0); e.sp[0].visible = e.sp[1].visible = shut < .4; e.lid.rotation.x = -.62 + 1.1 * shut + clamp(y, -1, 1) * .12; e.low.rotation.x = .78 - .3 * shut; }); }
function smile(open) { ['grin', 'teeth', 'tongue'].forEach(function (n) { if (parts[n]) parts[n].visible = open; }); if (parts.lips) parts.lips.visible = !open; }

/* ---- what he carries ---- */
var things = {}, metal = new T.MeshStandardMaterial({ color: '#c9ced8', roughness: .32, metalness: .55 }), ink = mat('#1c2030'), paper = mat('#ffffff', { roughness: .9 }), flame = mat('#ff5a36'), leather = mat('#9a5b34');
function thing(n, bone, x, y, z, upright) { var g = new T.Group(); g.position.set(x, y, z); b[bone].add(g); g.scale.setScalar(.0001); g.visible = false; things[n] = { g: g, s: 0, v: 0, up: upright }; return g; }
function curve(pts, r, c, p, n) { return pts.slice(0, -2).reduce(function (_, q, i) { return i % 2 ? _ : add(p, new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3().fromArray(pts[i]), new T.Vector3().fromArray(pts[i + 1]), new T.Vector3().fromArray(pts[i + 2])), n || 14, r, 8), c); }, 0); }
var g = thing('pack', 'chest', 0, .28, -.2), canvas = mat('#2f7fb8', { roughness: .95 }), dark = mat('#1f567f', { roughness: .95 }); // a backpack
add(g, box(.32, .42, .15, .07), canvas); add(g, box(.25, .2, .07, .03), dark, 0, -.08, -.085); add(g, box(.19, .012, .012, .005), metal, 0, -.02, -.122); add(g, box(.29, .1, .16, .045), dark, 0, .17, -.006); add(g, new T.TorusGeometry(.035, .009, 8, 16, Math.PI), dark, 0, .225, .02); add(g, ball(.022), flame, .1, -.03, -.125);
[-1, 1].forEach(function (s) { curve([[s * .105, .19, .06], [s * .122, .315, .16], [s * .118, .2, .318], [s * .118, .02, .368], [s * .15, -.12, .24], [s * .17, -.17, .16], [s * .13, -.16, .06]], .017, dark, g); add(g, rod(.026, .05), flame, s * .19, -.1, -.01).scale.set(.6, 1, .8); });
g = thing('pass', 'chest', 0, 0, 0); // a new joiner's pass
[-1, 1].forEach(function (s) { curve([[s * .095, .575, .03], [s * .085, .5, .15], [0, .29, .172]], .0058, flame, g); }); add(g, box(.085, .115, .01, .008), paper, 0, .225, .176, .02); add(g, box(.085, .03, .012, .006), flame, 0, .268, .177, .02); add(g, ball(.018), ink, 0, .23, .181).scale.z = .25; add(g, box(.045, .008, .012, .003), ink, 0, .196, .177, .02);
function shell(g, open) { var alu = new T.MeshStandardMaterial({ color: '#acbcd0', roughness: .48, metalness: .21 }); add(g, box(.34, .016, .235, .008), alu); if (!open) { add(g, box(.34, .012, .235, .006), alu, 0, .014, 0); return; } add(g, box(.29, .003, .1, .001), ink, 0, .009, -.03); add(g, box(.1, .003, .06, .001), metal, 0, .009, .07); var lid = new T.Group(); lid.position.set(0, .008, -.115); lid.rotation.x = -.32; g.add(lid); add(lid, box(.34, .225, .01, .005), alu, 0, .115, 0); add(lid, box(.32, .2, .003, .001), new T.MeshBasicMaterial({ color: '#bfe3ff' }), 0, .116, .0055).castShadow = false; }
g = thing('laptop', 'el', .06, -.19, .02); g.rotation.set(.1, 0, Math.PI / 2); shell(g); add(g, box(.05, .004, .05, .002), flame, -.09, .021, .05, 0, .3); add(g, rod(.024, .004), mat('#ffb829'), .05, .021, -.03); add(g, box(.07, .004, .035, .002), mat('#34c759'), .08, .021, .06, 0, -.2);
function cans(g, k) { var pad = mat('#20232e', { roughness: .7 }), c = mat('#f3efe6', { roughness: .4 }); add(g, new T.TorusGeometry(.335 * k, .019, 10, 36, Math.PI), c); add(g, new T.TorusGeometry(.316 * k, .015, 8, 30, Math.PI * .6), pad, 0, 0, 0, 0, 0, Math.PI * .2); [-1, 1].forEach(function (s) { add(g, rod(.078, .05), c, s * .345 * k, -.03, 0, 0, 0, Math.PI / 2); add(g, rod(.07, .045), pad, s * .312 * k, -.03, 0, 0, 0, Math.PI / 2); add(g, rod(.042, .004), flame, s * (.345 * k + .026), -.03, 0, 0, 0, Math.PI / 2); }); }
g = thing('phones', 'head', 0, 1.5 - H, -.03); cans(g, 1); g.children[0].scale.y = g.children[1].scale.y = 1.13; g = thing('necked', 'chest', 0, .555, .035); cans(g, .5); g.rotation.x = -Math.PI / 2 + .25;
g = thing('mug', 'er', -.04, -.245, .02, true); var cup = mat('#ffb829', { roughness: .35 }); // coffee
add(g, new T.LatheGeometry([[0, -.05], [.046, -.05], [.052, -.043], [.054, .055], [.048, .057], [.046, .03], [0, .03]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 28), cup); add(g, rod(.046, .004), mat('#4b2a1a', { roughness: .25 }), 0, .036, 0); add(g, new T.TorusGeometry(.03, .009, 10, 20), cup, 0, .002, .068, 0, Math.PI / 2);
g = thing('board', 'el', .06, -.2, .05); g.rotation.set(.12, 0, Math.PI / 2); add(g, box(.3, .012, .22, .005), leather); add(g, box(.27, .004, .2, .001), paper, 0, .008, 0); add(g, box(.02, .012, .08, .004), metal, -.14, .012, 0); [0, 1, 2].forEach(function (i) { add(g, box(.012, .003, .15 - i * .03, .001), i ? ink : flame, -.08 + i * .05, .011, 0); });
g = thing('cloud', 'er', -.035, -.235, .02, true); var fluff = mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: .22 }), tied = new T.Group(); // a cloud on a string: serverless
g.add(tied); add(tied, rod(.004, .98), paper, 0, .46, 0).castShadow = false; [[0, 0, .15], [.15, -.03, .11], [-.15, -.035, .105], [.06, .085, .11], [-.07, .07, .095], [.25, -.055, .07], [-.24, -.06, .065]].forEach(function (c) { add(tied, ball(c[2]), fluff, c[0], 1.06 + c[1], 0); });
g = thing('glass', 'er', -.035, -.235, .02, true); g.rotation.order = 'YXZ'; var lens = new T.Group(); g.add(lens); lens.rotation.set(0, 0, -.25); add(lens, rod(.019, .19, .015), ink, 0, .0, 0); add(lens, rod(.022, .03), mat('#ffb829'), 0, .1, 0); add(lens, new T.TorusGeometry(.112, .0145, 12, 40), mat('#ffb829', { roughness: .35 }), 0, .225, 0); add(lens, rod(.108, .006), new T.MeshStandardMaterial({ color: '#d5f0ff', roughness: .05, transparent: true, opacity: .34 }), 0, .225, 0, Math.PI / 2).castShadow = false; // a search engine's magnifying glass
g = thing('tube', 'chest', 0, .28, -.19); g.rotation.z = .62; add(g, rod(.058, .56), mat('#d8573c')); [-.285, .285].forEach(function (y) { add(g, rod(.063, .035), ink, 0, y, 0); }); curve([[-.02, .27, 0], [.18, .2, .32], [.03, -.03, .35], [-.12, -.2, .3], [.02, -.27, 0]], .012, ink, g);
g = thing('plan', 'el', .035, -.235, .02); g.rotation.x = Math.PI / 2; add(g, rod(.03, .4), mat('#3f7fd0')); add(g, rod(.0305, .012), paper, 0, .09, 0); add(g, rod(.0305, .012), paper, 0, -.09, 0); add(g, rod(.024, .402), paper);
g = thing('lap', 'hips', 0, .087, .34); shell(g, true); g.children.forEach(function (part) { part.scale.multiplyScalar(1.42); part.position.multiplyScalar(1.42); }); // A small enamel code mark on the back of the lid.
var lid = g.children[3], enamel = mat('#334856');
[1,-1].forEach(function (s) {
  [1,-1].forEach(function (h) { add(lid, box(.027,.007,.004,.002), enamel, .038*s, .114+h*.009, -.006, 0,0,-s*h*.76); });
});
add(lid, box(.007,.049,.004,.002), enamel, 0,.114,-.006,0,0,.31);
g.rotation.y = Math.PI; g.children.forEach(function (c) { c.receiveShadow = false; });

var KIT = [ // one for each step, from the first job to this one
  { tee: '#3b3e49', has: ['pack', 'pass'] }, { tee: '#2f7f86', has: ['pack', 'laptop'] }, { tee: '#d9583d', has: ['phones', 'laptop'] }, { tee: '#5a6ea8', has: ['necked', 'mug'] }, { tee: '#f1ede4', coat: '#27375e', has: ['pass', 'board'] },
  { tee: '#3f9a62', has: ['cloud'] }, { tee: '#e0a32e', has: ['glass', 'necked'] }, { tee: '#3b3e49', coat: '#8a4a32', has: ['tube', 'plan', 'mug'] }, { tee: '#267374', has: [] }
], on = -1, colour = new T.Color('#3b3e49');
function wear(k, now) { var K = KIT[Math.min(k, KIT.length - 1)], was = on; if (on === k && !now) return false; on = k; colour.set(K.tee); if (parts.coat) parts.coat.visible = !!K.coat; if (K.coat) m.coat.color.set(K.coat); if (now) m.tee.color.copy(colour); return was >= 0 && was !== k; }
function holds(n) { return on >= 0 && KIT[Math.min(on, KIT.length - 1)].has.indexOf(n) >= 0; }
var q1 = new T.Quaternion(), q2 = new T.Quaternion();
function carry(dt, clock, vx, sat) { // things pop in and out with a spring
  m.tee.color.lerp(colour, 1 - Math.exp(-dt * 12)); m.collar.color.copy(m.tee.color).multiplyScalar(.8);
  Object.keys(things).forEach(function (n) { var t = things[n], to = n === 'lap' ? (sat > .85 ? 1 : 0) : holds(n) ? 1 : 0; t.v += ((to - t.s) * 230 - t.v * 17) * dt; t.s = Math.max(0, t.s + t.v * dt); if (dt > .5) { t.s = to; t.v = 0; } t.g.visible = t.s > .02; t.g.scale.setScalar(Math.max(.0001, t.s));
    if (t.up && t.g.visible) { t.g.parent.getWorldQuaternion(q1); me.getWorldQuaternion(q2); t.g.quaternion.copy(q1.invert()).multiply(q2); } });
  tied.rotation.z += (clamp(-vx * .09, -.8, .8) * Math.cos(me.rotation.y) + Math.sin(clock * 1.3) * .06 - tied.rotation.z) * (1 - Math.exp(-dt * 5)); tied.rotation.x = -Math.abs(vx) * .05 * Math.abs(Math.sin(me.rotation.y)) + Math.sin(clock * .9) * .05;
}
/* shoulders turn in two halves, so the sleeve doesn't pinch */
var aim = { sl: { rotation: { x: 0, z: 0 } }, sr: { rotation: { x: 0, z: 0 } } }, eu = new T.Object3D();
function shoulders() { ['l', 'r'].forEach(function (s) { var r = aim['s' + s].rotation; eu.rotation.set(r.x, 0, r.z); q1.copy(I).slerp(eu.quaternion, .5); b['s' + s].quaternion.copy(q1); b['u' + s].quaternion.copy(q1); }); }

var ready = !BODY || !window.DecompressionStream ? Promise.reject(new Error('no body')) : new Response(new Blob([Uint8Array.from(atob(BODY.data), function (c) { return c.charCodeAt(0); })]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (d) { unpack(new Uint8Array(d)); });
return { me: me, bones: b, aim: aim, look: look, smile: smile, wear: wear, holds: holds, carry: carry, shoulders: shoulders, ready: ready, rim: rim.value, mat: mat, KIT: KIT, parts: parts };
};
