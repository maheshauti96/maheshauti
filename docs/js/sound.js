/* Sound for the climb, made on the spot with Web Audio: there are no recordings.
   Loaded only when someone turns the sound on. */
window.SOUND = function (ctx, out) {
"use strict";
var main = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), squeeze = ctx.createDynamicsCompressor(), rate = ctx.sampleRate;
main.gain.value = 0; squeeze.threshold.value = -16; squeeze.ratio.value = 3; main.connect(squeeze); squeeze.connect(out || ctx.destination); wet.gain.value = .32; wet.connect(room); room.connect(main);
(function () { var b = ctx.createBuffer(2, rate * 1.7, rate); for (var c = 0; c < 2; c++) { var d = b.getChannelData(c), l = 0; for (var i = 0; i < d.length; i++) { l += ((Math.random() * 2 - 1) - l) * .45; d[i] = l * Math.pow(1 - i / d.length, 3.2); } } room.buffer = b; })();
function hiss(brown) { var b = ctx.createBuffer(1, rate * 5, rate), d = b.getChannelData(0), l = 0, i, n = d.length, f = rate * .5; for (i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.4; } else d[i] = w; } for (i = 0; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f); return b; } // the end fades into the start, so the loop has no click
var white = hiss(false), brown = hiss(true);
function node(type, f, q) { var n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || .7; return n; }
function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to || main); return g; }
function loop(buf, filters, to, speed) { var s = ctx.createBufferSource(), n = s; s.buffer = buf; s.loop = true; s.loopStart = .5; s.playbackRate.value = speed || 1; filters.forEach(function (f) { n.connect(f); n = f; }); n.connect(to); s.start(); return s; }
function sway(p, by, hz) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz; g.gain.value = by; o.connect(g); g.connect(p); o.start(); }
function side(v, to) { if (!ctx.createStereoPanner) return to; var p = ctx.createStereoPanner(); p.pan.value = v; p.connect(to); return p; }

/* the places */
var city = gain(0), village = gain(0), night = gain(0), water = gain(.085), hum = gain(.34, city), air = gain(.03, city), breeze = gain(.035, village);
loop(brown, [node('lowpass', 260)], hum); sway(hum.gain, .1, .07); loop(white, [node('bandpass', 850, .5)], air, .8); sway(air.gain, .012, .11);
loop(white, [node('bandpass', 620, .8)], water, .7); sway(water.gain, .028, .17); loop(white, [node('bandpass', 420, .5)], breeze, .6); sway(breeze.gain, .02, .09);
(function () { [4100, 4460].forEach(function (f, n) { var o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createOscillator(), q = ctx.createGain(); o.frequency.value = f; g.gain.value = .006; p.type = 'square'; p.frequency.value = 17 + n * 4; q.gain.value = .006; p.connect(q); q.connect(g.gain); o.connect(g); var s = gain(.6, side(n ? .5 : -.5, night)); sway(s.gain, .5, .6 + n * .23); g.connect(s); o.start(); p.start(); }); })(); // crickets

function tone(type, f0, f1, len, vol, to, t, soft) { t = t || ctx.currentTime; var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (soft || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(to || main); o.start(t); o.stop(t + len + .02); }
function tap(f, len, vol, to, t, type) { t = t || ctx.currentTime; var s = ctx.createBufferSource(), g = ctx.createGain(), n = node(type || 'lowpass', f); s.buffer = white; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(n); n.connect(g); g.connect(to || main); s.start(t, Math.random() * 3); s.stop(t + len + .02); }
function bar(f, vol, t) { t = t || ctx.currentTime; tone('sine', f, f, 1.1, vol, main, t); tone('sine', f, f, 1.1, vol * .6, wet, t); tone('sine', f * 3.93, f * 3.93, .16, vol * .34, main, t); tone('triangle', f * 2, f * 2, .5, vol * .1, wet, t); tap(2400, .02, vol * .3, main, t); } // a wooden bar, like a marimba

/* passing noises, picked as we go */
function horn() { var p = side(Math.random() * 1.6 - .8, city), g = gain(1, p), f = node('lowpass', 1300), h = [392, 440, 349][Math.floor(Math.random() * 3)], n = Math.random() > .5 ? 2 : 1, i; f.connect(g); f.connect(gain(.5, wet)); for (i = 0; i < n; i++) [h, h * 1.26].forEach(function (q) { tone('sawtooth', q, q * .995, .2, .016, f, ctx.currentTime + i * .27, .03); }); }
function bird() { var p = side(Math.random() * 1.6 - .8, village), f = 2300 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 4), t = ctx.currentTime, g = gain(1, p); g.connect(gain(.6 * place, wet)); for (var i = 0; i < n; i++) { tone('sine', f * (1 + Math.random() * .12), f * (Math.random() > .5 ? 1.32 : .78), .09 + Math.random() * .06, .034, g, t, .015); t += .11 + Math.random() * .07; } }
function koel() { var g = gain(1, side(.45, village)), t = ctx.currentTime; g.connect(gain(.8 * place, wet)); for (var i = 0; i < 3; i++) { tone('sine', 760 + i * 45, 860 + i * 45, .2, .02, g, t, .05); tone('sine', 900 + i * 45, 1380 + i * 60, .42, .03, g, t + .2, .08); t += .95; } }
function bell() { var g = gain(1, side(-.4, village)), t = ctx.currentTime; for (var i = 0; i < 2 + Math.random() * 2; i++) { [[562, 1], [845, .7], [1490, .3]].forEach(function (q) { tone('triangle', q[0], q[0] * .998, .55, .014 * q[1], g, t); }); t += .3 + Math.random() * .25; } }
var place = 0, dark = 0, next = { horn: 2, bird: .4, koel: 3, bell: 2 }, NOTES = [196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33];
function due(n, a, b, f, ok) { var t = ctx.currentTime; if (next[n] < t) { next[n] = t + a + Math.random() * (b - a); if (ok) f(); } }
return {
  foot: function () { tap(700 + Math.random() * 500, .05, .1); tone('sine', 120, 70, .05, .05); },
  hop: function () { tone('triangle', 230, 560, .2, .07, main, 0, .02); tap(1800, .16, .02, main, 0, 'bandpass'); },
  land: function (k, end) { tone('sine', 135, 52, .17, .28); tap(520, .09, .12); bar(NOTES[Math.min(k, 8)], .24); if (end) [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach(function (f, i) { bar(f, .15, ctx.currentTime + .16 + i * .1); }); },
  pop: function () { tone('sine', 480, 1250, .07, .085); }, poke: function () { tone('triangle', 330, 720, .16, .09, main, 0, .02); tone('triangle', 520, 990, .16, .07, main, ctx.currentTime + .1, .02); },
  sit: function () { tone('sine', 110, 62, .2, .16); tap(420, .14, .07); }, key: function () { tap(2100 + Math.random() * 1500, .022, .035, main, 0, 'bandpass'); },
  volume: function (v) { main.gain.cancelScheduledValues(ctx.currentTime); main.gain.setTargetAtTime(v, ctx.currentTime, .12); },
  mood: function (p, n) { // p: 0 in the city, 1 in the village
    var t = ctx.currentTime; place = p; dark = n; city.gain.setTargetAtTime(Math.pow(1 - p, .7) * (1 - n * .45) * .62, t, .5); village.gain.setTargetAtTime(p * (1 - n * .7) * 2.6, t, .5); night.gain.setTargetAtTime(n * (.25 + p * .75) * 2.4, t, .5);
    due('horn', 2.5, 7, horn, p < .6 && Math.random() > p); due('bird', .6, 2.6, bird, p > .3 && n < .5); due('koel', 8, 15, koel, p > .75 && n < .4); due('bell', 4, 9, bell, p > .6);
  }
};
};
