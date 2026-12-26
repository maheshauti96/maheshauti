/**
 * Sculpts the small cartoon Mahesh on the first screen and writes him to src/body.js.
 * Each part is a smooth formula (a distance field), turned into a mesh, shaded where parts
 * meet, and tied to the bones in src/mahesh.js. Run it after changing a shape:  npm run avatar
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const out = join(dirname(fileURLToPath(import.meta.url)), "../src/body.js");
const { sin, cos, min, max, abs, sqrt, hypot, exp, PI } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- shapes ---------- */
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  x -= cx; y -= cy; z -= cz;
  const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
const cone = (x, y, z, a, b, ra, rb) => { // a limb that tapers from a to b
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return hypot(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t);
};
const rbox = (x, y, z, cx, cy, cz, hx, hy, hz, r) => {
  const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r;
  return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r;
};
const stroke = (x, y, pts) => { // distance to a brush stroke; each point is [x, y, half width]
  let d = 9;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, ar] = pts[i - 1], [bx, by, br] = pts[i], ux = bx - ax, uy = by - ay;
    const t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy));
    d = min(d, hypot(x - ax - ux * t, y - ay - uy * t) - mix(ar, br, t));
  }
  return d;
};

/* ---------- the rig he is sculpted around (src/mahesh.js has the same numbers) ---------- */
const BONES = ["hips", "chest", "head", "sl", "ul", "el", "sr", "ur", "er", "hl", "kl", "al", "hr", "kr", "ar", "bl", "br"];
const B = Object.fromEntries(BONES.map((n, i) => [n, i]));
const A = 0.88, SH = [0.2, 1.035, 0], UP = 0.205; // arms are sculpted held a little away from the body
const dirA = [sin(A), -cos(A), 0], outA = [cos(A), sin(A), 0];
const along = (l) => [SH[0] + dirA[0] * l, SH[1] + dirA[1] * l, 0];
const arm = (x, y, z) => { x = abs(x) - SH[0]; y -= SH[1]; return [x * outA[0] + y * outA[1], x * dirA[0] + y * dirA[1], z]; }; // [away from the body, down the arm, forward]

/* ---------- him ---------- */
const skull = (x0, y, z) => {
  const x = abs(x0);
  let d = ell(x, y, z, 0, 1.515, -0.01, 0.282, 0.292, 0.272);
  d = smin(d, ell(x, y, z, 0, 1.385, 0.04, 0.2, 0.19, 0.2), 0.12);
  d = smin(d, ell(x, y, z, 0.116, 1.398, 0.13, 0.098, 0.096, 0.1), 0.09);
  d = smin(d, ell(x, y, z, 0, 1.252, 0.165, 0.075, 0.05, 0.06), 0.09);
  d = smin(d, cone(x, y, z, [0, 1.585, 0.225], [0.15, 1.58, 0.175], 0.03, 0.025), 0.07); // brow
  d = smax(d, -ell(x, y, z, 0.108, 1.498, 0.33, 0.074, 0.062, 0.085), 0.06); // eye sockets
  return d;
};
const face = (x0, y, z) => {
  const x = abs(x0);
  let d = skull(x, y, z);
  d = smin(d, cone(x, y, z, [0, 1.515, 0.25], [0, 1.432, 0.297], 0.017, 0.031), 0.05);
  d = smin(d, ell(x, y, z, 0, 1.424, 0.306, 0.036, 0.03, 0.03), 0.02);
  d = smin(d, ell(x, y, z, 0.034, 1.416, 0.288, 0.022, 0.02, 0.024), 0.018);
  d = smin(d, ell(x, y, z, 0, 1.318, 0.232, 0.075, 0.034, 0.035), 0.05); // the mouth sits a little proud
  return d;
};
const head = (x0, y, z) => {
  const x = abs(x0);
  let d = face(x, y, z);
  const ex = x - 0.287 - (z + 0.02) * -0.35, ear = ell(ex, y, z, 0, 1.468, -0.02, 0.03, 0.07, 0.048);
  d = smin(d, smax(ear, -ell(ex, y, z, 0.034, 1.474, -0.008, 0.022, 0.042, 0.027), 0.018), 0.022);
  d = smin(d, cone(x, y, z, [0, 1.06, -0.015], [0, 1.3, -0.02], 0.09, 0.082), 0.05);
  return max(d, 1.06 - y);
};
const flat = (d2, depth, soft) => (x, y, z) => { // a feature painted on the face with a little thickness
  const r = d2(x, y); if (r > 0.03 || z < 0) return max(r, 0.02);
  return max(face(x, y, z) - depth * sqrt(clamp(-r / soft)), r * 0.8, -(face(x, y, z) + 0.02));
};
const BROW = [[0.05, 1.588, 0.0115], [0.09, 1.6, 0.0148], [0.14, 1.599, 0.0118], [0.18, 1.577, 0.0045]];
const brow = flat((x, y) => stroke(abs(x), y, BROW), 0.0135, 0.012);
const stache = flat((x, y) => stroke(abs(x), y, [[0.006, 1.368, 0.0065], [0.036, 1.37, 0.0082], [0.07, 1.367, 0.0062], [0.098, 1.369, 0.003]]), 0.0085, 0.011);
const lips = flat((x, y) => stroke(x, y, [[-0.106, 1.356, 0.0058], [-0.08, 1.325, 0.0068], [-0.042, 1.304, 0.0088], [0, 1.298, 0.0098], [0.042, 1.304, 0.0088], [0.08, 1.325, 0.0068], [0.106, 1.356, 0.0058]]), 0.007, 0.008);
const grin2 = (x, y) => max(ell(x, y, 0, 0, 1.334, 0, 0.082, 0.072, 1), y - 1.338 - x * x * 0.9);
const grin = flat(grin2, 0.0065, 0.006);
const teeth = flat((x, y) => max(grin2(x, y) + 0.007, 1.314 - y + x * x * 1.2), 0.0105, 0.006);
const tongue = flat((x, y) => max(grin2(x, y) + 0.007, ell(x, y, 0, 0, 1.268, 0, 0.045, 0.026, 1)), 0.0105, 0.01);

/* hair: short at the sides, thick on top, combed up off the forehead and across */
const at = (az, el, r) => [sin(az) * cos(el) * 0.3 * r, 1.53 + sin(el) * 0.3 * r, -0.026 + cos(az) * cos(el) * 0.288 * r];
const LOCKS = [], lock = (a, b, c, ra, rb, rc) => LOCKS.push([a, b, c, ra, rb, rc]);
for (let i = 0; i < 8; i++) { // the front row rolls up and over
  const u = i / 7, w = sin(i * 2.4), az = mix(-0.92, 0.72, u);
  lock(at(az, 0.53 + w * 0.05, 1.0), at(az + 0.3, 0.86 + w * 0.04, 1.14 + sin(u * PI) * 0.07 + w * 0.015), at(az + 1.05 + w * 0.12, 0.98 - u * 0.4, 1.12 + w * 0.04), 0.024, 0.054, 0.01);
}
for (let i = 0; i < 7; i++) { // the next row, a bit higher
  const u = i / 6, w = sin(i * 1.9 + 1), az = mix(-1.25, 0.9, u);
  lock(at(az, 0.9, 1.06), at(az + 0.45, 1.15, 1.18 + w * 0.025), at(az + 1.45, 0.95 + w * 0.1, 1.1), 0.036, 0.054, 0.011);
}
for (let i = 0; i < 6; i++) { const az = -2.2 + i * 1.05, w = sin(i * 2.7); lock(at(az, 1.38, 1.09), at(az + 0.35, 1.08, 1.12), at(az + 0.65, 0.66 + w * 0.08, 1.06), 0.046, 0.05, 0.012); } // the crown
for (let i = 0; i < 13; i++) { const az = mix(1.25, 5.0, i / 12), w = sin(i * 3.1), back = abs(az - PI) < 1.1; lock(at(az, 0.82 + w * 0.05, 1.03), at(az + 0.1, 0.45, 1.05), at(az + 0.16, (back ? -0.22 : 0.12) + w * 0.06, 0.985), 0.034, 0.036, 0.014); } // sides and back
const bez = (a, b, c, t) => [0, 1, 2].map((i) => (1 - t) * (1 - t) * a[i] + 2 * t * (1 - t) * (2 * b[i] - (a[i] + c[i]) / 2) + t * t * c[i]);
const STRANDS = LOCKS.map(([a, b, c, ra, rb, rc]) => { const p = [0, 0.25, 0.5, 0.75, 1].map((t) => bez(a, b, c, t)), r = [ra, mix(ra, rb, 0.75), rb, mix(rb, rc, 0.4), rc]; return p.slice(1).map((q, i) => [p[i], q, r[i], r[i + 1]]); });
const hair = (x, y, z) => {
  const line = z > 0.02 ? mix(1.455, 1.652 + 0.006 * sin(x * 60), step(0.02, 0.2, z)) : mix(1.455, 1.285, step(0.02, -0.17, z)); // hairline: temples, over the ear, down to the neck
  let d = ell(x, y, z, 0, 1.53, -0.026, 0.298, 0.302, 0.286);
  const s = abs(x), burn = max(abs(z - 0.045) - 0.026, 1.4 - y); // sideburns
  const notch = ell(s, y, z, 0.31, 1.462, -0.02, 0.06, 0.068, 0.058);
  d = smax(d, line - y, 0.02);
  d = min(d, max(ell(x, y, z, 0, 1.515, -0.01, 0.289, 0.3, 0.28), burn, 0.2 - s, y - 1.6));
  d = smax(d, -notch, 0.015);
  let top = 9; for (const q of STRANDS) { let l = 9; for (const [a, b, ra, rb] of q) l = min(l, cone(x, y, z, a, b, ra, rb)); top = smin(top, l, 0.009); }
  return smax(smin(d, top, 0.022), -notch, 0.012);
};

const fold = (x, y, z) => 0.0045 * sin(y * 46 + abs(x) * 26 + z * 9) * sin(x * 13 + y * 7 + 1);
const trunk = (x, y, z, g) => {
  const s = abs(x);
  let d = ell(s, y, z, 0, 0.955, 0, 0.196 + g, 0.21 + g, 0.138 + g);
  d = smin(d, ell(s, y, z, 0, 0.74, 0.008, 0.182 + g, 0.235 + g, 0.138 + g), 0.11);
  d = smin(d, cone(s, y, z, [0, 1.118, -0.012], [0.165, 1.052, -0.006], 0.062 + g, 0.074 + g), 0.05);
  return d;
};
const sleeve = (x, y, z, g, len, ra, rb) => { const [o, l, f] = arm(x, y, z); const t = clamp(l / len); return smax(hypot(o, l - t * len, f) - mix(ra, rb, t) - g, l - len, 0.024); };
const neck = (x, y, z, r) => cone(x, y, z, [0, 1.08, 0.004], [0, 1.4, 0.05], r, r + 0.03);
const tee = (x, y, z) => {
  let d = trunk(x, y, z, 0.006) + fold(x, y, z) * step(1.05, 0.8, y);
  d = smin(d, sleeve(x, y, z, 0, 0.175, 0.083, 0.086), 0.034);
  const [o, l, f] = arm(x, y, z);
  d = smax(d, -max(hypot(o, f) - 0.062, 0.13 - l), 0.014); // the sleeve is open at the end
  d = smax(d, 0.605 + 0.012 * cos(x * 9) - y, 0.014);
  d = smax(d, -max(trunk(x, y, z, -0.018), y - 0.625), 0.01);
  return smax(d, -neck(x, y, z, 0.098), 0.012);
};
const ring = (x, y, z) => { // the ribbed collar
  const c = 1.128 - z * 0.3, r = hypot(x, (z - 0.006) * 1.02);
  return hypot(r - 0.104, (y - c) * 0.8) - 0.0145;
};
const coat = (x, y, z) => { // a jacket, worn open
  let d = trunk(x, y, z, 0.034) + fold(x * 0.8, y, z) * 0.9 * step(1.05, 0.8, y);
  d = smin(d, sleeve(x, y, z, 0, 0.365, 0.107, 0.07) + 0.003 * sin(arm(x, y, z)[1] * 95) * step(0.12, 0.2, arm(x, y, z)[1]), 0.05);
  const [o, l, f] = arm(x, y, z);
  d = smax(d, -max(hypot(o, f) - 0.05, 0.33 - l), 0.01);
  d = smax(d, 0.555 - y, 0.014);
  d = smax(d, -max(trunk(x, y, z, 0.006), 0.05 - y), 0.008);
  d = smax(d, -max(abs(x) - 0.052 - step(0.95, 0.56, y) * 0.035 - step(0.98, 1.12, y) * 0.03, -z), 0.014);
  d = smax(d, -neck(x, y, z, 0.11), 0.012);
  const lap = max(abs(abs(x) - 0.1 - step(0.86, 1.1, y) * 0.012) - 0.026 * step(0.8, 1.0, y), 0.84 - y, y - 1.12, -z); // lapels
  d = smin(d, max(trunk(x, y, z, 0.049), lap, -trunk(x, y, z, 0.02)), 0.01);
  const col = hypot(hypot(x, z + 0.004) - 0.126, (y - 1.138 + z * 0.3) * 0.62) - 0.021;
  return smin(d, max(col, z - 0.085), 0.012);
};
const jeans = (x0, y, z) => {
  const x = abs(x0);
  let d = ell(x, y, z, 0, 0.6, 0, 0.176, 0.115, 0.132);
  const l1 = cone(x, y, z, [0.092, 0.54, 0], [0.102, 0.3, 0.004], 0.094, 0.077), l2 = cone(x, y, z, [0.102, 0.3, 0.004], [0.102, 0.11, 0], 0.077, 0.072);
  let l = smin(l1, l2, 0.03);
  l += 0.0045 * sin(y * 120 + z * 30) * step(0.25, 0.14, y) + 0.004 * sin(y * 90 - z * 40) * step(0.09, 0.02, abs(y - 0.31));
  d = smin(d, l, 0.045);
  d = smax(d, 0.094 - y, 0.02);
  const cuff = hypot(hypot(x - 0.102, z) - 0.069, (y - 0.108) * 0.62) - 0.0155;
  d = smin(d, cuff, 0.006);
  return smax(d, -max(hypot(x - 0.102, z) - 0.054, y - 0.115), 0.01);
};
const arms = (x, y, z) => { const p = [abs(x), y, z]; return max(smin(cone(...p, along(0.05), along(UP), 0.056, 0.046), cone(...p, along(UP), along(0.365), 0.047, 0.036), 0.03), 0.04 - arm(x, y, z)[1]); };
const hands = (x, y, z) => { // palm, four fingers a little curled, and a thumb
  const [o, l, f] = arm(x, y, z);
  let d = cone(o, l, f, [0, 0.345, 0], [0, 0.375, 0], 0.035, 0.036);
  d = smin(d, ell(o, l, f, 0, 0.408, 0, 0.031, 0.047, 0.046), 0.03);
  for (let i = 0; i < 4; i++) {
    const z0 = mix(0.036, -0.036, i / 3), len = [0.034, 0.041, 0.038, 0.029][i];
    const a = [0.003, 0.436, z0], b = [-0.006, 0.436 + len * 0.75, z0 * 1.04], c = [-0.032, 0.436 + len * 1.35, z0 * 0.98];
    d = smin(d, min(cone(o, l, f, a, b, 0.0145, 0.014), cone(o, l, f, b, c, 0.014, 0.0125)), 0.008);
  }
  return smin(d, min(cone(o, l, f, [-0.01, 0.39, 0.036], [-0.026, 0.418, 0.062], 0.018, 0.0155), cone(o, l, f, [-0.026, 0.418, 0.062], [-0.034, 0.447, 0.06], 0.0155, 0.0135)), 0.014);
};
const FX = 0.106;
const print = (x, z, g) => { const t = clamp((z + 0.045) / 0.17), cx = FX + 0.008 * t; return hypot(x - cx, z + 0.045 - t * 0.17) - mix(0.056, 0.067, step(0, 1, t)) - g; };
const shoe = (x0, y, z) => {
  const x = abs(x0);
  let d = cone(x, y, z, [FX, 0.082, -0.045], [FX + 0.006, 0.066, 0.115], 0.055, 0.054);
  d = smin(d, cone(x, y, z, [FX, 0.09, -0.03], [FX, 0.135, -0.02], 0.054, 0.05), 0.04);
  d = smax(d, -max(cone(x, y, z, [FX, 0.12, -0.02], [FX, 0.2, -0.02], 0.041, 0.043), -9), 0.012);
  return smax(d, 0.034 - y, 0.01);
};
const slab = (lo, hi, g) => (x, y, z) => { const a = print(abs(x), z, g) + 0.008, b = abs(y - (lo + hi) / 2) - (hi - lo) / 2 + 0.008; return hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - 0.008; };
const laces = (x0, y, z) => { const x = abs(x0); let d = 9; for (let i = 0; i < 4; i++) { const q = 0.028 + i * 0.022, h = 0.134 - i * 0.0062; d = min(d, cone(x, y, z, [FX - 0.026, h - 0.012, q + 0.004], [FX + 0.028, h - 0.008, q], 0.0068, 0.0068), cone(x, y, z, [FX, h - 0.002, q + 0.002], [FX + 0.001, h - 0.002, q + 0.002], 0.0068, 0.0068)); } return d; };

/* ---------- which bone moves what ---------- */
const side = (x, l, r) => (x < 0 ? l : r);
const two = (a, b, t) => (t <= 0 ? [a, a, 0] : t >= 1 ? [b, b, 0] : [a, b, t]);
const onHead = (x, y) => two(B.chest, B.head, step(1.13, 1.27, y));
const onArm = (x, y, z) => two(side(x, B.ul, B.ur), side(x, B.el, B.er), step(UP - 0.045, UP + 0.045, arm(x, y, z)[1]));
const onTop = (x, y, z, g = 0) => {
  const [, l] = arm(x, y, z), s = abs(x), up = step(0.95, 1.06, y);
  if (y < 0.76 && s < 0.26) return two(B.hips, B.chest, step(0.58, 0.76, y));
  if (l > UP - 0.045 && s > 0.2) return onArm(x, y, z);
  const t = clamp((l + 0.05) / 0.13) * step(mix(0.19 + g, 0.1, up), mix(0.225 + g, 0.165, up), s); // chest, then half way round the shoulder, then the arm
  return t < 0.5 ? two(B.chest, side(x, B.sl, B.sr), t * 2) : two(side(x, B.sl, B.sr), side(x, B.ul, B.ur), t * 2 - 1);
};
const onCoat = (x, y, z) => onTop(x, y, z, 0.03);
const onLeg = (x, y) => (y > 0.42 ? two(B.hips, side(x, B.hl, B.hr), step(0.6, 0.45, y) * step(0.0, 0.035, abs(x))) : two(side(x, B.hl, B.hr), side(x, B.kl, B.kr), step(0.355, 0.255, y)));
const all = (b) => () => [b, b, 0];
const foot = (x) => { const b = side(x, B.al, B.ar); return [b, b, 0]; };

/* ---------- colour on the skin: stubble, warm cheeks, nose and ears ---------- */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SKIN = hex("#d69c73"), STUB = hex("#8d6650"), WARM = hex("#cd7a5c");
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const skinTone = (x, y, z) => {
  const s = abs(x); let c = SKIN;
  const jaw = step(1.415, 1.3, y + s * -0.16) * step(-0.06, 0.08, z) * step(1.16, 1.24, y), lip = exp(-((s / 0.085) ** 2) - ((y - 1.375) / 0.022) ** 2) * step(0.1, 0.2, z);
  c = tint(c, STUB, clamp(jaw * 0.4 + lip * 0.45));
  const blush = exp(-(((s - 0.165) / 0.062) ** 2) - ((y - 1.4) / 0.045) ** 2) * 0.42 * step(0.05, 0.15, z), nose = exp(-((s / 0.04) ** 2) - ((y - 1.42) / 0.032) ** 2) * 0.35 * step(0.2, 0.28, z), ears = step(0.27, 0.3, s) * 0.32;
  c = tint(c, WARM, clamp(blush + nose + ears));
  return c;
};
const white = () => [1, 1, 1];

const M = 0.03, SP = [[-0.4, 1.03, -0.42], [0.42, 1.99, 0.38]];
const PARTS = [
  ["head", head, 0.0165, SP, onHead, skinTone],
  ["hair", hair, 0.0142, SP, all(B.head), () => [0.92, 0.92, 0.92]],
  ["brow", brow, 0.0085, [[-0.21, 1.53, 0.1], [0.21, 1.65, 0.34]], (x) => { const b = side(x, B.bl, B.br); return [b, b, 0]; }, white],
  ["stache", stache, 0.0072, [[-0.12, 1.31, 0.15], [0.12, 1.41, 0.36]], all(B.head), white],
  ["lips", lips, 0.0075, [[-0.13, 1.27, 0.1], [0.13, 1.38, 0.34]], all(B.head), white],
  ["grin", grin, 0.011, [[-0.12, 1.23, 0.12], [0.12, 1.37, 0.34]], all(B.head), white],
  ["teeth", teeth, 0.0085, [[-0.12, 1.28, 0.12], [0.12, 1.37, 0.35]], all(B.head), white],
  ["tongue", tongue, 0.0095, [[-0.12, 1.23, 0.12], [0.12, 1.32, 0.34]], all(B.head), white],
  ["tee", tee, 0.0152, [[-0.46, 0.55, -0.22], [0.46, 1.22, 0.22]], onTop, white],
  ["collar", ring, 0.0125, [[-0.15, 1.04, -0.15], [0.15, 1.22, 0.15]], all(B.chest), white],
  ["coat", coat, 0.0155, [[-0.6, 0.52, -0.24], [0.6, 1.24, 0.24]], onCoat, white],
  ["jeans", jeans, 0.0158, [[-0.24, 0.06, -0.2], [0.24, 0.76, 0.2]], onLeg, white],
  ["arms", arms, 0.0165, [[-0.6, 0.65, -0.1], [0.6, 1.1, 0.1]], onArm, () => SKIN],
  ["hands", hands, 0.0105, [[-0.68, 0.6, -0.1], [0.68, 0.92, 0.1]], (x) => { const b = side(x, B.el, B.er); return [b, b, 0]; }, (x, y, z) => tint(SKIN, WARM, 0.16 * step(0.42, 0.5, arm(x, y, z)[1]))],
  ["shoe", shoe, 0.0135, [[-0.2, 0.01, -0.13], [0.2, 0.22, 0.2]], foot, white],
  ["midsole", slab(0.017, 0.048, 0.004), 0.0112, [[-0.22, 0, -0.14], [0.22, 0.08, 0.23]], foot, white],
  ["sole", slab(0, 0.0175, 0.007), 0.0098, [[-0.22, -0.03, -0.14], [0.22, 0.05, 0.23]], foot, white],
  ["laces", laces, 0.0082, [[-0.16, 0.07, 0.0], [0.16, 0.16, 0.14]], foot, white],
];

/* ---------- field to mesh ---------- */
function mesh(f, v, [lo, hi]) {
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / v) + 1), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[at(i, j, k)] = f(lo[0] + i * v, lo[1] + j * v, lo[2] + k * v);
  const cell = new Int32Array(nx * ny * nz).fill(-1), P = [], T = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, sx = 0, sy = 0, sz = 0;
    const edge = (a, b, c2, d, e, h) => { const u = g[at(i + a, j + b, k + c2)], w = g[at(i + d, j + e, k + h)]; if (u < 0 !== w < 0) { const t = u / (u - w); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c2 + (h - c2) * t; c++; } };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    if (c) { cell[at(i, j, k)] = P.length; P.push([lo[0] + (i + sx / c) * v, lo[1] + (j + sy / c) * v, lo[2] + (k + sz / c) * v]); }
  }
  const quad = (a, b, c, d, flip) => { if (min(a, b, c, d) < 0) return; const D = (p, q) => hypot(...P[p].map((s, i) => s - P[q][i])); const q = flip ? [a, d, c, b] : [a, b, c, d]; if (D(q[0], q[2]) <= D(q[1], q[3])) T.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else T.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[at(i, j, k)] < 0;
    if (s !== g[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s);
    if (s !== g[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s);
    if (s !== g[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s);
  }
  const grad = (p) => { const e = 0.0015, d = [0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return f(...a) - f(...b); }), l = hypot(...d) || 1; return [d.map((q) => q / l), l / (2 * e)]; };
  for (const p of P) for (let r = 0; r < 2; r++) { const [m, l] = grad(p), s = clamp(f(...p) / max(l, 0.4), -v * 0.35, v * 0.35); for (let i = 0; i < 3; i++) p[i] -= m[i] * s; } // slide on to the true surface
  return { P, T, N: P.map((p) => grad(p)[0]) };
}

/* ---------- soft shade where parts meet ---------- */
const BODY = [head, hair, tee, jeans, arms, hands, shoe, slab(0, 0.048, 0.006)];
const shade = (own) => { const list = own === coat ? [coat, head, hair, hands, jeans] : BODY; return (p, n) => { let o = 0, w = 1; for (let i = 1; i <= 5; i++) { const h = 0.006 + i * i * 0.0052, q = p.map((v, a) => v + n[a] * h); let d = 9; for (const f of list) d = min(d, f(...q)); o += max(0, h - max(d, -0.02)) * w; w *= 0.72; } return clamp(1 - o * 5.2, 0.32, 1); }; };

/* ---------- pack ---------- */
const bytes = [], meta = [];
const uint = (v) => { while (v > 127) { bytes.push((v & 127) | 128); v >>>= 7; } bytes.push(v); };
const int = (v) => uint(v < 0 ? -v * 2 - 1 : v * 2);
const Q = 0.00025;
const SMALL = new Set(["brow", "stache", "lips", "grin", "teeth", "tongue", "coat"]);
let tv = 0, tt = 0;
for (const [name, f, v, box, bone, tone] of PARTS) {
  const { P, T, N } = mesh(f, v, box), ao = shade(f), order = new Map(), tris = [];
  const buried = P.map((p) => BODY.some((g) => g !== f && !SMALL.has(name) && g(...p) < -0.012) || (f === coat && trunk(...p, 0.014) < 0 && abs(p[0]) > 0.13 && p[1] > 0.6 && p[1] < 1.06)); // skin under hair, jeans under the shirt
  for (const t of T) if (!t.every((i) => buried[i])) tris.push(t.map((i) => { if (!order.has(i)) order.set(i, order.size); return order.get(i); }));
  const idx = [...order.keys()];
  if (bone === onHead) for (const i of idx) if (P[i][1] < 1.061) P[i][1] = 1.061;
  let hi = 0; for (const t of tris) for (const i of t) { uint(hi - i); if (i === hi) hi++; }
  for (let a = 0; a < 3; a++) { let q = 0; for (const i of idx) { const c = Math.round(P[i][a] / Q); int(c - q); q = c; } }
  const paint = idx.map((i) => { const s = name === "brow" || name === "stache" || name === "lips" || name === "grin" || name === "teeth" || name === "tongue" ? 1 : ao(P[i], N[i]); return tone(...P[i]).map((c) => Math.round(clamp(c * (tone === skinTone || tone.length ? mix(s, 1, 0.12) : s)) * 63)); });
  for (let a = 0; a < 3; a++) { let q = 0; for (const c of paint) { int(c[a] - q); q = c[a]; } }
  const w = idx.map((i) => bone(...P[i]));
  for (let a = 0; a < 2; a++) { let q = 0; for (const c of w) { int(c[a] - q); q = c[a]; } }
  { let q = 0; for (const c of w) { const r = Math.round(c[2] * 32); int(r - q); q = r; } }
  meta.push([name, idx.length, tris.length]); tv += idx.length; tt += tris.length;
  console.log(name.padEnd(8), String(idx.length).padStart(6), "points");
}
const packed = deflateRawSync(Uint8Array.from(bytes), { level: 9 });
writeFileSync(out, `/* Made by scripts/avatar.mjs. Don't edit it by hand. */\nwindow.BODY = { bones: ${JSON.stringify(BONES)}, q: ${Q}, parts: ${JSON.stringify(meta)}, data: "${packed.toString("base64")}" };\n`);
console.log(`${tv} points, ${tt} triangles, ${Math.round(packed.length / 1024)} KB`);
