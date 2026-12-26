import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spiral } from "./spiral.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const version = (...files) => createHash("sha256").update(files.map((f) => readFileSync(join(root, f), "utf8")).join("")).digest("hex").slice(0, 10);
const css = () => `/css/site.css?v=${version("src/site.css")}`;
const scene = () => `/js/scene.js?v=${version("src/scene.js", "src/body.js", "src/mahesh.js", "src/places.js")}`;
const js = () => `/js/site.js?v=${version("src/site.js")}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const month = (v) => { const [y, m] = v.split("-"); return `${MONTHS[m - 1]} ${y}`; };
const day = (v) => { const [y, m, d] = v.split("-"); return `${+d} ${LONG[m - 1]} ${y}`; };
const time = (v) => `<time datetime="${v}">${day(v)}</time>`;
const byDate = (posts) => [...posts].sort((a, b) => b.date.localeCompare(a.date));

/* ---------- icons ---------- */

const G = {
  x: '<path fill="currentColor" stroke="none" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>',
  how: '<path d="M4 6l5 5-5 5M12 18h8"/>',
  page: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M9 13h6M9 17h4"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.6"/><path d="M3.5 7.5L12 14l8.500-6.5"/>',
  stack: '<path d="M4 7h16M4 12h16M4 17h10"/>',
};
const tile = (glyph, bg) =>
  `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="${bg}"/><g transform="translate(12 12)" fill="none" stroke="#fff" color="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${G[glyph]}</g></svg>`;
const icon = (src, cls = "") => `<img class="ic ${cls}" src="${src}" alt="" width="48" height="48" draggable="false">`;
const glyph = (paths) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const mark = (state) => `<i class="mk mk-${state}" aria-hidden="true"></i>`;

/* ---------- shell ---------- */

function head(site, { path, title, description, image, imageAlt, graph, preload = "", index = true }) {
  const url = site.origin + path;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">` : '<meta name="robots" content="noindex">'}
<meta name="author" content="${esc(site.person.name)}">
<meta property="og:site_name" content="${esc(site.person.name)}">
<meta property="og:type" content="${path === "/" ? "profile" : "website"}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.origin}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@MaheshBauti">
<meta name="twitter:creator" content="@MaheshBauti">
<meta name="theme-color" content="#4e86b8">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${preload}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,300..900&display=swap">
<link rel="stylesheet" href="${css()}">
<script>document.documentElement.classList.add("js")</script>
${graph ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>` : ""}`;
}

const shell = (top, body, cls = "") => `<!doctype html>
<html lang="en">
<head>
${top}
</head>
<body${cls ? ` class="${cls}"` : ""}>
<a class="skip" href="#main">Skip to the content</a>
${body}
<script src="${js()}" defer></script>${body.includes("data-scene") ? `
<script>
{
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function loadScene() {
    if (motion.matches) return;
    motion.removeEventListener("change", loadScene);
    for (const url of ["/js/three.js?v=${version("src/three.js")}", "${scene()}"]) {
      const script = document.createElement("script");
      script.async = false;
      script.src = url;
      document.head.appendChild(script);
    }
  }
  motion.addEventListener("change", loadScene);
  loadScene();
}
</script>` : ""}
</body>
</html>
`;

/** The fixed menu button. It opens the menu, which is VortexFlow's spiral. */
const sunButton = `<button class="sun" type="button" data-open data-sun aria-haspopup="dialog">${glyph('<path d="M3 8h18M3 16h18"/>')}<span>Menu</span></button>`;

/** The menu itself, kept out of sight until it is opened, and the layer it opens in. */
function menu(site, here = "/") {
  const seats = homeSeats(site).map((s) => ({ ...s, attrs: here === "/" ? s.attrs : s.attrs.replace('href="#', 'href="/#') }));
  // on another page, the seat for the page you are on takes you home instead
  const own = seats.findIndex((s) => here !== "/" && s.attrs === `href="${here}"`);
  if (own >= 0) seats[own] = { ...seats[own], attrs: 'href="/"', icon: icon("/favicon.svg"), label: "Home", k: "First page", t: "Home", s: site.person.name };
  return `<nav hidden data-home aria-label="Menu">
    ${spiral({ id: "d", cls: "sp-d", geo: { n: 10, hub: 96, gap: 8, thick: 120, step: 17 }, items: seats, hub: "" })}
    ${spiral({ id: "m", cls: "sp-m", geo: { n: 8, hub: 48, gap: 6, thick: 78, step: 5, pop: 6, corner: 10 }, items: own > 7 ? [seats[own], ...seats.slice(1)] : seats, hub: "" })}
</nav>
<div class="ov" data-ov role="dialog" aria-modal="true" aria-label="Go to a section" aria-describedby="ov-h" hidden><div class="ov-s" data-ovs></div><div class="ov-h"><span id="ov-h" data-ovh></span><button type="button" data-ovx>Close</button></div></div>
<div class="ring" data-ring aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" pathLength="1"/></svg></div>`;
}

const byline = (site) => `<p class="by"><a href="/">${site.person.name}</a></p>`;

function footer(site, home) {
  const l = site.links;
  return `<footer class="ft">
  <div class="w ft-g">
    <section aria-labelledby="about-h">
      <h2 id="about-h">About Mahesh Auti</h2>
      <p>${esc(site.person.bio)}</p>
    </section>
    <div class="ft-b">
      <ul>
        <li><a href="mailto:${site.person.email}">${site.person.email}</a></li>
        <li><a rel="me noopener" href="${l.linkedin}">LinkedIn</a></li>
        <li><a rel="me noopener" href="${l.github}" aria-label="GitHub">GitHub</a></li>
        <li><a rel="me noopener" href="${l.x}">X</a></li>
      </ul>
      <ul>
        <li><a href="/vortexflow/">VortexFlow</a></li>
        <li><a href="/limbo/">Limbo</a></li>
        <li><a href="/blog/">Writing</a></li>
      </ul>
      ${`${home ? "<p>Your browser paints the seas and draws my career climb with Three.js.</p>" : ""}
      <p><button type="button" class="tog" data-toggle aria-pressed="true">Turn off press-and-hold and the V key</button></p>`}
    </div>
  </div>
</footer>`;
}

/* ---------- structured data ---------- */

function person(site) {
  const p = site.person;
  return {
    "@type": "Person",
    "@id": `${site.origin}/#person`,
    name: p.name,
    alternateName: "MaheshBauti",
    url: `${site.origin}/`,
    description: p.bio,
    image: [`${site.origin}/img/mahesh-1x1.jpg`, `${site.origin}/img/mahesh-4x3.jpg`, `${site.origin}/img/mahesh-16x9.jpg`],
    jobTitle: p.title,
    worksFor: { "@type": "Organization", name: "Quattr", url: "https://www.quattr.com/" },
    email: p.email,
    knowsAbout: p.knowsAbout,
    sameAs: [site.links.linkedin, site.links.github, site.links.x],
  };
}

function website(site) {
  return { "@type": "WebSite", "@id": `${site.origin}/#website`, url: `${site.origin}/`, name: site.person.name, inLanguage: "en", publisher: { "@id": `${site.origin}/#person` } };
}

function software(site, app) {
  const base = { "@type": "SoftwareApplication", "@id": `${site.origin}/${app.name.toLowerCase()}/#app`, name: app.name, author: { "@id": `${site.origin}/#person` }, image: site.origin + (app.mark ?? app.logo), description: app.lead, mainEntityOfPage: `${site.origin}/${app.name.toLowerCase()}/`, license: "https://opensource.org/license/mit", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return app.name === "VortexFlow"
    ? { ...base, url: app.url, downloadUrl: app.download, softwareVersion: app.version, applicationCategory: "UtilitiesApplication", operatingSystem: "macOS 15 or later", sameAs: [app.repo] }
    : { ...base, url: app.repo, applicationCategory: "DeveloperApplication", operatingSystem: "macOS 15 or later" };
}

/* ---------- home: pieces ---------- */

function homeSeats(site) {
  const link = (href) => ({ tag: "a", attrs: `href="${href}"` });
  return [
    { ...link("#career"), icon: icon("/img/companies/quattr.png", "ic-w"), label: "Career", tint: "#dbe9f3", k: "Since 2017", t: "Career", s: "Quattr and before" },
    { ...link("#vortexflow"), icon: icon("/img/products/vortexflow.png"), label: "VortexFlow", tint: "#d3e6ee", k: "Window switcher", t: "VortexFlow", s: "Try it here" },
    { ...link("#limbo"), icon: icon("/img/products/limbo.svg"), label: "Limbo", tint: "#cfdfec", k: "AI agent sessions", t: "Limbo", s: "Judge four agents" },
    { ...link("#how"), icon: tile("how", "#23324f"), label: "How I work", tint: "#d8ebea", k: "Project factories", t: "How I work", s: "with Orca bots" },
    { ...link("#post"), icon: tile("x", "#0c0d12"), label: "X post", tint: "#e8edef", k: day(site.post.date), t: "X post", s: `${site.post.views.toLocaleString("en-US")} views` },
    { ...link("#writing"), icon: tile("page", "#1f6d74"), label: "Writing", tint: "#e3efe6", k: "Three essays", t: "Writing", s: "On judging AI" },
    { ...link("#hello"), icon: tile("mail", "#b85f12"), label: "Say hello", tint: "#f9e3c6", k: "Needs you", t: "Say hello", s: "Shall we talk?" },
    { ...link("/blog/"), icon: tile("stack", "#3f6159"), label: "All essays", tint: "#e6eeea", k: "Another page", t: "All essays", s: "By date" },
    { ...link("/vortexflow/"), icon: icon("/img/products/vortexflow.png"), label: "How I built VortexFlow", tint: "#dbe9f3", k: "Another page", t: "How I built VortexFlow", s: "Four hard problems" },
    { ...link("/limbo/"), icon: icon("/img/products/limbo.svg"), label: "How I built Limbo", tint: "#d3e3ee", k: "Another page", t: "How I built Limbo", s: "Four decisions" },
  ];
}

const monthsFrom = (v, base) => {
  const [y, m] = v.split("-").map(Number);
  const [by, bm] = base.split("-").map(Number);
  return (y - by) * 12 + (m - bm);
};

function timeline(site) {
  const base = site.roles.at(-1).start;
  const total = monthsFrom(site.asOf, base) + 1;
  const slug = { Quattr: "q", Springworks: "s", LTI: "l", "Cuelogic Technologies": "c" };
  const rows = site.roles.map((r) => {
    const a = monthsFrom(r.start, base);
    const b = r.end ? monthsFrom(r.end, base) : total;
    // words go on whichever side of the block has more room
    const side = a / total > 0.5 && a > total - b ? "l" : "r";
    const org = r.orgUrl ? `<a href="${r.orgUrl}">${r.org}</a>` : r.org;
    return `<li class="ro ro-${side} c-${slug[r.org]}" style="--a:${a};--b:${b}"><span class="rb"><img src="${r.logo}" alt="" width="34" height="34" loading="lazy"></span><div class="rt"><h4>${r.title}</h4><p class="rd">${org}, <time datetime="${r.start}">${month(r.start)}</time> to ${r.end ? `<time datetime="${r.end}">${month(r.end)}</time>` : "now"}</p>${r.note ? `<p>${esc(r.note)}</p>` : ""}</div></li>`;
  }).join("\n");
  const first = +base.split("-")[0] + 1;
  const last = +site.asOf.split("-")[0];
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i)
    .map((y) => `<span style="--a:${monthsFrom(`${y}-01`, base)}">${y}</span>`).join("");
  return `<ol class="st" style="--total:${total}">${rows}</ol>
    <p class="yr" style="--total:${total}" aria-hidden="true">${years}</p>`;
}

/* The sample windows on the VortexFlow desktop. Small, but each one is a real little window. */
const WINDOWS = {
  plan: `<p class="wn-h">Quarterly plan</p><p>Ship less, finish more. Three goals, one owner each.</p><svg viewBox="0 0 120 44" aria-hidden="true"><path d="M2 42h116" stroke="#9aa7b8"/><path fill="#5a9db1" d="M8 26h14v15H8zM32 19h14v22H32zM56 22h14v19H56zM80 10h14v31H80z"/><path fill="#efb06f" d="M100 4h14v37h-14z"/></svg>`,
  code: `<pre>static let seatsPerTurn = <b>8</b>\nstatic let wedgeGap: <i>Double</i> = <b>0.05</b>\n\n<em>// Straight up is the one place\n// you can find without looking.</em></pre>`,
  notes: `<p class="wn-h">Packing list</p><ul><li>Charger</li><li>Rain jacket</li><li>The good headphones</li></ul>`,
  slack: `<p><b>Asha</b> Can we try the darker blue?</p><p><b>Dev</b> It’s on staging now.</p><p><b>Asha</b> That’s the one.</p>`,
  trains: `<p class="wn-h">Train times</p><table><tr><td>07:15</td><td>10:25</td></tr><tr><td>08:50</td><td>12:05</td></tr><tr><td>17:55</td><td>21:05</td></tr></table>`,
  figma: `<svg viewBox="0 0 200 96" aria-hidden="true"><rect x="10" y="8" width="44" height="80" rx="7" fill="#fff"/><rect x="78" y="8" width="44" height="80" rx="7" fill="#fff"/><rect x="146" y="8" width="44" height="80" rx="7" fill="#fff"/><circle cx="32" cy="36" r="11" fill="#efb06f"/><rect x="18" y="62" width="28" height="6" rx="3" fill="#2f7391"/><rect x="86" y="18" width="28" height="30" rx="4" fill="#a5cbd3"/><rect x="86" y="56" width="28" height="5" rx="2.500" fill="#c4ccd8"/><rect x="86" y="66" width="18" height="5" rx="2.500" fill="#c4ccd8"/><path d="M158 46l7 8 14-17" fill="none" stroke="#2fb457" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="154" y="66" width="28" height="6" rx="3" fill="#2f7391"/><path d="M56 48h18M124 48h18" stroke="#7f6bd6" stroke-width="2"/></svg>`,
  finder: `<p class="wn-h">Downloads</p><p>📁 Project files</p><p>📄 Release brief.pdf</p>`,
  music: `<div class="wn-m"><svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="6" fill="#7a566e"/><circle cx="30" cy="33" r="11" fill="#ffc46b"/><path fill="#2c345a" d="M0 36h60v18a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z"/><path d="M20 42h20M24 47h12M27 52h6" stroke="#ffb866" stroke-width="2" stroke-linecap="round"/></svg><div><p class="wn-h">Low Tide</p><p>2:14</p></div></div>`,
};

const DESK_GEO = { n: 8, hub: 72, gap: 8, thick: 98, step: 9 };
const windowSeats = (v) => v.windows.map((w) => ({ tag: "button", attrs: `type="button" aria-label="${w.app}, ${w.title}"`, hues: v.hues[w.app], icon: icon(w.icon, w.id === "slack" ? "ic-w" : ""), label: w.seat, tint: w.tint, k: w.app, t: w.title.replace(/\.(?=\w+$)/, "&#8203;."), s: "" }));

function release(v) {
  return `<p class="vf-release">Version ${v.version} · Build ${v.build}</p>`;
}

function desk(site) {
  const v = site.vortexflow;
  const wins = v.windows.map((w, i) => `<div class="wn wn-${w.id}" data-win="${i}"><p class="wn-t"><i></i><i></i><i></i><span>${w.title}</span></p><div class="wn-b">${WINDOWS[w.id]}</div></div>`).join("\n");
  const choices = ["Slack", "Finder", "Notes", "Music"].map(app => {
    const index = v.windows.findIndex(w => w.app === app);
    return `<button type="button" data-preview="${index}" aria-pressed="${app === "Slack"}">${icon(v.windows[index].icon)}${app}</button>`;
  }).join("");
  return `<div class="vf-demo" data-demo id="try">
    <div class="vf-toolbar">
      <div class="vf-choices" role="group" aria-label="Preview an app’s glow">${choices}</div>
      <div class="vf-level">
        <label for="intensity">Glow intensity <output for="intensity">${v.glow}%</output></label>
        <input id="intensity" type="range" min="0" max="100" value="${v.glow}">
      </div>
    </div>
    <p class="vf-minimal" hidden>Glow is off to respect your contrast or transparency settings.</p>
    <div class="desk" data-desk data-nosnippet>
      <canvas class="sea" data-sea="night" data-hz=".7" data-hill=".14" data-sx=".78" data-sy=".34" data-seed="21" aria-hidden="true"></canvas>
      <p class="dk-m" aria-hidden="true">${icon(v.logo)}<b data-front>Finder</b></p>
      <div class="dk-w" aria-hidden="true">${wins}</div>
      <div class="dk-s" data-dspiral role="group" aria-label="Sample windows" aria-describedby="window-help">${spiral({ id: "desk", geo: DESK_GEO, items: windowSeats(v), hub: "" })}</div>
    </div>
    <div class="dk-c">
      <button type="button" class="btn btn-l" data-dopen hidden>Reopen spiral</button>
      <span data-dsay role="status"></span><span id="window-help">${v.demoHint}</span>
    </div>
  </div>`;
}

function productFilm(v) {
  return `<section id="vf-film" aria-labelledby="vf-film-title" class="vf-film">
    <div class="txt">
      <p class="vf-release">Product film · 00:22</p>
      <h3 id="vf-film-title">${v.film.heading}</h3>
      <p>${v.film.description}</p>
      <p><a class="lnk" href="${v.url}#film">Watch on vortexflow.io ↗</a></p>
    </div>
    <video controls playsinline preload="none" width="1920" height="1080" aria-labelledby="vf-film-title" poster="/media/vortexflow-film-poster.jpg">
      <source src="/media/vortexflow-film.mp4" type="video/mp4">
      <track kind="captions" srclang="en" label="English" src="/media/vortexflow-film.vtt">
      <a href="${v.url}#film">Watch the film on vortexflow.io</a>
    </video>
  </section>`;
}
const circle = '<svg class="ring-i" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M9 60C2 24 40 1 70 6c34 7 38 66 0 84C38 104-2 92 4 50 8 26 30 8 60 3"/></svg>';

function evidence(e) {
  if (e.kind === "visits") {
    const max = Math.max(...e.days);
    const rest = e.days.filter((v) => v !== max);
    return `<div class="chart" role="img" aria-label="Bar chart of ${e.days.length} days. The 1st had ${max} visits. Every other day had between ${Math.min(...rest)} and ${Math.max(...rest)}.">${e.days.map((v) => `<i${v === max ? ' class="catch"' : ""} style="--h:${Math.max(1.6, (v / max) * 100).toFixed(1)}%">${v === max ? circle : ""}</i>`).join("")}</div><p class="axis" aria-hidden="true"><span>1st</span><span>10th</span><span>20th</span><span>31st</span></p>`;
  }
  if (e.kind === "diff") {
    return `<div class="diff"><p class="m"><span class="vh">Removed: </span><span aria-hidden="true">- </span>${esc(e.minus)}</p><p class="p"><span class="vh">Added: </span><span aria-hidden="true">+ </span>${esc(e.plus[0])}<span class="catch">${esc(e.plus[1])}${circle}</span>${esc(e.plus[2])}</p></div><p class="res">${e.result}</p>`;
  }
  return `<dl class="facts">${e.rows.map(([a, b], i) => `<div><dt>${a}</dt><dd>${i === e.catch ? `<span class="catch">${b}${circle}</span>` : b}</dd></div>`).join("")}</dl>`;
}

const MINE = { ship: "I’d ship it.", back: "I’d send it back.", ask: "I’d ask first." };

function game(site) {
  const jobs = site.jobs.map((j, i) => `<li class="job" data-job="${i}" data-right="${j.right}">
        <p class="card-h"><span class="av"><img src="${j.icon}" alt="${j.app}" width="28" height="28">${mark("need")}</span><b>${j.title}</b></p>
        <p class="job-q" tabindex="-1">“${j.claim}”</p>
        <div class="ev"><p class="ev-c">${j.evidence.caption}</p>${evidence(j.evidence)}</div>
        <p class="job-a"><button type="button" data-c="ship">Ship it</button><button type="button" data-c="back">Send it back</button><button type="button" data-c="ask">Ask someone first</button></p>
        <div class="job-v"><img src="/img/mahesh-96.jpg" alt="" width="44" height="44" loading="lazy"><p><strong>${MINE[j.right]}</strong> <span data-why>${j.says[j.right]}</span></p></div>
        <p class="job-n"><button type="button" data-next>${i === site.jobs.length - 1 ? "See how we did" : "Next one"}</button></p>
      </li>`).join("\n");
  const chips = site.jobs.map((j, i) => `<li><button type="button" class="fchip" data-f="${i}" data-s="need" aria-pressed="${i === 0}"><span class="av"><img src="${j.icon}" alt="" width="24" height="24">${mark("need")}</span><span class="fl">${j.title}</span><span class="vh" data-fs>, needs you</span></button></li>`).join("");
  return `<div class="film" id="judge" data-film data-glow="need" data-nosnippet>
    <canvas class="sea" data-sea="dusk" data-hz=".58" data-sx=".74" data-sy=".9" data-seed="7" aria-hidden="true"></canvas>
    <div class="film-c">
      <p class="made">${site.limbo.madeUp}</p>
      <ol class="jobs">${jobs}
      <li class="job job-end" data-end>
        <p class="card-h"><b>Your answers and mine</b></p>
        <p class="job-q" tabindex="-1" data-score></p>
        <table><thead><tr><th scope="col">Job</th><th scope="col">You</th><th scope="col">Me</th></tr></thead><tbody></tbody></table>
        <p class="job-n"><a href="#how">See how I work</a><button type="button" data-again>Go again</button></p>
      </li></ol>
    </div>
    <div class="film-b"><ul class="fs" aria-label="The four sessions, in Limbo’s strip">${chips}</ul></div>
    <script type="application/json" data-says>${JSON.stringify(site.jobs.map((j) => ({ title: j.title, right: j.right, says: j.says }))).replace(/</g, "\\u003c")}</script>
  </div>`;
}

/* Phones get a crop of the strip that is large enough to read. */
const stripPicture = (i) => `<picture><source media="(max-width:720px)" srcset="${i.phone}" width="${i.phoneWidth}" height="${i.height}"><img src="${i.src}" width="${i.width}" height="${i.height}" alt="${i.alt}" loading="lazy"></picture>`;

/* ---------- home ---------- */

export function renderHome(site, dates = {}) {
  const p = site.person, q = site.quattr, v = site.vortexflow, l = site.limbo, t = site.post, o = site.origin;
  const seats = homeSeats(site);
  const graph = [
    website(site),
    {
      "@type": "ProfilePage",
      "@id": `${o}/#profile`,
      url: `${o}/`,
      name: site.meta.home.title,
      description: site.meta.home.description,
      inLanguage: "en",
      isPartOf: { "@id": `${o}/#website` },
      dateCreated: "2026-09-21",
      ...(dates["/"] ? { dateModified: dates["/"] } : {}),
      primaryImageOfPage: { "@type": "ImageObject", url: `${o}/img/mahesh-1x1.jpg` },
      mainEntity: { "@id": `${o}/#person` },
    },
    person(site),
    software(site, v),
    software(site, l),
  ];
  const top = head(site, { path: "/", ...site.meta.home, image: "/img/og-home.jpg", imageAlt: `${p.name}, ${p.title} at Quattr: a cartoon Mahesh working on a laptop on a rope cot, above a village and its fields`, graph, preload: `<link rel="preload" as="image" href="${p.photo.src}">\n` });

  const body = `${sunButton}

<main id="main">
<section class="hero" id="top" data-sec="top">
<div class="stage" data-village="${site.hero.village}">
  <canvas class="sea" data-scene aria-hidden="true"></canvas>
  <header class="mast">
    <h1 tabindex="-1"><img src="${p.photo.src}" width="44" height="44" alt="">${p.name}</h1>
    <nav aria-label="Main"><a href="#career">Career</a><a href="#vortexflow">Apps</a><a href="#writing">Writing</a><a href="#hello">Contact</a></nav>
  </header>
  <div class="intro">
    <div class="hero-c">
      <p class="hero-l">${p.statement} <em>${site.hero.line}</em></p>
      <p class="hero-p">${site.hero.summary}</p>
    </div>
    <div class="climb" data-climb hidden aria-live="polite" aria-atomic="true">
      <p class="when" data-when></p>
      <h2></h2><p class="hero-p"></p>
      <div class="track"><input data-seek type="range" min="0" step="1" aria-label="Career step"><span aria-hidden="true"></span></div>
    </div>
    <p class="hero-a"><a class="btn" href="mailto:${p.email}">${glyph(G.mail)}${p.email}</a><a class="btn btn-l" rel="me noopener" href="${site.links.linkedin}">LinkedIn ${glyph('<path d="M5 19 19 5M6 5h13v13"/>')}</a></p>
  </div>
  <div class="hero-foot">
    <a class="explore" href="#career">${glyph('<path d="M12 3v17m-7-7 7 7 7-7"/>')}Explore my work</a>
    <div class="player" role="group" aria-label="Career animation">
      <button type="button" data-cue>${glyph('<path d="m7 4 13 8-13 8Z" fill="currentColor"/>')}<span>Play my journey</span></button>
      <button type="button" data-pause aria-label="Pause animation" title="Pause animation">${glyph('<path class="stop" d="M9 5v14m6-14v14" stroke-width="3.5"/><path class="play" d="m7 4 13 8-13 8Z" fill="currentColor"/>')}</button>
      <button type="button" class="snd" data-sound="/js/sound.js?v=${version("src/sound.js")}" title="Turn on sound">${glyph('<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z" fill="currentColor"/><path class="snd-w" d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="snd-x" d="m15.5 9.5 5 5m0-5-5 5"/>')}<span class="vh">Turn on sound</span></button>
    </div>
  </div>
</div>
</section>

<section class="s s-ca" id="career" data-sec="career">
  <div class="w two">
    <h2 tabindex="-1">${q.heading}</h2>
    <div class="txt">
      <p class="lead">${q.lead}</p>
      ${q.body.map((s) => `<p>${s}</p>`).join("\n      ")}
      <p class="acts"><a class="btn" href="${q.url}">See what Quattr does</a><a class="lnk" rel="me noopener" href="${site.links.linkedin}">LinkedIn</a></p>
    </div>
  </div>
  <div class="w ca" data-flat>
    <div class="ca-h"><h3>${q.timeline}</h3><p>${q.timelineNote}</p></div>
    ${timeline(site)}
  </div>
</section>

<section class="s s-vf" id="vortexflow" data-sec="vortexflow">
  <div class="w two">
    <div class="vf-title">${release(v)}<h2 tabindex="-1">${v.heading}</h2><p>Adaptive Aurora</p></div>
    <div class="txt">
      <p class="lead">${v.lead}</p>
      <p>${v.body}</p>
      <p class="acts"><a class="btn" href="${v.download}">Download for Mac</a><a class="lnk" href="#vf-film">Watch the film</a><a class="lnk" href="/vortexflow/">How I built it</a></p>
    </div>
  </div>
  <div class="w vf-d">
    ${desk(site)}
    ${productFilm(v)}
  </div>
</section>

<section class="s s-li" id="limbo" data-sec="limbo">
  <div class="w two">
    <h2 tabindex="-1">${l.heading}</h2>
    <div class="txt">
      <p class="lead">${l.lead}</p>
      <p>${l.body}</p>
      <p class="acts"><a class="btn" href="/limbo/">How I built Limbo</a><a class="lnk" href="${l.repo}">Limbo source on GitHub</a></p>
    </div>
  </div>
  <figure class="w li-r"><a href="/limbo/">${stripPicture(l.page.strip)}</a><figcaption>The real Limbo, with sample sessions.</figcaption></figure>
  ${game(site)}
</section>

<section class="s s-ho" id="how" data-sec="how">
  <div class="w">
    <div class="factory two">
      <h2 tabindex="-1">${site.how.heading}</h2>
      <div class="txt"><p class="lead">${site.how.setup}</p><p>${site.how.example}</p></div>
    </div>
    <h3 class="principles">${site.how.principles}</h3>
    <ol class="qs">
      ${site.how.questions.map((x) => `<li><h4>${x.q}</h4><div><p class="lead">${x.a}</p><p>${x.proof} <a href="${x.link[1]}">${x.link[0]}</a></p></div></li>`).join("\n      ")}
    </ol>
    <div class="hab">
      ${site.how.habits.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="s s-po" id="post" data-sec="post">
  <div class="w po">
    <div class="po-h"><h2 tabindex="-1">${t.heading}</h2><p class="lead">${t.about}</p></div>
    <article class="tw">
      <p class="tw-h"><img src="/img/mahesh-96.jpg" alt="" width="52" height="52" loading="lazy"><span><b>${p.name}</b> <br>${t.handle}, ${time(t.date)}</span></p>
      <blockquote cite="${t.url}">${t.text.map((s) => `<p>${esc(s)}</p>`).join("")}</blockquote>
      <p class="tw-s">${t.stats}. Counted on ${time(t.counted)}.</p>
      <p><a class="btn btn-l" href="${t.url}">Read it on X</a></p>
    </article>
    <a class="tw-i" href="${t.url}"><img src="${t.image.small}" srcset="${t.image.small} 1200w, ${t.image.large} 2048w" sizes="(max-width:980px) 100vw, 56vw" width="${t.image.width}" height="${t.image.height}" loading="lazy" alt="${t.image.alt}"></a>
  </div>
</section>

<section class="s s-wr" id="writing" data-sec="writing">
  <div class="w wr">
    <div class="wr-h"><h2 tabindex="-1">${site.blog.heading}</h2><p>${site.blog.lead}</p></div>
    ${essays(byDate(site.writing).slice(0, 3))}
  </div>
</section>

<section class="s s-he" id="hello" data-sec="hello">
  <canvas class="sea" data-sea="late" data-hz=".77" data-sx=".3" data-sy=".95" data-seed="11" aria-hidden="true"></canvas>
  <div class="w he">
    <h2 tabindex="-1">${site.hello.heading}</h2>
    <div class="card" data-hello>
      <p class="card-h"><span class="av"><img src="/img/mahesh-96.jpg" alt="Mahesh Auti" width="44" height="44" loading="lazy"><i class="mk mk-need" data-hm aria-hidden="true"></i></span><b>${p.name}</b></p>
      <h3>${site.hello.card}</h3>
      <p class="card-p">${site.hello.body}</p>
      <p class="card-a"><a href="mailto:${p.email}">Email me</a><a rel="me noopener" href="${site.links.linkedin}">LinkedIn</a><a rel="me noopener" href="${site.links.x}">Message on X</a></p>
      <p class="card-e"><span>${p.email}</span> <button type="button" data-copy="${p.email}">Copy</button></p>
    </div>
  </div>
</section>
</main>

${footer(site, true)}

${menu(site)}
<p class="vh" data-live role="status"></p>`;
  return shell(top, body, "home");
}

const essays = (posts, h = "h3") => `<ul class="es">${posts.map((w) => `<li><${h}><a href="${w.href}">${esc(w.title)}</a></${h}><p>${esc(w.dek)} ${time(w.date)}</p></li>`).join("")}</ul>`;

/* ---------- case studies ---------- */

const crumbs = (site, path, name) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: site.person.name, item: `${site.origin}/` },
    { "@type": "ListItem", position: 2, name, item: site.origin + path },
  ],
});

function trials(t) {
  return `<table class="tr"><caption>${t.caption}</caption><tbody>${t.rows.map(([label, a, b]) => `<tr><th scope="row">${label}</th><td><span class="dots" aria-hidden="true">${Array.from({ length: b }, (_, i) => `<i class="${i < a ? "y" : "n"}"></i>`).join("")}</span>${a} of ${b}</td></tr>`).join("")}</tbody></table>`;
}

export function renderApp(site, key, dates = {}) {
  const a = site[key], g = a.page, path = `/${key}/`, o = site.origin;
  const graph = [
    website(site),
    { "@type": "WebPage", "@id": `${o}${path}#page`, url: o + path, name: g.title, description: g.description, inLanguage: "en", isPartOf: { "@id": `${o}/#website` }, ...(dates[path] ? { dateModified: dates[path] } : {}), author: { "@id": `${o}/#person` }, mainEntity: { "@id": `${o}${path}#app` } },
    software(site, a),
    person(site),
    crumbs(site, path, a.name),
  ];
  const top = head(site, { path, title: g.title, description: g.description, image: `/img/og-${key}.jpg`, imageAlt: `${a.name}, made by Mahesh Auti`, graph });
  const acts = key === "vortexflow"
    ? `<a class="btn" href="${a.download}">Download for Mac</a><a class="btn btn-l" href="#try">Try Adaptive Aurora</a><a class="btn btn-l" href="#vf-film">Watch the film</a>`
    : `<a class="btn" href="${a.repo}">See it on GitHub</a><a class="btn btn-l" href="/#judge">Judge four agents</a>`;
  // what the thing looks like, on the first screen
  const shot = key === "vortexflow"
    ? `<div class="cs-sp" role="group" aria-label="Preview Adaptive Aurora">${spiral({ id: "top", geo: DESK_GEO, items: windowSeats(a), hub: "" })}</div>`
    : `<img class="cs-shot" src="${g.window.src}" width="${g.window.width}" height="${g.window.height}" alt="${g.window.alt}">`;
  const body = `${sunButton}
<main id="main" class="cs cs-${key}">
  <header class="cs-t">
    <canvas class="sea" data-sea="${key === "vortexflow" ? "noon" : "dusk"}" data-hz=".78" data-hill=".12" data-sx=".78" data-sy=".8" data-seed="${key === "vortexflow" ? 5 : 9}" aria-hidden="true"></canvas>
    <div class="w">
      ${byline(site)}
      <img src="${a.logo}" alt="" width="88" height="88">${key === "vortexflow" ? "\n      " + release(a) : ""}
      <h1>${a.name}</h1>
      <p class="lead">${a.lead}</p>
      <p class="acts">${acts}</p>
      ${shot}
    </div>
  </header>
  <div class="w cs-b">
    <dl class="cs-f"><div><dt>Made by</dt><dd><a href="/">Mahesh Auti</a></dd></div>${g.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    ${key === "vortexflow" ? `<section class="cs-d">
      <div class="two"><h2>Adaptive Aurora</h2><div class="txt"><p class="lead">${a.body}</p><p>${a.detail}</p></div></div>
      ${desk(site)}
      ${productFilm(a)}
      <p class="acts vf-links"><a class="btn" href="${a.download}">Latest installer and setup</a><a class="lnk" href="${a.repo}">Browse the source on GitHub</a></p>
    </section>` : ""}
    ${g.strip ? `<figure class="cs-i"><a href="${g.strip.src}">${stripPicture(g.strip)}</a><figcaption>The same sample sessions as a strip along the top of the screen.</figcaption></figure>` : ""}
    <h2>${g.heading}</h2>
    ${g.stories.map((s) => `<article class="sto" id="${s.id}">
      <h3>${s.heading}</h3>
      <div class="txt">
        ${s.body.map((x) => `<p>${x}</p>`).join("\n        ")}
        ${s.table ? trials(s.table) : ""}
        ${s.code ? `<figure class="code"><figcaption><a href="${s.code.href}">${s.code.file}</a></figcaption><pre tabindex="0"><code>${esc(s.code.text)}</code></pre></figure>` : ""}
        <ul class="evi">${s.links.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul>
      </div>
    </article>`).join("\n    ")}
    <section class="sto lim" id="limits">
      <h2>${g.limitsHeading}</h2>
      <ul class="txt">${g.limits.map((x) => `<li>${x}</li>`).join("")}</ul>
    </section>
    <p class="cs-n">${key === "vortexflow" ? 'Next: <a href="/limbo/">how I built Limbo</a>' : 'Next: <a href="/vortexflow/">how I built VortexFlow</a>'}, or <a href="mailto:${site.person.email}">write to me</a>.</p>
  </div>
</main>
${footer(site)}
${menu(site, path)}
<p class="vh" data-live role="status"></p>`;
  return shell(top, body, "page");
}

/* ---------- blog and 404 ---------- */

export function renderBlog(site, dates = {}) {
  const b = site.blog, posts = byDate(site.writing), o = site.origin;
  const graph = [
    website(site),
    {
      "@type": "CollectionPage", "@id": `${o}/blog/#page`, url: `${o}/blog/`, name: b.title, description: b.description, inLanguage: "en", isPartOf: { "@id": `${o}/#website` },
      ...(dates["/blog/"] ? { dateModified: dates["/blog/"] } : {}),
      mainEntity: { "@type": "ItemList", itemListElement: posts.map((w, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Article", headline: w.title, url: w.href, datePublished: w.date, author: { "@id": `${o}/#person` } } })) },
    },
    person(site),
    crumbs(site, "/blog/", b.heading),
  ];
  const top = head(site, { path: "/blog/", title: b.title, description: b.description, image: "/img/og-writing.jpg", imageAlt: "Writing by Mahesh Auti", graph });
  return shell(top, `${sunButton}
<main id="main" class="s s-wr bl">
  <div class="w wr">
    <div class="wr-h">${byline(site)}<h1>${b.heading}</h1><p>${b.lead}</p></div>
    ${essays(posts, "h2")}
  </div>
</main>
${footer(site)}
${menu(site, "/blog/")}
<p class="vh" data-live role="status"></p>`, "page");
}

export function render404(site) {
  const top = head(site, { path: "/404.html", title: "Page not found, Mahesh Auti", description: "This page doesn’t exist.", image: "/img/og-home.jpg", imageAlt: "Mahesh Auti", index: false });
  return shell(top, `${sunButton}
<main id="main" class="nf">
  <canvas class="sea" data-sea="night" data-hz=".72" data-hill=".1" data-sx=".9" data-sy=".25" data-seed="14" aria-hidden="true"></canvas>
  <div class="w"><h1>Nothing but sea here</h1><p class="lead">That page doesn’t exist, or it has moved.</p><p class="acts"><a class="btn btn-l" href="/">Go to the home page</a></p></div>
</main>
${footer(site)}
${menu(site, "/404.html")}
<p class="vh" data-live role="status"></p>`, "page");
}
