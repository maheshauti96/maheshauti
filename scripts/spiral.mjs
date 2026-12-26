/**
 * The spiral: the same arithmetic as VortexFlow's RadialLayout.swift.
 * Eight seats to a turn, a 0.05 rad gap, and one step further out per seat.
 */
const TAU = Math.PI * 2;
const SWEEP = TAU / 8;
const GAP = 0.05;
const START = -Math.PI / 2;
const f = (n) => String(Math.round(n * 10) / 10);

const pt = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];

function wedge(ri, ro, a1, a2, corner, ox = 0, oy = 0) {
  const c = Math.min(corner, (ro - ri) / 2, (ri * (a2 - a1)) / 2);
  const p = (r, a) => {
    const [x, y] = pt(r, a);
    return `${f(x - ox)} ${f(y - oy)}`;
  };
  const i = c / ri;
  const o = c / ro;
  return [
    `M${p(ri + c, a1)}Q${p(ri, a1)} ${p(ri, a1 + i)}`,
    `A${f(ri)} ${f(ri)} 0 0 1 ${p(ri, a2 - i)}Q${p(ri, a2)} ${p(ri + c, a2)}`,
    `L${p(ro - c, a2)}Q${p(ro, a2)} ${p(ro, a2 - o)}`,
    `A${f(ro)} ${f(ro)} 0 0 0 ${p(ro, a1 + o)}Q${p(ro, a1)} ${p(ro - c, a1)}Z`,
  ].join("");
}

function box(ri, ro, a1, a2) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let k = 0; k <= 40; k++) {
    for (const r of [ri, ro]) {
      const [x, y] = pt(r, a1 + ((a2 - a1) * k) / 40);
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  return { x0, y0, x1, y1 };
}

export function layout({ n, hub, gap, thick, step, corner = 13, pop = 9 }) {
  const seats = [];
  for (let k = 0; k < n; k++) {
    const slot = k % 8;
    const a1 = START + slot * SWEEP + GAP / 2;
    const a2 = START + (slot + 1) * SWEEP - GAP / 2;
    const ri = hub + gap + k * step;
    const ro = ri + thick;
    const mid = (a1 + a2) / 2;
    const b = box(ri, ro, a1, a2);
    const [mx, my] = pt((ri + ro) / 2 + thick * 0.02, mid);
    seats.push({
      k, b, path: wedge(ri, ro, a1, a2, corner),
      clip: wedge(ri, ro, a1, a2, corner, b.x0, b.y0),
      mx: mx - b.x0, my: my - b.y0,
      dx: Math.cos(mid) * pop, dy: Math.sin(mid) * pop,
    });
  }
  const x0 = Math.min(-hub, ...seats.map((s) => s.b.x0));
  const y0 = Math.min(-hub, ...seats.map((s) => s.b.y0));
  const x1 = Math.max(hub, ...seats.map((s) => s.b.x1));
  const y1 = Math.max(hub, ...seats.map((s) => s.b.y1));
  return { seats, x0, y0, w: x1 - x0, h: y1 - y0, cx: -x0, cy: -y0 };
}

// Match the native demo's steady icon lights and the extra colors of the
// selected icon. Place each light at the same point as the icon on its seat.
function light(seat, hues) {
  const [primary, ...accents] = hues;
  const x = seat.b.x0 + seat.mx, y = seat.b.y0 + seat.my;
  const spots = accents.map((hue, i) => {
    const [dx, dy] = pt(20, START + i * TAU / 3);
    return `radial-gradient(31% 31% at ${f(50+dx)}% ${f(50+dy)}%,hsl(${hue} 88% 54% / .62),transparent)`;
  });
  spots.push(`radial-gradient(closest-side,hsl(${primary} 88% 54% / .94),transparent)`);
  return `<i style="left:calc(var(--cx) + ${f(x)}px);top:calc(var(--cy) + ${f(y)}px);--hue:${primary};--focus-light:${spots.join(",")}"></i>`;
}

/**
 * @param o.id      unique suffix for filter ids
 * @param o.cls     extra class on the root
 * @param o.geo     { n, hub, gap, thick, step }
 * @param o.items   [{ tag, attrs, icon, label, tint, k, t, s }]
 * @param o.hub     html inside the hub
 */
export function spiral({ id, cls = "", geo, items, hub }) {
  const g = layout(geo);
  const view = `${f(g.x0)} ${f(g.y0)} ${f(g.w)} ${f(g.h)}`;
  const size = `viewBox="${view}" width="${f(g.w)}" height="${f(g.h)}"`;
  const shade = `<filter id="sh-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feOffset in="b" dy="7" result="o"/><feComposite in="o" in2="SourceAlpha" operator="out" result="c"/><feColorMatrix in="c" values="0 0 0 0 .05  0 0 0 0 .1  0 0 0 0 .2  0 0 0 .4 0"/></filter>`;
  const lights = items[0].hues
    ? `<div class="lights" aria-hidden="true">${g.seats.map((s,i) => light(s, items[i].hues)).join("")}</div>`
    : "";
  const under = g.seats.map((s) => `<path data-u="${s.k}" style="--dx:${f(s.dx)}px;--dy:${f(s.dy)}px" filter="url(#sh-${id})" d="${s.path}"/>`).join("");
  const over = g.seats.map((s) => `<path data-u="${s.k}" style="--dx:${f(s.dx)}px;--dy:${f(s.dy)}px" d="${s.path}"/>`).join("");
  const seats = g.seats.map((s, i) => {
    const it = items[i];
    const style = `left:${f(s.b.x0 - g.x0)}px;top:${f(s.b.y0 - g.y0)}px;width:${f(s.b.x1 - s.b.x0)}px;height:${f(s.b.y1 - s.b.y0)}px;clip-path:path('${s.clip}');--tint:${it.tint};--dx:${f(s.dx)}px;--dy:${f(s.dy)}px;--in:${i}`;
    return `<${it.tag} class="seat" data-i="${i}" draggable="false" ${it.attrs} style="${style}" data-k="${it.k}" data-t="${it.t}" data-s="${it.s}"><span class="seat-in" style="left:${f(s.mx)}px;top:${f(s.my)}px">${it.icon}<span class="seat-l">${it.label}</span></span></${it.tag}>`;
  }).join("\n");
  return `<div class="sp ${cls}" data-spiral data-n="${geo.n}" data-hub="${geo.hub}" data-gap="${geo.gap}" data-thick="${geo.thick}" data-step="${geo.step}" data-cx="${f(g.cx)}" data-cy="${f(g.cy)}" style="--w:${f(g.w)}px;--h:${f(g.h)}px;--cx:${f(g.cx)}px;--cy:${f(g.cy)}px;--hub:${geo.hub}px">
${lights}<svg class="sp-under" ${size} aria-hidden="true"><defs>${shade}</defs>${under}</svg>
${seats}
<svg class="sp-over" ${size} aria-hidden="true">${over}</svg>
<div class="hub">${hub}<span class="hub-t" aria-hidden="true"><small data-hk></small><b data-ht></b><small data-hs></small></span></div>
</div>`;
}
