/* Mahesh works at home. Play the career story to follow him from the city to the village.
   The company colours, logos, dates and lengths of the steps come from the career list. */
(function () {
"use strict";
var T = window.THREE, doc = document, root = doc.documentElement;
var hero = doc.querySelector('.hero'), cv = doc.querySelector('[data-scene]'), roles = [].slice.call(doc.querySelectorAll('.st .ro')).reverse();
if (!hero || !cv) return;
var stage = hero.querySelector('.stage'), calm = matchMedia('(prefers-reduced-motion: reduce)'), R;
function plain() { root.classList.remove('scene', 'climbing'); if (copyBlock) copyBlock.hidden = false; if (box) box.hidden = true; begun = 0; volume(); root.classList.add('noscene'); }
if (!T || !roles.length || !window.MAHESH || !window.PLACES) return plain();
try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'default' }); } catch (e) { return plain(); }
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

/* ---- times of day: he starts on a clear morning, climbs through a night, and arrives at sunrise ---- */
var DAYS = [
  [0, { top: '#4f95cd', mid: '#a8d3e8', low: '#fdebd0', sea: '#2f8fa8', deep: '#125272', glint: '#ffffff', sun: '#fff1d6', amb: '#dcecf5', gnd: '#7fa3a8', hill: '#6f9a94', pow: 2.7, fill: 1.75, night: 0, az: -.5, el: .55 }],
  [3, { top: '#3a86c8', mid: '#8fc7e6', low: '#e6f1ec', sea: '#2790ad', deep: '#0f4f73', glint: '#ffffff', sun: '#fffaf0', amb: '#e2f0fa', gnd: '#7aa5b0', hill: '#5f9184', pow: 2.9, fill: 1.8, night: 0, az: -.15, el: .85 }],
  [5, { top: '#5b6fa8', mid: '#eaa98f', low: '#ffc46b', sea: '#8a6f97', deep: '#33406f', glint: '#ffdca0', sun: '#ffc592', amb: '#f6ddd2', gnd: '#8f7590', hill: '#76608a', pow: 2.5, fill: 1.7, night: .1, az: .65, el: .26 }],
  [6.7, { top: '#0a1233', mid: '#1f3268', low: '#4d5f97', sea: '#1c3262', deep: '#08102c', glint: '#a9c1ff', sun: '#a9bfff', amb: '#6f84c4', gnd: '#1b2548', hill: '#141d41', pow: 1.5, fill: 1.2, night: 1, az: -.5, el: .7 }],
  [8, { top: '#79bbd9', mid: '#ffe0bc', low: '#ffcd8d', sea: '#7f8fae', deep: '#2b4a78', glint: '#fff0cc', sun: '#ffdfab', amb: '#ffefda', gnd: '#cead9e', hill: '#877391', pow: 3.15, fill: 1.82, night: 0, az: .5, el: .4 }]
].map(function (d) { Object.keys(d[1]).forEach(function (k) { if (typeof d[1][k] === 'string') d[1][k] = new T.Color(d[1][k]); }); return d; });
var now = {}; Object.keys(DAYS[0][1]).forEach(function (k) { var v = DAYS[0][1][k]; now[k] = v.isColor ? v.clone() : v; });
function daylight(p) {
  var i = 1; while (i < DAYS.length - 1 && p > DAYS[i][0]) i++;
  var a = DAYS[i - 1], b = DAYS[i], t = ease((p - a[0]) / (b[0] - a[0]));
  Object.keys(now).forEach(function (k) { if (now[k].isColor) now[k].lerpColors(a[1][k], b[1][k], t); else now[k] = lerp(a[1][k], b[1][k], t); });
}

/* ---- world ---- */
var scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(30, 1, .1, 900);
scene.add(world); var haze = scene.fog = new T.Fog('#ffffff', 24, 175);
var hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.6), sun = new T.DirectionalLight(0xffffff, 2.6), lamp = new T.PointLight(0xffd9b0, 0, 9, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
var sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 50;
scene.add(hemi, sun, sun.target, lamp);
var NOISE = 'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';

var skyU = { dawn: { value: 0 }, top: { value: now.top }, mid: { value: now.mid }, low: { value: now.low }, sunC: { value: now.sun }, hill: { value: now.hill }, night: { value: 0 }, T: { value: 0 }, dir: { value: new T.Vector3(0, 1, 0) } };
var sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: NOISE + `uniform vec3 top,mid,low,sunC,hill,dir;uniform float night,T,dawn;varying vec3 v;
  void main(){ vec3 d=normalize(v); float a=atan(d.x,-d.z), e=max(d.y,0.);
    float s=n2(vec2(a*9.+T*.01,e*70.+sin(a*7.)*2.))-.5, s2=n2(vec2(a*24.-T*.012,e*150.+sin(a*11.)*2.))-.5;
    float t=clamp(e*2.5+s*.12+s2*.06,0.,1.);
    vec3 c=t<.42?mix(low,mid,t/.42):mix(mid,top,(t-.42)/.58);
    float g=max(dot(d,dir),0.); c=mix(c,sunC,pow(g,7.)*.34+pow(g,60.)*.4);
    if(night>.02){vec2 q=vec2(a*70.,e*110.),k=floor(q);float st=step(.965,h1(k))*smoothstep(.16,.02,length(fract(q)-.5-(h1(k+3.)-.5)*.5));c+=st*night*(.55+.45*sin(T*1.6+h1(k+9.)*50.))*smoothstep(.03,.2,e);}
    float h=.014+.03*max(0.,sin(a*1.7+.6))*(.7+.3*sin(a*13.))+.008*sin(a*29.)+.004*sin(a*67.);
    c=mix(c,mix(hill,low,.45)*(.95+s2*.25),smoothstep(.0012,-.0012,d.y-h*1.25+.012*sin(a*5.)));
    c=mix(c,hill*(.94+s*.35),smoothstep(.0012,-.0012,d.y-h*.72));
    if(dawn>0.){
      float glow=length(vec2(a+.344,d.y-.063));
      vec3 morning=mix(low,top,smoothstep(.0,.225,e+s*.02));
      float plume=smoothstep(.56,.78,.6*n2(vec2(a*7.+T*.006,e*60.))+.4*n2(vec2(a*16.,e*125.)));
      morning=mix(morning,vec3(1.,.86,.69),plume*.65);
      morning+=vec3(.55,.32,.09)*exp(-glow*9.);
      morning=mix(morning,vec3(1.,.98,.78),1.-smoothstep(.033,.034,glow));
      c=mix(c,morning,dawn);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }` }));
sky.renderOrder = -2; scene.add(sky);

var mirror = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 });
var rings = []; for (var i = 0; i < 6; i++) rings.push(new T.Vector4(0, 0, 9, 0)); // x, z, age, strength
var seaU = { sea: { value: now.sea }, deep: { value: now.deep }, glint: { value: now.glint }, low: { value: now.low }, sunC: { value: now.sun }, dir: skyU.dir, T: skyU.T, M: { value: mirror.texture }, res: { value: new T.Vector3(1, 1, 1) }, rip: { value: rings } };
var sea = new T.Mesh(new T.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: seaU,
  vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader: NOISE + `uniform vec3 sea,deep,glint,low,sunC,dir,res;uniform float T;uniform sampler2D M;uniform vec4 rip[6];varying vec3 w;
  void main(){ vec3 V=cameraPosition-w; float D=length(V), fr=pow(1.-clamp(V.y/D,0.,1.),4.);
    vec2 p=w.xz; float far=smoothstep(12.,120.,D);
    float a=n2(vec2(p.x*.75+T*.22,p.y*3.2-T*.12)), b=n2(vec2(p.x*1.7-T*.3,p.y*6.5+T*.2)), c0=n2(p*vec2(.12,.42)+T*.04);
    float wave=(a*.6+b*.4-.5)*(1.-far*.8); float bend=wave, shine=0.;
    for(int i=0;i<6;i++){ if(rip[i].w<=0.)continue; float d=length(p-rip[i].xy),t=rip[i].z,e=exp(-pow((d-t*2.6)/(.22+t*.3),2.))*exp(-t*1.5)*rip[i].w; bend+=sin(d*9.-t*22.)*e*.8; shine+=e; }
    vec3 c=mix(deep,sea,clamp(.25+fr*.75+wave*.5+(c0-.5)*.5,0.,1.)); c=mix(c,low,fr*fr*.4);
    vec2 uv=gl_FragCoord.xy/res.xy+vec2(bend*.022,bend*.03)*clamp(9./D,.2,1.4); vec4 m=texture2D(M,uv);
    c=c*(1.-m.a*.62)+m.rgb*.62;
    vec3 H=normalize(V/D+dir); float sp=pow(max(H.y+wave*.16*(1.-far),0.),260.);
    c+=sunC*min(sp,1.)*.55; c=mix(c,glint,smoothstep(.74,.8,a*.62+b*.42)*(1.-far)*.5+clamp(shine,0.,1.)*.55);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }` }));
scene.add(sea);

function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .82, metalness: 0 }, o)); }
function add(p, geo, m, x, y, z) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; }

/* ---- the steps: one for each job, as long as the job was ---- */
var MONTH = .26, DEEP = 2.3, RISE = .66, steps = [], total = 0;
var brush = (function () { // dry paint, so the blocks don't look like plastic
  var c = doc.createElement('canvas'), g; c.width = c.height = 256; g = c.getContext('2d'); g.fillStyle = '#f1f1f1'; g.fillRect(0, 0, 256, 256);
  for (var i = 0; i < 520; i++) { var v = Math.random() > .5 ? 255 : 205; g.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (.1 + Math.random() * .22) + ')'; g.lineWidth = 2 + Math.random() * 7; var x = Math.random() * 256, y = Math.random() * 256; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30 + Math.random() * 50, y + Math.random() * 6 - 3); g.stroke(); }
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
})();
function tile(img, year, dark) { // the logo and the year it began, on the front of a step
  var c = doc.createElement('canvas'), g; c.width = 256; c.height = 384; g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(48, 24, 160, 160, 40); g.fill();
  if (img && img.naturalWidth) g.drawImage(img, 72, 48, 112, 112);
  g.fillStyle = dark ? '#fff' : '#141a30'; g.font = '760 78px "Mona Sans",sans-serif'; g.textAlign = 'center'; g.fillText(year, 128, 282);
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
roles.forEach(function (li, k) {
  var st = li.style, a = +st.getPropertyValue('--a'), b = +st.getPropertyValue('--b'), next = roles[k + 1], img = li.querySelector('.rb img');
  var end = next ? Math.min(b, +next.style.getPropertyValue('--a')) : b, last = !next; if (last) end = Math.max(b, a + 13);
  var h = 1.35 + k * RISE, w = (end - a) * MONTH, col = new T.Color(last ? '#1d2748' : getComputedStyle(li).getPropertyValue('--c').trim() || '#7fb6c6');
  var g = new T.Group(), m = mat(0xffffff, { map: brush }), x = (a + end) / 2 * MONTH; g.position.x = x; world.add(g);
  var block = add(g, new T.RoundedBoxGeometry(w - .05, h + .3, DEEP, 4, .11), m, 0, (h - .3) / 2, 0);
  var tw = Math.min(.8, w * .74), front = add(g, new T.PlaneGeometry(tw, tw * 1.5), new T.MeshBasicMaterial({ transparent: true, opacity: 0 }), 0, h - tw * .75 - .06, DEEP / 2 + .012); front.castShadow = false;
  front.position.x = -w / 2 + tw / 2 + Math.min(.16, (w - tw) / 2);
  function skin() { front.material.map = tile(img, li.querySelector('time').dateTime.slice(0, 4), col.r * .3 + col.g * .59 + col.b * .11 < .2); front.material.needsUpdate = true; ask(); }
  steps.push({ block: block, g: g, m: m, h: h, w: w, x0: a * MONTH, x1: end * MONTH, stand: a * MONTH + Math.min(w / 2, .75), col: col, pale: new T.Color('#e9e4da').lerp(col, .22), on: 0, v: 0, dip: 0, front: front, skin: skin });
  if (img) { img.loading = 'eager'; if (!img.complete) img.addEventListener('load', skin); }
  total = Math.max(total, end);
});
var N = steps.length - 1, top = steps[N];

/* the flag he is climbing to */
var pole = new T.Group(); pole.position.set(top.w / 2 - .22, top.h, -.8); top.g.add(pole);
add(pole, new T.CylinderGeometry(.03, .035, 2.7, 10), mat('#f4efe4'), 0, 1.35, 0); add(pole, new T.SphereGeometry(.07, 16, 12), mat('#ffb829'), 0, 2.72, 0);
var cloth = new T.PlaneGeometry(1.25, .78, 14, 6).translate(.63, 2.24, 0), rest = cloth.attributes.position.array.slice(); add(pole, cloth, mat('#ff5a36', { side: T.DoubleSide }));

/* what stands on the steps: street lamps and planters in the city, grass and a rope cot in the village */
var lampGlow = new T.MeshBasicMaterial({ color: '#ffffff' }), seat = new T.Vector3(top.g.position.x + .42, top.h, -.1), leafC = ['#6fa844', '#86bb50', '#5a9440'].map(function (c) { return mat(c); });
function lampPost(s, x) { var g = new T.Group(), m = mat('#3c4654'); g.position.set(x, s.h, -.86); s.g.add(g); add(g, new T.CylinderGeometry(.07, .09, .14, 14), m, 0, .07); add(g, new T.CylinderGeometry(.026, .034, 2.2, 10), m, 0, 1.1); add(g, new T.CylinderGeometry(.13, .09, .05, 16), m, 0, 2.46); var b = add(g, new T.CylinderGeometry(.1, .07, .2, 16), lampGlow, 0, 2.32); b.castShadow = false; }
function planter(s, x, c) { var g = new T.Group(); g.position.set(x, s.h, -.82); s.g.add(g); add(g, new T.CylinderGeometry(.16, .12, .26, 18), mat(c), 0, .13); [[0, .42, 0, .17], [.11, .36, .05, .12], [-.1, .37, -.02, .13]].forEach(function (b, i) { add(g, new T.SphereGeometry(b[3], 14, 10), leafC[i], b[0], b[1], b[2]); }); }
function tufts(s, n) { for (var i = 0; i < n; i++) { var front = i % 3 === 0, x = (Math.random() - .5) * (s.w - .4), z = front ? DEEP / 2 - .16 : -DEEP / 2 + .14 + Math.random() * .3; for (var j = 0; j < 4; j++) { var o = add(s.g, new T.ConeGeometry(.022, .16 + Math.random() * .12, 5), leafC[(i + j) % 3], x + j * .045 - .07, s.h + .07, z + Math.random() * .05); o.rotation.z = (j - 1.5) * -.24; o.castShadow = false; } if (i % 4 === 1) add(s.g, new T.SphereGeometry(.035, 10, 8), mat(i % 8 === 1 ? '#ffb829' : '#ff7a5c'), x, s.h + .16, z); } }
if (N > 6) { planter(steps[1], steps[1].w / 2 - .4, '#c96a45'); lampPost(steps[2], .3); planter(steps[2], steps[2].w / 2 - .5, '#3f78a8'); lampPost(steps[4], .3); planter(steps[5], .55, '#c96a45'); lampPost(steps[6], .7); tufts(steps[7], 26); }
(function () {
  var g = new T.Group(), wood = mat('#95512a', { roughness: .6 }), knob = mat('#d9583d', { roughness: .5 }), c = doc.createElement('canvas'), x = c.getContext('2d'), i, W2 = .62, D = .36; c.width = c.height = 128;
  for (i = 0; i < 16; i++) for (var j = 0; j < 16; j++) { x.fillStyle = (i + j) % 4 < 2 ? '#f6ecd6' : (i - j + 32) % 8 < 2 ? '#d9583d' : '#e6d4ae'; x.fillRect(i * 8, j * 8, 7.4, 7.4); } var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  var bindings = new T.InstancedMesh(new T.TorusGeometry(.035,.008,6,14), mat('#e4ba7c'), 40);
  var loop = new T.Object3D();
  loop.rotation.y = Math.PI / 2;
  for (i = 0; i < 40; i++) {
    loop.position.set((i - 19.5)*.027,.25,D);
    loop.updateMatrix();
    bindings.setMatrixAt(i,loop.matrix);
  }
  g.add(bindings);
  g.position.set(.42, top.h, -.2); top.g.add(g); add(g, new T.RoundedBoxGeometry(W2 * 2, .05, D * 2, 2, .02), mat('#ffffff', { map: t }), 0, .25);
  [-1, 1].forEach(function (s) { add(g, new T.CylinderGeometry(.034, .034, W2 * 2, 12), wood, 0, .25, s * D).rotation.z = Math.PI / 2; add(g, new T.CylinderGeometry(.034, .034, D * 2, 12), wood, s * W2, .25, 0).rotation.x = Math.PI / 2; [-1, 1].forEach(function (q) { add(g, new T.CylinderGeometry(.05, .036, .32, 14), wood, s * W2, .16, q * D); add(g, new T.SphereGeometry(.052, 14, 10), knob, s * W2, .335, q * D); }); });
  add(g, new T.CylinderGeometry(.036, .027, .09, 16), new T.MeshStandardMaterial({ color: '#b9713a', roughness: .15 }), .42, .325, .12); add(g, new T.CylinderGeometry(.038, .037, .02, 16), new T.MeshStandardMaterial({ color: '#f3e2c8', roughness: .2 }), .42, .378, .12); // tea
})();

function turf(s) { var o = add(s.g, new T.RoundedBoxGeometry(s.w - .02, .13, DEEP + .03, 4, .06), mat('#7fae4c', { map: brush }), 0, s.h - .045); o.castShadow = false; s.turf = o; }
if (N > 6) turf(steps[7]); turf(top);

/* The final landing opens onto a hillside. Use a fixed seed so the same
   flowers appear in the static first frame and in the moving scene. */
var meadow = new T.Group();
meadow.position.set(seat.x, top.h, 0);
world.add(meadow);
(function () {
  var seed = 19, pen = new T.Object3D();
  function rand() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  function pick(colors) { return colors[Math.floor(rand() * colors.length)]; }
  function rise(x, z) {
    var edge = ease((Math.hypot(x, z) - .65) / 1.25);
    return edge * (.05 * Math.sin(3 * x + z) + .04 * Math.cos(4 * z - x) - .19 * Math.max(-z, 0));
  }
  var lawn = new T.PlaneGeometry(16, 14, 128, 112).rotateX(-Math.PI / 2);
  var pos = lawn.attributes.position, cols = [], c = new T.Color(), shade = new T.Color('#386243');
  for (var i = 0; i < pos.count; i++) {
    var x = pos.getX(i), z = pos.getZ(i);
    pos.setY(i, rise(x, z));
    c.set('#afca60').lerp(shade, clamp(.29 + .17 * z + .13 * Math.sin(3 * x + z) + rand() * .08, 0, 1));
    c.multiplyScalar(1 - .57 * Math.exp(-3 * x*x - 6 * z*z));
    cols.push(c.r,c.g,c.b);
  }
  lawn.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  lawn.computeVertexNormals();
  add(meadow, lawn, mat('#ffffff', { vertexColors:true })).castShadow = false;

  // Batch blades, stones and flowers by shape rather than drawing each separately.
  var blades = [], round = [], stems = [];
  function plant(list, color, x, y, z, sx, sy, sz, angle, twist) {
    pen.position.set(x, y, z);
    pen.scale.set(sx, sy, sz);
    pen.rotation.set(0, twist || 0, angle || 0, 'YXZ');
    pen.updateMatrix();
    list.push([pen.matrix.clone(), color]);
  }
  function scatter(list, geo, shadows) {
    var group = new T.InstancedMesh(geo, mat('#ffffff'), list.length);
    list.forEach(function (item, n) { group.setMatrixAt(n, item[0]); group.setColorAt(n, c.set(item[1])); });
    group.castShadow = shadows;
    group.receiveShadow = true;
    meadow.add(group);
  }
  // Sky fill in the shadow under the seat, with stronger contact at each foot.
  var canvas = doc.createElement('canvas');
  canvas.width = canvas.height = 128;
  var g = canvas.getContext('2d'), falloff = g.createRadialGradient(64,64,0,64,64,64);
  falloff.addColorStop(0,'rgba(46,29,17,.73)');
  falloff.addColorStop(1,'rgba(46,29,17,0)');
  g.fillStyle = falloff;
  g.fillRect(0,0,128,128);
  var shadow = new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas), transparent:true, depthWrite:false});
  function contact(x,z,w,d) {
    var drop = add(meadow, new T.PlaneGeometry(w,d).rotateX(-Math.PI/2), shadow,x,.004,z);
    drop.castShadow = drop.receiveShadow = false;
  }
  [-.62,.62].forEach(function(x){ contact(x,.16,.26,.2); contact(x,-.56,.26,.2); });
  contact(-.1,.24,.69,.4);
  var grass = ['#567f36','#8db137','#749833','#bad24b','#376842'];
  for (i = 0; i < 1230; i++) {
    x = rand()*4.8-2.4; z = rand()*4.25-1.2;
    if (Math.hypot(x, z * 1.13) < .69 + rand()*.14) continue;
    var y = rise(x,z), size = (.017 + rand()*.105) * (Math.abs(x) < .65 ? .48 : 1);
    for (var j = -2; j <= 2; j++) {
      plant(blades, pick(grass), x+j*.013,y-.01,z+rand()*.025,.009+size*.05,size*(1+rand()*.65),.009,-j*.34,rand()*2-1);
    }
    if (rand() < .12) plant(round, pick(['#aaa17c','#b99a75','#766e5a']), x,y,z,size*.85,size*.57,size*.7,rand()*.5);
    if (rand() > .11 || size < .067) continue;
    var length = size * 1.8, r = size*.24;
    plant(stems, '#588136', x,y,z,.005,length,.005);
    var petals = pick(['#ffaf0e','#fffbea','#ff7045','#fffbde']);
    for (j = 0; j < 6; j++) {
      var a = j*Math.PI/3;
      plant(round, petals, x+r*.85*Math.cos(a),y+length+r*.76*Math.sin(a),z-r*.42*Math.sin(a),r*.66,r*.62,r*.45);
    }
    plant(round, '#ffad0c', x,y+length+r*.12,z+r*.27,r*.55,r*.53,r*.5);
  }
  scatter(blades, new T.ConeGeometry(1,1,4).translate(0,.5,0), false);
  scatter(stems, new T.CylinderGeometry(1,1,1,5).translate(0,.5,0), false);
  scatter(round, new T.SphereGeometry(1,9,6), true);

  // The distant ridges fade into the morning sky, beyond the roofs.
  ['#efad8c','#c58b83','#926f7a','#747880','#758765'].forEach(function (color, i) {
    var ridge = new T.PlaneGeometry(120, 18, 320, 1), p = ridge.attributes.position, colors = [];
    for (var j = 0; j < p.count; j++) {
      var u = p.getX(j) + 13 * i;
      var crest = 1.8 * Math.sin(u*.28) + .57*Math.sin(u*.8) + .24*Math.sin(u*2) + rand()*.19;
      var high = p.getY(j) > 0;
      p.setY(j, high ? 2.45 - i*1.1 + crest * (1 - i * .13) : -13);
      c.set(color).lerp(shade.set('#ffdaaa'), high ? .06 : .96);
      colors.push(c.r,c.g,c.b);
    }
    ridge.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    var layer = add(meadow, ridge, new T.MeshBasicMaterial({vertexColors:true, fog:false}), 0, 0, -62+i*6);
    layer.castShadow = layer.receiveShadow = false;
  });
})();
/* the shore behind him */
var places = window.PLACES(T, clamp, ease); scene.add(places.land);
var UNDER = [4, 12, 22, 34, 46, 58, 72, 93, 111]; // which part of the shore is behind each step
function shore(x) { for (var k = 0; k < N - 1 && x > steps[k + 1].stand; k++); var t = clamp((x - steps[k].stand) / (steps[k + 1].stand - steps[k].stand), 0, 1), a = k / N * 8, at_ = function (v) { var i = Math.min(7, Math.floor(v)); return lerp(UNDER[i], UNDER[i + 1], v - i); }; return lerp(at_(a), at_((k + 1) / N * 8), t); }

/* clouds and gulls */
var clouds = [], cm = mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: .3, fog: false });
[[13, 19, -74, 2.3], [38, 24, -84, 3.1], [60, 20, -78, 2.6], [82, 25, -88, 3.2]].forEach(function (c, n) {
  var g = new T.Group(); [[0, 0, 1], [1.1, -.12, .78], [-1.15, -.16, .72], [.45, .45, .8], [-.5, .34, .66], [2, -.3, .5], [-2, -.32, .46]].forEach(function (b) { var o = add(g, new T.SphereGeometry(b[2], 20, 14), cm, b[0], b[1], 0); o.scale.y = .72; o.castShadow = o.receiveShadow = false; });
  g.position.set(c[0], c[1], c[2]); g.scale.setScalar(c[3]); scene.add(g); clouds.push({ g: g, x: c[0], s: .06 + n * .02 });
});
var gulls = [0, 1, 2].map(function (n) {
  var g = new T.Group(), m = mat('#ffffff', { side: T.DoubleSide }), wing = function (s) { var b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.09, 0, 0, .11, .5 * s, .05, 0, .5 * s, .05, 0, 0, 0, .11, .56 * s, .04, .1], 3)); b.computeVertexNormals(); return add(g, b, m); };
  var o = { g: g, l: wing(-1), r: wing(1), n: n }; add(g, new T.SphereGeometry(.08, 10, 8), m).scale.set(.8, .8, 2.2); world.add(g); return o;
});

/* ---- Mahesh ---- */
var he = window.MAHESH(T, clamp, ease), me = he.me, limb = he.bones, arm = he.aim, hips = limb.hips, chest = limb.chest, head = limb.head; world.add(me);
var cb = {}; function hear(n, a, b) { if (cb.s) cb.s[n](a, b); } // sounds, once someone turns them on

/* puffs, when he lands */
var puff = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), mat('#ffffff', { roughness: 1 }), 40), bits = [], i, dummy = new T.Object3D(), PAINT = ['#ff5a36', '#ffb829', '#4da3ff', '#34c759', '#ffffff'].map(function (c) { return new T.Color(c); });
puff.frustumCulled = false; for (i = 0; i < 40; i++) { bits.push({ life: 0 }); puff.setColorAt(i, PAINT[4]); } world.add(puff); var nb = 0;
function burst(x, y, z, n, party) { for (var i = 0; i < n; i++) { var b = bits[nb], a = i / n * Math.PI * 2; b.x = x; b.y = y + .04; b.z = z; b.vx = Math.cos(a) * (party ? 1.6 : 1.1) * (.6 + Math.random() * .6); b.vz = Math.sin(a) * (party ? 1.2 : .8); b.vy = party ? 3 + Math.random() * 2.2 : .5 + Math.random() * .5; b.g = party ? 6 : 1.6; b.life = b.full = party ? 1.7 : .55; b.r = party ? .05 : .085; puff.setColorAt(nb, party ? PAINT[i % 5] : PAINT[4]); nb = (nb + 1) % 40; } puff.instanceColor.needsUpdate = true; }
function ring(x, z, s) { var o = rings.shift(); o.set(x, z, 0, s); rings.push(o); }

/* ---- the climb ---- */
var at = N, goal = N, dir = 1, turn = .35, idle = 0, landed = -1, squash = 0, sv = 0, clock = 0, last = 0, begun = 0, cheer = 0, sat = 1, wore = 0, foot = 1, key = 0, W = 0, H = 0, small = false, look = { x: 0, y: 0 }, lookAt = { x: 0, y: 0 }, quality = 1, wide = true, room = 1, slow = 0, seen = true, queued = 0, vx = 0;
function leg(k) { // from step k to the next: run to the edge if it is far, then jump
  var a = steps[k], b = steps[k + 1], edge = Math.max(a.stand, a.x1 - .42), run = edge - a.stand; if (run < .5) { run = 0; edge = a.stand; }
  var tr = run / 4.4, tj = .62 + (b.stand - edge) * .045; return { run: tr / (tr + tj), edge: edge, time: tr + tj };
}
var legs = steps.slice(1).map(function (_, k) { return leg(k); });
function up(k) { return steps[k].h + steps[k].dip; }
function pose(dt) {
  var k = Math.min(N - 1, Math.floor(at)), f = at - k, L = legs[k], a = steps[k], b = steps[k + 1], x, y, air = 0, run = 0, q = 0, move = Math.abs(goal - at) > .0005;
  if (f <= 0) { x = a.stand; y = up(k); } else if (f >= 1) { x = b.stand; y = up(k + 1); }
  else if (f < L.run) { x = lerp(a.stand, L.edge, f / L.run); y = up(k); run = 1; }
  else { q = (f - L.run) / (1 - L.run); var crouch = .16, t = clamp((q - crouch) / (1 - crouch), 0, 1); x = lerp(L.edge, b.stand, t); y = lerp(up(k), up(k + 1), t) + 4 * t * (1 - t) * (.85 + (b.stand - L.edge) * .1); air = t > 0 ? Math.sin(Math.PI * t) : 0; if (t === 0) sv = lerp(sv, 0, .5), squash = lerp(squash, -.22 * Math.sin(q / crouch * Math.PI / 2), .5); }
  var kit = f <= 0 ? k : f >= 1 || (air && q > .56) ? k + 1 : k; if (he.wear(kit, fresh)) { if (!fresh && !calm.matches && clock > 1) { burst(x, y + .75, .5, 9); hear('pop'); } }
  if (air && !wore) hear('hop'); wore = air ? 1 : 0;
  var rest_ = at >= N && !move && (!touring || sat === 1 || (cheer <= 0 && idle > .3)); if (calm.matches) sat = rest_ ? 1 : 0; else { var was = sat; sat = clamp(sat + (rest_ ? dt / .75 : -dt * 4), 0, 1); if (was < 1 && sat === 1) { sv = -1.6; hear('sit'); } }
  var S = ease(sat); if (sat > 0) { x = lerp(x, seat.x, S); y = lerp(y, up(N) - .2, S) + Math.sin(Math.PI * S) * .5; }
  me.position.set(x, y, lerp(.25, seat.z, S));
  var here = Math.round(at); if (Math.abs(at - here) < .0005 && landed !== here) {
    if (landed >= 0 && !calm.matches) { sv = -3.4; steps[here].v = -1.5; burst(x, steps[here].h, .25, here === N ? 40 : 9, here === N); ring(steps[here].x0 + .1, DEEP / 2, .9); ring(steps[here].x1 - .1, DEEP / 2 + .1, .7); if (here === N) cheer = 2.6; } hear('land', here, here === N); landed = here;
  }
  if (!move) idle += dt; else { idle = 0; cheer = 0; } cheer = Math.max(0, cheer - dt);
  sv += (-squash * 210 - sv * 15) * dt; squash += sv * dt; squash = clamp(squash, -.3, .3);
  hips.scale.set(1 - squash * .45, 1 + squash, 1 - squash * .45);
  var want = move ? dir * 1.3 : sat > .3 ? -.38 : small ? .1 : -.12; turn += (want - turn) * (fresh || calm.matches ? 1 : 1 - Math.exp(-dt * 11)); me.rotation.y = turn;
  look.x += (lookAt.x - look.x) * (1 - Math.exp(-dt * 6)); look.y += (lookAt.y - look.y) * (1 - Math.exp(-dt * 6));
  var s = clock, br = Math.sin(s * 2.1), rs = Math.sin(x * 6.4), rc = Math.cos(x * 6.4), J = cheer > 0 ? 1 : 0, sit = sat > .45, hold = he.holds('mug') || he.holds('cloud') || he.holds('glass'), busy = he.holds('laptop') || he.holds('board') || he.holds('plan');
  var wave = !move && !sit && !J && !(hold && busy) && ((clock > 1.4 && clock < 4.4) || (idle > 1 && idle % 13 > 10 && idle % 13 < 12.2)), sip = hold && !move && !J && !he.holds('cloud') && idle % 8 > 3 && idle % 8 < 5;
  if (run && rs * foot < 0) { foot = -foot; hear('foot'); }
  if (sit && sat === 1 && cb.s && s > key) { hear('key'); key = s + (Math.sin(s * 1.1) > .2 ? .09 + Math.random() * .12 : .7); }
  var hop = J && !sit ? Math.abs(Math.sin(s * 7)) * .16 : 0; hips.position.y = .56 + (run ? Math.abs(rs) * .06 : 0) + hop - (squash < 0 && !sit ? -squash * .3 : 0);
  function set(o, rx, rz) { var e = fresh || calm.matches ? 1 : 1 - Math.exp(-dt * 22); o.rotation.x += (rx - o.rotation.x) * e; o.rotation.z += ((rz || 0) - o.rotation.z) * e; }
  set(chest, sit ? .1 + br * .008 : run ? .2 : air ? .14 : .01 + br * .012); chest.scale.y = 1 + (run || air ? 0 : br * .01);
  var bend = sit ? 0 : Math.max(0, -squash) * 3.2, a1 = sit ? -1.45 : run ? rs * .95 : air ? -1.05 * air : -bend, b1 = sit ? 1.42 : run ? Math.max(0, rc) * 1.25 : air ? 1.35 * air : bend * 1.7, a2 = sit ? -1.45 : run ? -rs * .95 : air ? .5 * air : -bend, b2 = sit ? 1.42 : run ? Math.max(0, -rc) * 1.25 : air ? .75 * air : bend * 1.7;
  set(limb.hl, a1, sit ? -.1 : 0); set(limb.kl, b1); set(limb.hr, a2, sit ? .1 : 0); set(limb.kr, b2); set(limb.al, air ? .45 * air : run ? clamp(-(a1 + b1), -.45, .4) : -(a1 + b1)); set(limb.ar, air ? .55 * air : run ? clamp(-(a2 + b2), -.45, .4) : -(a2 + b2));
  var ty = sit ? Math.sin(s * 19) * .05 * (Math.sin(s * 1.1) > .2 ? 1 : 0) : 0, lw = wave && hold, rw = wave && !hold;
  if (sit) { set(arm.sl, -.56 + ty, .17); set(limb.el, -.82 - ty); set(arm.sr, -.56 - ty, -.17); set(limb.er, -.82 + ty); }
  else {
    set(arm.sl, J ? -2.8 : lw ? -.25 : run ? -rs * (busy ? .4 : 1) : air ? (busy ? -.9 : -2.1) * air : .06, J ? -.75 : lw ? -2.35 : air ? -.4 : busy ? -.2 : -.15 - br * .015); set(limb.el, J ? -.25 : lw ? 0 : run ? (busy ? -.6 : -1.35) : air ? -.5 : busy ? -.12 : -.22, lw ? -.35 - Math.sin(s * 11) * .42 : 0);
    if (hold && !J) { set(arm.sr, sip ? -.95 : run ? -.5 + rs * .08 : -.45, sip ? -.22 : .16); set(limb.er, sip ? -1.72 : -1.3); }
    else { set(arm.sr, J ? -2.8 : rw ? -.25 : run ? rs : air ? -1.5 * air : .06, J ? .75 : rw ? 2.35 : air ? .5 : .15 + br * .015); set(limb.er, J ? -.25 : rw ? 0 : run ? -1.35 : air ? -.5 : -.22, rw ? .35 + Math.sin(s * 11) * .42 : 0); }
  }
  he.shoulders(); var glance = sit && !J && s % 7 < 4.6 ? 1 : 0; hy += ((move ? 0 : glance ? 0 : look.x * .62 - turn * .55) - hy) * (fresh || calm.matches ? 1 : 1 - Math.exp(-dt * 9)); hx += ((move ? -.12 * air : glance ? .16 : look.y * .3) - hx) * (fresh ? 1 : 1 - Math.exp(-dt * 9)); head.rotation.set(hx + br * .01, hy, wave ? (lw ? .09 : -.09) : Math.sin(s * .7) * .025);
  var bl = 1 - ease(Math.abs((s + 1) % 4.4 - 3.2) / .115); he.look(move ? .1 : look.x * .8, glance ? .52 : look.y * .6, bl); limb.bl.position.y = limb.br.position.y = .405 + (air || J ? .022 : 0); he.smile(!!(air || J || wave));
  he.carry(fresh || calm.matches ? 1 : dt, s, (x - (vx || x)) / dt, sat); vx = x;
}
function move(dt) {
  if (calm.matches) { at = goal; return; }
  var d = goal - at; if (Math.abs(d) < 1e-6) return; dir = d > 0 ? 1 : -1;
  var k = clamp(d > 0 ? Math.floor(at + 1e-6) : Math.ceil(at - 1e-6) - 1, 0, N - 1), v = 1 / legs[k].time * (1 + Math.max(0, Math.abs(d) - 1) * .75), n = at + dir * v * dt;
  if (dir > 0 && n >= k + 1) n = k + 1; if (dir < 0 && n <= k) n = k; at = dir > 0 ? Math.min(n, goal) : Math.max(n, goal);
}

/* The landing frame is the present day. Only play the trip on request. */
var copyBlock = hero.querySelector('.hero-c'), box = hero.querySelector('[data-climb]');
var cue = hero.querySelector('[data-cue]'), pause = hero.querySelector('[data-pause]');
var menu = doc.querySelector('[data-ov]'), paused = false, touring = false, shown = -1, next = 0;
var READ = 2.65;
var seek = hero.querySelector('[data-seek]');
if (seek) {
  seek.max = N;
  seek.addEventListener('input', function () {
    jump(seek.valueAsNumber);
    setPaused(true);
  });
}
function words() {
  var k = touring ? Math.floor(at + .12) : -1;
  if (shown === k) return;
  shown = k;
  if (k < 0) return;
  var li = roles[k], note = li.querySelector('.rd + p');
  seek.value = k;
  seek.style.setProperty('--progress', 100 * k / N + '%');
  seek.nextElementSibling.textContent = (k + 1) + ' / ' + roles.length;
  seek.setAttribute('aria-valuetext', (k + 1) + ' of ' + roles.length + ', ' + li.querySelector('h4').textContent);
  box.querySelector('[data-when]').textContent = li.querySelector('.rd').textContent;
  box.querySelector('h2').textContent = li.querySelector('h4').textContent;
  box.querySelector('.hero-p').textContent = k === N ? stage.dataset.village : note ? note.textContent : '';
}
function play(tour) {
  if (!tour && box.contains(doc.activeElement)) cue.focus({preventScroll:true});
  touring = tour;
  root.classList.toggle('climbing', tour);
  copyBlock.hidden = tour;
  box.hidden = !tour;
  cue.querySelector('span').textContent = tour ? 'Skip to now' : 'Play my journey';
  jump(tour ? 0 : N);
  setPaused(false);
}
function jump(index) {
  at = goal = landed = index;
  sat = index === N ? 1 : 0;
  cheer = idle = squash = sv = vx = 0;
  bits.forEach(function (b) { b.life = 0; });
  fresh = true;
  next = clock + READ;
  words();
}
function setPaused(value) {
  paused = value;
  pause.classList.toggle('paused', value);
  pause.title = value ? 'Resume animation' : 'Pause animation';
  pause.setAttribute('aria-label', pause.title);
  last = performance.now();
  volume();
  ask();
}
function aim() {
  if (!touring || at !== goal || clock < next) return;
  if (goal < N) { next = clock + legs[goal].time + READ; goal++; }
  else if (sat === 1 && idle > 4.2) play(false);
}
if (cue) cue.addEventListener('click', function () {
  if (!touring && stage.getBoundingClientRect().top < -64) stage.scrollIntoView({block:'start'});
  play(!touring);
});
if (pause) pause.addEventListener('click', function () { setPaused(!paused); });
calm.addEventListener('change', function () {
  if (calm.matches && cue) play(false);
  if (calm.matches && on) knob.click();
  ask();
});

/* ---- camera ---- */
var LAMP = new T.Color('#ffe2a0'), eye = new T.Vector3(), tgt = new T.Vector3(), E = new T.Vector3(), G = new T.Vector3(), fresh = true, hy = 0, hx = 0;
function film(dt) {
  var x = me.position.x, k = Math.floor(at), f = at - k;
  var y = k >= N ? top.h : lerp(steps[k].h, steps[k + 1].h, ease(f));
  var finish = touring ? ease((sat - .05) / .95) : 1;
  var scale = wide ? Math.max(1, 1.32 / cam.aspect) : room;
  G.set(x + (wide ? .28 : .06) * (1 - finish), y + lerp(.85, .8, finish), 0);
  E.set(x + lerp(-1.95, 1.15, finish), y + lerp(1.85, 1.28, finish), lerp(9.5, 5.82, finish));
  E.x += look.x * .14; E.y -= look.y * .075;
  var e = fresh ? 1 : 1 - Math.exp(-dt * 7);
  eye.lerp(E, e); tgt.lerp(G, e);
  cam.position.copy(tgt).addScaledVector(E.copy(eye).sub(tgt), scale);
  cam.lookAt(tgt);
  cam.setViewOffset(W, H, wide ? -W * .224 : 0, wide ? -H * .012 : -H * .19, W, H);
  cam.updateProjectionMatrix();
  fresh = false;
}
function frame(t) {
  queued = 0; if (!W || !seen) return; var raw = t - last, dt = Math.min(.04, Math.max(.001, raw / 1000));
  if (!touring && !fresh && !calm.matches && !paused && raw < 32) { ask(); return; }
  last = t;
  if (paused && !fresh) return;
  if (!paused) clock += dt;
  if (calm.matches) clock = .9;
  aim(); move(dt); daylight(at);
  steps.forEach(function (s, k) {
    s.v += (-s.dip * 120 - s.v * 9) * dt; s.dip += s.v * dt; s.g.position.y = s.dip;
    var lit = at > k - .35 ? 1 : 0; s.on += (lit - s.on) * (fresh || calm.matches ? 1 : 1 - Math.exp(-dt * 7)); s.m.color.lerpColors(s.pale, s.col, s.on); s.front.material.opacity = .35 + .65 * s.on; if (k === N) s.front.material.opacity = s.on;
  });
  pose(dt); film(dt); words();
  var village = !touring || sat > .85;
  meadow.visible = village;
  pole.visible = top.block.visible = top.front.visible = top.turf.visible = !village;
  steps.forEach(function (s) { s.g.visible = s === top || !village; });
  var P = cloth.attributes.position; for (var i = 0; i < P.count; i++) { var fx = rest[i * 3]; P.setZ(i, Math.sin(fx * 5 - clock * 5.5) * .1 * fx); P.setY(i, rest[i * 3 + 1] + Math.sin(fx * 3 - clock * 4) * .03 * fx - fx * fx * .05); } P.needsUpdate = true; cloth.computeVertexNormals();
  clouds.forEach(function (c) { c.g.position.x = c.x + clock * c.s; }); cm.color.copy(now.sun).lerp(PAINT[4], .6 - now.night * .6); cm.emissive.copy(now.low).lerp(PAINT[4], .4 - now.night * .4); cm.emissiveIntensity = .36 - now.night * .22;
  gulls.forEach(function (g) { g.g.visible = W / H > 1; var a = clock * .32 + g.n * 2.1; g.g.position.set(tgt.x + 3 + Math.cos(a) * (3.6 + g.n), tgt.y + 3 + g.n * .6 + Math.sin(a * 1.7) * .3, -11 + Math.sin(a) * 3); g.g.scale.setScalar(.85); g.g.rotation.y = -a; g.g.rotation.z = .2; var fl = Math.sin(clock * 7 + g.n) * .5; if (village) {
      g.g.position.set(tgt.x - 1.3 + .65 * Math.sin(clock * .17) + g.n * .52, tgt.y + 1.54 + .2 * Math.sin(a), -11);
      g.g.rotation.y = .48 * Math.sin(a);
      g.g.rotation.z = .1 * Math.cos(a);
      g.g.scale.setScalar(.23 + .05*g.n);
    }
    g.l.material.color.set(village ? '#694533' : '#ffffff');
    g.l.rotation.z = -fl; g.r.rotation.z = fl;
  });
  bits.forEach(function (b, i) { if (b.life > 0) { b.life -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } dummy.position.set(b.x || 0, b.y || 0, b.z || 0); dummy.scale.setScalar(b.life > 0 ? b.r * Math.min(1, b.life / b.full * 1.6) : 0); dummy.updateMatrix(); puff.setMatrixAt(i, dummy.matrix); }); puff.instanceMatrix.needsUpdate = true;
  rings.forEach(function (r) { r.z += dt; if (r.z > 4) r.w = 0; });
  // light
  var ce = Math.cos(now.el); skyU.dir.value.set(Math.sin(now.az) * ce, Math.sin(now.el), -Math.cos(now.az) * ce); // where the glow is
  sun.position.set(me.position.x + Math.sin(now.az) * 14 - 3 - sat * 14, me.position.y + 9 + now.el * 7, 13); sun.target.position.copy(me.position); sun.color.copy(now.sun); sun.intensity = now.pow; hemi.color.copy(now.amb); hemi.groundColor.copy(now.gnd); hemi.intensity = now.fill;
  lamp.position.set(me.position.x + .9, me.position.y + 1.9, 1.9); lamp.intensity = now.night * 4.5; skyU.dawn.value = ease(sat); skyU.night.value = now.night; skyU.T.value = clock; sky.position.copy(cam.position);
  // the shore, the haze and the lamps
  places.land.position.y = 1.26 * ease(sat);
  places.land.position.z = -8 * ease(sat);
  places.land.position.x = tgt.x - shore(tgt.x - .5) - 24 * ease(sat); places.tick(clock, clamp(now.night * 1.15 + (at > 4 && at < 7 ? .1 : 0), 0, 1)); haze.near = 12; haze.far = 78; haze.color.copy(now.low).lerp(now.mid, .7); lampGlow.color.set('#d9d5c9').lerp(LAMP, clamp(now.night * 1.6, 0, 1)); he.rim.copy(now.sun).lerp(now.mid, .35);
  if (cb.s) cb.s.mood(ease((shore(tgt.x) - 62) / 30), now.night);
  // what the water shows: the same world upside down
  if (!village) {
    sky.visible = sea.visible = false; clouds.forEach(function (c) { c.g.visible = false; }); world.scale.y = places.land.scale.y = -1; sun.shadow.intensity = 0; R.shadowMap.autoUpdate = false; R.setRenderTarget(mirror); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); R.setRenderTarget(null);
    world.scale.y = places.land.scale.y = 1;
  }
  sky.visible = true; sea.visible = !village; clouds.forEach(function (c) { c.g.visible = !village && wide; }); sun.shadow.intensity = .62; R.shadowMap.autoUpdate = true; R.render(scene, cam);
  // a slow graphics chip gets fewer pixels, not fewer frames
  if (raw < 400 && clock > 1 && !paused && !calm.matches) { slow = Math.max(-30, slow + (raw > (touring ? 36 : 56) ? 1 : -1)); if (slow > 22 && quality > .72) { quality = Math.max(.72, quality * .85); slow = 0; size(true); } }
  if (!calm.matches && !paused) ask();
}
function ask() { if (!queued && begun && seen && !doc.hidden && (!menu || menu.hidden)) queued = requestAnimationFrame(frame); }
function size(force) {
  var w = stage.clientWidth, h = stage.clientHeight; if (!force && w === W && Math.abs(h - H) < 2) return; W = w; H = h; small = W < 721; fresh = true;
  R.setPixelRatio(Math.min(small ? 2 : 1.75, devicePixelRatio || 1) * quality); R.setSize(W, H, false); var d = R.getPixelRatio();
  mirror.setSize(Math.round(W * d * .5), Math.round(H * d * .5));
  seaU.res.value.set(W * d, H * d, 1);
  cam.aspect = W / H; wide = !matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches;
  room = Math.max(1.62, .85 * H / W, H < 780 ? 1.93 : 0);
}
new IntersectionObserver(function (l) { seen = l[0].isIntersecting; if (seen) { last = performance.now(); ask(); } volume(); }).observe(stage);
addEventListener('resize', function () { size(); ask(); });
if (window.ResizeObserver) new ResizeObserver(function () { size(); ask(); }).observe(stage);
if (menu) new MutationObserver(function () { volume(); last = performance.now(); ask(); }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); begun = 0; plain(); });
hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; lookAt.x = clamp((e.clientX / W - .66) * 2, -1, 1); lookAt.y = clamp((e.clientY / H - .5) * 2, -1, 1); }, { passive: true });
hero.addEventListener('click', function (e) { // poke him and he hops
  if (e.target.closest('a,button') || calm.matches || paused || goal !== at || sat % 1) return; var v = me.position.clone(); v.y += .8; v.project(cam); var x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H + stage.getBoundingClientRect().top;
  if (Math.hypot(e.clientX - x, e.clientY - y) < H * .16) {
    cheer = 1.3;
    if (!sat) steps[Math.round(at)].v = -1;
    hear('poke');
  }
});
function warm() { // let the browser prepare the paint while the page stays quick to the touch
  steps.forEach(function (s) { s.skin(); }); size(); daylight(N); if (!R.compileAsync) return; R.setRenderTarget(mirror); var a = R.compileAsync(scene, cam); R.setRenderTarget(null); return Promise.race([Promise.all([a, R.compileAsync(scene, cam)]), new Promise(function (r) { setTimeout(r, 3000); })]);
}
function begin() { if (begun) return; begun = 1; size(true); aim(); at = goal; last = performance.now(); root.classList.add('scene'); ask(); }
/* ---- sound: off until someone asks for it ---- */
var knob = hero.querySelector('[data-sound]'), ctx = 0, on = false, hush = 0;
function volume() { if (!ctx) return; var play = begun && on && seen && !doc.hidden && !paused && (!menu || menu.hidden); clearTimeout(hush); if (play) ctx.resume(); if (cb.s) cb.s.volume(play ? .9 : 0); if (!play) hush = setTimeout(function () { ctx.suspend(); }, 700); }
if (knob) knob.addEventListener('click', function () {
  on = !on; knob.classList.toggle('on', on); knob.title = knob.querySelector('span').textContent = on ? 'Turn off sound' : 'Turn on sound';
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); var j = doc.createElement('script'); j.src = knob.dataset.sound; j.onload = function () { cb.s = window.SOUND(ctx); volume(); }; doc.head.appendChild(j); }
  volume();
});
doc.addEventListener('visibilitychange', function () { volume(); last = performance.now(); ask(); }); if (!window.AudioContext && !window.webkitAudioContext && knob) knob.remove();
var font = doc.fonts && doc.fonts.load ? doc.fonts.load('760 78px "Mona Sans"', '2017') : Promise.resolve(); Promise.all([he.ready, Promise.race([font, new Promise(function (r) { setTimeout(r, 2500); })])]).then(function () { return new Promise(function (r) { places.build(r); }).then(warm); }).then(begin, function (e) { if (window.console) console.error(e); plain(); });
})();
