import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/theme.css"), "utf8");
const assets = Object.fromEntries(
  [
    ["/css/site.css", "src/theme.css"],
    ["/js/theme.js", "src/theme.js"],
    ["/js/vortex-glass.js", "src/vortex-glass.js"],
    ["/js/vortex-spiral.js", "src/vortex-spiral.js"],
  ].map(([url, source]) => [
    url,
    `${url}?v=${createHash("sha256").update(readFileSync(join(root, source))).digest("hex").slice(0, 10)}`,
  ]),
);

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatMonth(iso) {
  const [year, month] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

function postsByDate(site) {
  return [...site.writing].sort((a, b) => b.date.localeCompare(a.date));
}

function span(start, end) {
  const from = formatMonth(start);
  if (!end) return `${from} — Present`;
  return `${from} — ${formatMonth(end)}`;
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function groupRoles(roles) {
  const groups = [];
  for (const role of roles) {
    const last = groups.at(-1);
    if (last && last.org === role.org) last.titles.push(role);
    else {
      groups.push({
        org: role.org,
        orgUrl: role.orgUrl,
        logo: role.logo,
        location: role.location,
        titles: [role],
      });
    }
  }
  return groups;
}

function yearRange(group) {
  const start = group.titles.at(-1).start.slice(0, 4);
  const latest = group.titles[0];
  const end = latest.end ? latest.end.slice(0, 4) : "Present";
  return start === end ? start : `${start} to ${end}`;
}

function yearsSince(iso, date = new Date()) {
  const [year, month] = iso.split("-").map(Number);
  const months = (date.getFullYear() - year) * 12 + date.getMonth() + 1 - month;
  return Math.floor(months / 12);
}

const THEME_BOOT = `(function(){var t="dark";try{var s=localStorage.getItem("ma-theme");if(s==="light"||s==="dark")t=s}catch(e){}document.documentElement.setAttribute("data-theme",t)})();`;

const SUN = `<svg class="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.2 6.2l1.4 1.4M16.4 16.4l1.4 1.4M6.2 17.8l1.4-1.4M16.4 7.6l1.4-1.4"/></svg>`;
const MOON = `<svg class="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 14.3A8.4 8.4 0 1 1 9.7 3 7 7 0 0 0 21 14.3z"/></svg>`;

const SOCIAL_ICONS = {
  x: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  github: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>`,
};

const PRINCIPLE_GLYPHS = {
  loop: `<svg class="p-glyph" viewBox="0 0 58 36" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="14" cy="18" r="7"/><circle cx="44" cy="18" r="7"/><path d="M21 15c6-5 10-5 16 0" stroke-linecap="round"/><path d="M37 21c-6 5-10 5-16 0" stroke-linecap="round"/><circle cx="14" cy="18" r="2" fill="currentColor" stroke="none"/></svg>`,
  ripple: `<svg class="p-glyph" viewBox="0 0 58 36" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="29" cy="18" r="4" fill="currentColor" stroke="none"/><circle cx="29" cy="18" r="10" stroke-opacity="0.7"/><circle cx="29" cy="18" r="16" stroke-dasharray="3 3" stroke-opacity="0.45"/></svg>`,
  terminal: `<svg class="p-glyph" viewBox="0 0 58 36" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="8" y="6" width="42" height="24" rx="5"/><path d="M16 15l5 4-5 4M25 23h10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arc: `<svg class="p-glyph" viewBox="0 0 58 36" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M8 28C22 28 24 9 49 9" stroke-linecap="round"/><circle cx="8" cy="28" r="2.5" fill="currentColor" stroke="none"/><circle cx="49" cy="9" r="3" fill="currentColor" stroke="none"/></svg>`,
};

const LIMBO_SESSIONS = [
  {
    id: "claude-checkout",
    app: "Claude",
    icon: "/img/logos/claude.png",
    title: "Fix the flaky checkout test",
    shortTitle: "Fix the flaky…",
    question: "Commit and push this change?",
    actions: ["Commit and push", "Not yet"],
    state: "waiting",
    time: "now",
  },
  {
    id: "cursor-scripts",
    app: "Cursor",
    icon: "/img/logos/cursor.png",
    title: "Tidy the build scripts",
    shortTitle: "Tidy the build…",
    detail: "Read Makefile, build.sh",
    state: "running",
    time: "5m",
  },
  {
    id: "chatgpt-payments",
    app: "ChatGPT",
    icon: "/img/logos/codex.svg",
    title: "Refactor the payments client",
    shortTitle: "Refactor the…",
    detail: "Running a command",
    state: "running",
    time: "3m",
  },
  {
    id: "antigravity-pipeline",
    app: "Antigravity",
    icon: "/img/logos/antigravity.png",
    title: "Profile the image pipeline",
    shortTitle: "Profile the…",
    detail: "Running",
    state: "running",
    time: "1m 30s",
  },
  {
    id: "orca-release",
    app: "Orca",
    icon: "/img/logos/orca.png",
    title: "Ship release notes",
    shortTitle: "Ship release…",
    detail: "Worktree · Orca",
    state: "finished",
    time: "18m",
  },
];

function jsonLd(site) {
  const current = site.roles.find((role) => role.end === null);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.person.name,
    url: site.origin,
    email: site.person.email ? `mailto:${site.person.email}` : undefined,
    image: `${site.origin}${site.person.photo.src}`,
    jobTitle: current ? current.title : undefined,
    worksFor: current
      ? {
          "@type": "Organization",
          name: current.org,
          url: current.orgUrl || undefined,
        }
      : undefined,
    sameAs: site.reach.map((item) => item.href),
    knowsAbout: [
      "full-stack development",
      "AI agents",
      "agent orchestration",
    ],
  };
}

function btn(href, kind, label, style) {
  return `<a class="btn ${style}" href="${esc(href)}" rel="noopener">${SOCIAL_ICONS[kind] || ""}<span>${esc(label)}</span></a>`;
}

function head(site, { title, description, robots, path = "/", type = "profile", structuredData = jsonLd(site), demos = false }) {
  const desc = description
    ? `  <meta name="description" content="${esc(description)}">\n`
    : "";
  const robotsTag = robots
    ? `  <meta name="robots" content="${esc(robots)}">\n`
    : "";
  const ogSrc = site.ogImage || site.person.photo.src;
  const ogUrl = `${site.origin}${ogSrc}`;
  const social = description
    ? `  <meta property="og:site_name" content="${esc(site.person.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(site.origin + path)}">
  <meta property="og:image" content="${esc(ogUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(site.person.name)} — ${esc(site.person.who)}">
  <meta property="og:type" content="${esc(type)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogUrl)}">\n`
    : "";
  const schema = description
    ? `  <script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>\n`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
${desc}${robotsTag}  <link rel="canonical" href="${esc(site.origin + path)}">
${social}  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta name="theme-color" content="#0b0e0d">
  <meta name="color-scheme" content="dark light">
  <script>${THEME_BOOT}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${assets["/css/site.css"]}">
  ${demos ? `<script src="${assets["/js/vortex-glass.js"]}" defer></script>
  <script src="${assets["/js/vortex-spiral.js"]}" defer></script>` : ""}
${schema}</head>`;
}

function dock(site, { nav = true, page = "home" }) {
  const brandHref = page === "home" ? "#overview" : "/";
  const prefix = page === "home" ? "" : "/";
  const navHtml = nav
    ? `<span class="dock-sep" aria-hidden="true"></span>
      <nav class="dock-nav" aria-label="Main navigation">
        <span class="dock-slider" aria-hidden="true"></span>
        <a href="${prefix}#shipped" data-spy="shipped">Work</a>
        <a href="${prefix}#foundations" data-spy="foundations">Principles</a>
        <a href="${prefix}#track" data-spy="track">Experience</a>
        <a href="/blog/" data-spy="writing"${page === "blog" ? ' class="is-on" aria-current="page"' : ""}>Blog</a>
        <a href="${prefix}#inbound" data-spy="inbound" class="is-talk">Talk</a>
      </nav>`
    : "";
  return `<div class="nav-wrap">
    <header class="dock">
      <a class="dock-brand" href="${brandHref}"><span class="dock-mark" aria-hidden="true">ma.</span><span>${esc(site.person.name)}</span></a>
      ${navHtml}
      <div class="dock-end">
        <button class="theme-btn" type="button" data-theme-toggle aria-label="Toggle color theme">${MOON}${SUN}</button>
      </div>
      ${page === "home" ? '<span class="dock-progress" aria-hidden="true"><i></i></span>' : ""}
    </header>
  </div>`;
}

function mobileDock(page = "home") {
  const prefix = page === "home" ? "" : "/";
  return `<nav class="mobile-dock" aria-label="Mobile navigation">
    <a href="${prefix}#overview" data-spy="overview"${page === "home" ? ' class="is-on"' : ""}>Home</a>
    <a href="${prefix}#shipped" data-spy="shipped">Work</a>
    <a href="${prefix}#track" data-spy="track">Career</a>
    <a href="/blog/" data-spy="writing"${page === "blog" ? ' class="is-on" aria-current="page"' : ""}>Blog</a>
    <a href="${prefix}#inbound" data-spy="inbound">Talk</a>
  </nav>`;
}

function hero(site, { current, live }) {
  const x = site.doors.find((door) => door.kind === "x");
  const linkedin = site.doors.find((door) => door.kind === "linkedin");
  const github = site.reach.find((item) => item.kind === "github");
  const orgLink = current
    ? current.orgUrl
      ? `<a href="${esc(current.orgUrl)}" rel="noopener">${esc(current.org)}</a>`
      : esc(current.org)
    : "";
  const railRole = current ? `${current.title} at ${current.org}` : "";

  const miniApps = live
    .map(
      (p) => `<a class="mini-app" href="#${slug(p.name)}">
              <span class="mini-app-ico${p.logoFull ? "" : " is-white"}"><img src="${esc(p.logo)}" alt=""></span>
              <span><strong>${esc(p.name)}</strong><small>${esc(p.shortTag || p.tag)}</small></span>
            </a>`,
    )
    .join("");

  const socialTiles = [
    linkedin
      ? `<a href="${esc(linkedin.href)}" rel="noopener" aria-label="LinkedIn" title="LinkedIn">${SOCIAL_ICONS.linkedin}</a>`
      : "",
    github
      ? `<a href="${esc(github.href)}" rel="noopener" aria-label="GitHub" title="GitHub">${SOCIAL_ICONS.github}</a>`
      : "",
    x ? `<a href="${esc(x.href)}" rel="noopener" aria-label="X" title="X">${SOCIAL_ICONS.x}</a>` : "",
    site.person.email
      ? `<a href="mailto:${esc(site.person.email)}" aria-label="Email ${esc(site.person.email)}" title="${esc(site.person.email)}">${SOCIAL_ICONS.mail}</a>`
      : "",
  ].join("");

  return `<section class="hero" id="overview" data-section tabindex="-1">
      <div class="hero-rail">
        <span class="live-pill">
          <i class="live-dot" aria-hidden="true"></i>
          <span>${esc(site.person.eyebrow)}</span>
        </span>
        <span>
          <time data-ist-clock>IST</time> · ${esc(site.person.railLocation || site.person.location)}${railRole ? ` · ${esc(railRole)}` : ""}
        </span>
      </div>

      <div class="hero-grid">
        <div class="hero-copy">
          <h1 class="hero-h1">${esc(site.person.headline[0])}<br>${esc(site.person.headline[1])} <em>${esc(site.person.headline[2])}</em></h1>
          <p class="hero-lede">${esc(site.person.how)}</p>
          <p class="hero-sub">${esc(site.person.intro)}</p>
          <div class="hero-actions">
            <a class="btn btn-solid" href="#shipped"><span>Explore shipped tools</span><span aria-hidden="true">↘</span></a>
            ${x ? btn(x.href, "x", "Message on X", "btn-ghost") : ""}
          </div>
        </div>

        <aside class="spec-card dossier" aria-label="About ${esc(site.person.name)}">
          <div class="dossier-top">
            <div class="portrait-frame">
              <img class="portrait-dark" src="${esc(site.person.photo.src)}" alt="${esc(site.person.photo.alt)}" width="168" height="168" fetchpriority="high">
              <img class="portrait-light" src="${esc(site.person.photo.lightSrc)}" alt="${esc(site.person.photo.lightAlt)}" width="168" height="168" fetchpriority="high">
            </div>
            <div class="dossier-id">
              <h2>${esc(site.person.name)}</h2>
              ${current ? `<p class="dossier-role">${esc(current.title)}<br>at ${orgLink}</p>` : ""}
              <p class="dossier-loc">${esc(site.person.location)}</p>
            </div>
          </div>
          <div class="dossier-apps">${miniApps}</div>
          <div class="dossier-links" aria-label="Social profiles">${socialTiles}</div>
        </aside>
      </div>

      <ol class="telemetry">
        <li><a href="#track"><strong>${yearsSince(site.roles.at(-1).start)}+<i>→</i></strong><span>Years shipping software</span></a></li>
        <li><a href="#shipped"><strong>${String(live.length).padStart(2, "0")}<i>→</i></strong><span>Open-source macOS tools</span></a></li>
        <li><a href="#writing"><strong>${String(site.writing.length).padStart(2, "0")}<i>→</i></strong><span>Essays on AI engineering</span></a></li>
        <li><div><strong>100%</strong><span>Still writing production code</span></div></li>
      </ol>
    </section>`;
}

function limboBadge(state) {
  if (state === "waiting") return `<span class="limbo-badge is-wait" aria-hidden="true">!</span>`;
  if (state === "running") return `<span class="limbo-badge is-run" aria-hidden="true"></span>`;
  return `<span class="limbo-badge is-done" aria-hidden="true">✓</span>`;
}

function limboAvatar(session, state = session.state) {
  return `<span class="limbo-avatar"><img src="${esc(session.icon)}" alt="" width="22" height="22">${limboBadge(state)}</span>`;
}

function renderLimboStage() {
  const waiting = LIMBO_SESSIONS.find((s) => s.state === "waiting");
  const running = LIMBO_SESSIONS.filter((s) => s.state === "running");
  const finished = LIMBO_SESSIONS.filter((s) => s.state === "finished");
  const activeChips = [waiting, ...running];

  return `<div class="inst-stage">
            <div class="stage-bar">
              <span class="mac-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span data-screen-title>Limbo · keep-on-top window</span>
              <span class="stage-badge">Try List &amp; Strip</span>
            </div>
            <div class="stage-canvas">
              <div class="limbo-shell">
                <div class="limbo-demo" data-limbo-demo data-layout="list" data-glow="waiting">
                  <div class="limbo-head">
                    <img class="limbo-mark" src="/img/products/limbo.svg" alt="" width="20" height="20">
                    <span class="limbo-strip-label">Full-screen video letterbox</span>
                    <div class="limbo-counts" role="group" aria-label="Filter sessions">
                      <button type="button" class="limbo-chip" data-limbo-filter="running" aria-pressed="false"><i class="limbo-dot" aria-hidden="true"></i><span data-limbo-count="running">${running.length}</span> running</button>
                      <button type="button" class="limbo-chip is-wait" data-limbo-filter="waiting" aria-pressed="false"><i class="limbo-dot-bang" aria-hidden="true">!</i>1 needs you</button>
                      <button type="button" class="limbo-chip is-snoozed" data-limbo-reset hidden>Reset</button>
                    </div>
                    <div class="limbo-mode" role="group" aria-label="Window layout">
                      <button type="button" class="is-on" data-limbo-layout="list" aria-pressed="true">List</button>
                      <button type="button" data-limbo-layout="strip" aria-pressed="false">Strip</button>
                    </div>
                  </div>
                  <div class="limbo-list" data-limbo-list>
                    <div class="limbo-group" data-limbo-group="waiting">
                      <p class="limbo-sec"><span>Waiting on you</span><b>1</b><i></i></p>
                      <div class="limbo-card" data-limbo-item="${esc(waiting.id)}">
                        <div class="limbo-card-top">
                          ${limboAvatar(waiting)}
                          <span class="limbo-card-title">${esc(waiting.title)}</span>
                          <time class="limbo-time">${esc(waiting.time)}</time>
                        </div>
                        <p class="limbo-q">${esc(waiting.question)}</p>
                        <div class="limbo-actions">${waiting.actions
                          .map(
                            (label, idx) =>
                              `<button type="button" class="limbo-act${idx === 0 ? " is-primary" : ""}" data-limbo-answer="${esc(label)}">${esc(label)} <span aria-hidden="true">↗</span></button>`,
                          )
                          .join("")}</div>
                      </div>
                    </div>
                    <div class="limbo-group" data-limbo-group="running">
                      <p class="limbo-sec"><span>Running</span><b>${running.length}</b><i></i></p>
                      <div class="limbo-rows">${running
                        .map(
                          (row) => `<button type="button" class="limbo-row is-running" data-limbo-item="${esc(row.id)}" aria-pressed="false">
                        ${limboAvatar(row)}
                        <span class="limbo-row-text"><strong>${esc(row.title)}</strong><span class="limbo-sub">${esc(row.detail)}</span></span>
                        <time class="limbo-time">${esc(row.time)}</time>
                      </button>`,
                        )
                        .join("")}</div>
                    </div>
                    <div class="limbo-group" data-limbo-group="finished">
                      <p class="limbo-sec"><span>Finished</span><b data-limbo-group-count="finished">${finished.length}</b><i></i></p>
                      <div class="limbo-rows">
                        <button type="button" class="limbo-row is-finished" data-limbo-item="${esc(waiting.id)}" data-limbo-answered-row hidden aria-pressed="false">
                          ${limboAvatar(waiting, "finished")}
                          <span class="limbo-row-text"><strong>${esc(waiting.title)}</strong><span class="limbo-pill-tag" data-limbo-answered-tag>Answered</span></span>
                          <time class="limbo-time">now</time>
                        </button>${finished
                          .map(
                            (row) => `<button type="button" class="limbo-row is-finished" data-limbo-item="${esc(row.id)}" aria-pressed="false">
                          ${limboAvatar(row)}
                          <span class="limbo-row-text"><strong>${esc(row.title)}</strong></span>
                          <time class="limbo-time">${esc(row.time)}</time>
                        </button>`,
                          )
                          .join("")}
                      </div>
                    </div>
                    <div class="limbo-filter-bar" data-limbo-filter-bar hidden>
                      <span data-limbo-filter-summary>Showing 1 of 5</span>
                      <button type="button" class="limbo-show-all" data-limbo-clear-filter>Show all</button>
                    </div>
                  </div>
                  <div class="limbo-strip" data-limbo-strip hidden>
                    <div class="limbo-strip-bar" role="group" aria-label="One-line strip sessions">
                      <img class="limbo-strip-mark" src="/img/products/limbo.svg" alt="" width="18" height="18"><span class="limbo-strip-sep" aria-hidden="true"></span>${activeChips
                        .map(
                          (row, idx) => `<button type="button" class="limbo-strip-chip is-${esc(row.state)}${idx === 0 ? " is-on" : ""}" data-limbo-strip-chip="${esc(row.id)}" aria-pressed="${idx === 0}">
                        ${limboAvatar(row)}
                        <span class="limbo-strip-name">${esc(row.shortTitle)}</span>
                        <time>${esc(row.time)}</time>
                      </button>`,
                        )
                        .join("")}<span class="limbo-strip-sep" aria-hidden="true"></span>${finished
                          .map(
                            (row) => `<button type="button" class="limbo-strip-chip is-finished" data-limbo-strip-chip="${esc(row.id)}" aria-pressed="false">
                        ${limboAvatar(row)}
                        <span class="limbo-strip-name">${esc(row.shortTitle)}</span>
                        <time>${esc(row.time)}</time>
                      </button>`,
                          )
                          .join("")}
                    </div>
                    <div class="cinema-frame">
                      <div class="limbo-popover" data-limbo-popover></div>
                      <div class="cinema-caption">
                        <span>WIDESCREEN 16:9 FULL-SCREEN APP</span>
                        <span>STRIP NEVER COVERS THE FRAME</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p class="stage-note" data-session-log role="status" aria-live="polite" aria-atomic="true">
              Answer the waiting card, filter by state, or switch to Strip to see the full-screen cinema layout.
            </p>
          </div>`;
}

function renderSpiralStage(product) {
  return `<div class="inst-stage">
            <div class="stage-bar">
              <span class="mac-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span>${esc(product.name)} · spatial spiral overlay</span>
              <span class="stage-badge">Live interactive demo</span>
            </div>
            <div class="stage-canvas">
              <div class="spiral-stage"><vortex-spiral glass appearance="dark" instant static nohint></vortex-spiral></div>
            </div>
            <p class="stage-note">Hover or tap any radial seat to preview that window in the central hub.</p>
          </div>`;
}

function renderInstrument(product, index) {
  const stage = product.demo === "spiral" ? renderSpiralStage(product) : renderLimboStage();
  const primary = product.url
    ? `<a href="${esc(product.url)}" rel="noopener">${esc(product.action)} <span aria-hidden="true">↗</span></a>`
    : "";
  const source =
    product.repo && product.repo !== product.url
      ? `<a class="is-quiet" href="${esc(product.repo)}" rel="noopener">Source on GitHub ↗</a>`
      : "";
  const specs = (product.specs || [])
    .map((s) => `<li><span>${esc(s.label)}</span><strong>${esc(s.value)}</strong></li>`)
    .join("");
  return `<article class="spec-card instrument reveal" id="${slug(product.name)}">
          <div class="inst-copy">
            <div>
              <div class="inst-head">
                <span class="inst-plate ${product.logoFull ? "is-full" : "is-white"}"><img src="${esc(product.logo)}" alt="${esc(product.name)}"></span>
                <span class="inst-idx">Instrument 0${index + 1} · ${esc(product.badge || "Open Source")}</span>
              </div>
              <p class="inst-kicker">${esc(product.tag)}</p>
              <h3><a href="${esc(product.url)}" rel="noopener">${esc(product.name)}</a></h3>
              <p class="inst-desc">${esc(product.oneLiner)}</p>
              ${specs ? `<ul class="spec-list">${specs}</ul>` : ""}
            </div>
            <div class="inst-links">${primary}${source}</div>
          </div>
          ${stage}
        </article>`;
}

function renderPrinciples(site) {
  const cards = site.foundations
    .map(
      (item) => `<li class="spec-card p-card reveal">
          <div class="p-top">
            <span class="p-code">${esc(item.code)} · ${esc(item.lens)}</span>
            ${PRINCIPLE_GLYPHS[item.glyph] || ""}
          </div>
          <div>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.body)}</p>
          </div>
        </li>`,
    )
    .join("");
  return `<section id="foundations" data-section tabindex="-1">
      <header class="sec-head reveal">
        <p class="sec-tag">02 / Operating Principles</p>
        <h2>How I <em>architect</em> &amp; ship.</h2>
        <p class="sec-dek">Four habits that shape every system I build, from agent orchestration down to interaction latency.</p>
      </header>
      <ol class="principles-grid">${cards}</ol>
    </section>`;
}

function renderTrack(site, groups) {
  const firstYear = site.roles.at(-1).start.slice(0, 4);
  const current = site.roles.find((r) => r.end === null);
  const cards = groups
    .map((group) => {
      const name = group.orgUrl
        ? `<a href="${esc(group.orgUrl)}" rel="noopener">${esc(group.org)}</a>`
        : esc(group.org);
      const isCurrent = group.titles.some((t) => t.end === null);
      const titles = group.titles
        .map(
          (role) => `<li${role.end === null ? ' class="is-now"' : ""}>
                <strong>${esc(role.title)}</strong>
                <time datetime="${esc(role.start)}">${esc(span(role.start, role.end))}</time>
                ${role.notes[0] ? `<p>${esc(role.notes[0])}</p>` : ""}
              </li>`,
        )
        .join("");
      return `<li class="spec-card org-card reveal">
            <div class="org-head">
              <span class="org-plate"><img src="${esc(group.logo)}" alt="${esc(group.org)}"></span>
              <div class="org-title-wrap">
                <h3>${name}</h3>
                <p class="org-meta">${esc(yearRange(group))} · ${esc(group.location)}</p>
              </div>
              ${isCurrent ? '<span class="org-now-tag">Current</span>' : ""}
            </div>
            <ol class="roles-list">${titles}</ol>
          </li>`;
    })
    .join("");

  return `<section id="track" data-section tabindex="-1">
      <div class="track-layout">
        <div class="track-aside reveal">
          <p class="sec-tag">03 / Career Arc</p>
          <h2>Built <em>along</em><br>the way.</h2>
          <p>From intern to leading an engineering team, staying hands-on across search intelligence, serverless platforms, and AI systems.</p>
          <div class="arc-meter">
            <div class="arc-meter-bar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div class="arc-meter-labels">
              <span>${esc(firstYear)} · Intern</span>
              <strong>${current ? esc(current.title.replace("Engineering Manager", "EM")) : "Present"}</strong>
            </div>
          </div>
        </div>
        <ol class="timeline">${cards}</ol>
      </div>
    </section>`;
}

function renderWriting(site) {
  const posts = postsByDate(site).slice(0, 3);
  const [lead, ...rest] = posts;
  const leadHtml = lead
    ? `<a class="spec-card essay-lead reveal" href="${esc(lead.href)}" rel="noopener">
          <div>
            <div class="essay-meta">
              <span class="essay-pill">Latest${lead.topic ? ` · ${esc(lead.topic)}` : ""}</span>
              <time datetime="${esc(lead.date)}">${esc(formatDate(lead.date))}</time>
            </div>
            <h3>${esc(lead.title)}</h3>
            <p>${esc(lead.dek)}</p>
          </div>
          <span class="essay-read">Read essay on LinkedIn <span aria-hidden="true">↗</span></span>
        </a>`
    : "";
  const stackHtml = rest
    .map(
      (piece) => `<a class="spec-card essay-mini reveal" href="${esc(piece.href)}" rel="noopener">
            <div>
              <div class="essay-meta">
                ${piece.topic ? `<span>${esc(piece.topic)}</span><span>·</span>` : ""}
                <time datetime="${esc(piece.date)}">${esc(formatDate(piece.date))}</time>
              </div>
              <h3>${esc(piece.title)}</h3>
              <p>${esc(piece.dek)}</p>
            </div>
            <span class="essay-read">Read on LinkedIn <span aria-hidden="true">↗</span></span>
          </a>`,
    )
    .join("");

  return `<section id="writing" data-section tabindex="-1">
      <header class="sec-head reveal">
        <p class="sec-tag">04 / Field Notes</p>
        <h2>Notes from <em>the work.</em></h2>
        <p class="sec-dek">${esc(site.blog.description)}</p>
      </header>
      <div class="reading-grid">
        ${leadHtml}
        <div class="essay-stack">${stackHtml}</div>
      </div>
      <a class="all-posts-link" href="/blog/">View all posts <span aria-hidden="true">↗</span></a>
    </section>`;
}

function renderInbound(site) {
  const x = site.doors.find((door) => door.kind === "x");
  const linkedin = site.doors.find((door) => door.kind === "linkedin");
  const copy = site.inbound;
  const scopes = (copy.scopes || []).map((s) => `<li>${esc(s)}</li>`).join("");
  return `<section id="inbound" data-section tabindex="-1">
      <div class="spec-card chamber reveal">
        <svg class="crosshair tl" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M7 0v14M0 7h14"/></svg>
        <svg class="crosshair tr" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M7 0v14M0 7h14"/></svg>
        <svg class="crosshair bl" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M7 0v14M0 7h14"/></svg>
        <svg class="crosshair br" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M7 0v14M0 7h14"/></svg>
        <p class="chamber-eyebrow">${esc(copy.eyebrow)}</p>
        <h2>${esc(copy.headline[0])}<br><em>${esc(copy.headline[1])}</em></h2>
        <p class="chamber-copy">${esc(copy.body)}</p>
        ${scopes ? `<ul class="scope-pills">${scopes}</ul>` : ""}
        <div class="chamber-actions">
          ${x ? btn(x.href, "x", x.label, "btn-solid") : ""}
          ${linkedin ? btn(linkedin.href, "linkedin", linkedin.label, "btn-ghost") : ""}
        </div>
        ${
          site.person.email
            ? `<div class="email-pill">
          <a class="email-link" href="mailto:${esc(site.person.email)}">${SOCIAL_ICONS.mail}<span>${esc(site.person.email)}</span></a>
          <button type="button" class="email-copy" data-copy-email="${esc(site.person.email)}" aria-label="Copy email address">Copy</button>
        </div>`
            : ""
        }
      </div>
    </section>`;
}

export function renderHome(site) {
  const live = site.products.filter((p) => p.status === "live");
  const current = site.roles.find((role) => role.end === null);
  const groups = groupRoles(site.roles);

  return `${head(site, {
    title: site.person.name,
    description: `${site.person.who} ${site.person.how}`,
    demos: true,
  })}
<body>
  <a class="skip" href="#overview">Skip to content</a>
  ${dock(site, { nav: true, page: "home" })}
  <main class="stage">
    ${hero(site, { current, live })}
    <section id="shipped" data-section tabindex="-1">
      <header class="sec-head reveal">
        <p class="sec-tag">01 / Shipped Instruments</p>
        <h2>Small tools.<br><em>Real</em> daily leverage.</h2>
        <p class="sec-dek">Native macOS tools I built for my own workflow, use every day, and keep open source. Try both live right here.</p>
      </header>
      <div class="instruments">${live.map((p, i) => renderInstrument(p, i)).join("")}</div>
    </section>
    ${renderPrinciples(site)}
    ${renderTrack(site, groups)}
    ${renderWriting(site)}
    ${renderInbound(site)}
  </main>
  <footer class="foot">
    <span>${esc(site.person.name)} · ${esc(site.person.aside)}</span>
    <div class="foot-end">
      ${site.person.email ? `<a href="mailto:${esc(site.person.email)}">${esc(site.person.email)}</a>` : ""}
      <a href="#overview">Back to top ↑</a>
    </div>
  </footer>
  ${mobileDock("home")}
  <script src="${assets["/js/theme.js"]}" defer></script>
</body>
</html>
`.replace(/[ \t]+\n/g, "\n");
}

function blogPost(piece, index) {
  const publisher = new URL(piece.href).hostname.replace(/^www\./, "");
  const source = publisher === "linkedin.com" ? "LinkedIn" : publisher;
  return `<li><article>
      <a class="spec-card blog-post${index === 0 ? " is-latest" : ""}" href="${esc(piece.href)}" rel="noopener">
        <div class="post-meta">${index === 0 ? '<span class="latest-label">Latest post</span>' : ""}${piece.topic ? `<span>${esc(piece.topic)}</span>` : ""}<time datetime="${esc(piece.date)}">${esc(formatDate(piece.date))}</time><span>${esc(source)}</span></div>
        <h2>${esc(piece.title)}</h2>
        <p>${esc(piece.dek)}</p>
        <span class="post-read">Read on ${esc(source)} <span aria-hidden="true">↗</span></span>
      </a>
    </article></li>`;
}

export function renderBlog(site) {
  const posts = postsByDate(site);
  const author = { "@type": "Person", name: site.person.name, url: `${site.origin}/` };
  return `${head(site, {
    title: `Blog · ${site.person.name}`,
    description: site.blog.description,
    path: "/blog/",
    type: "website",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: `${site.person.name} · Blog`,
      description: site.blog.description,
      url: `${site.origin}/blog/`,
      author,
      blogPost: posts.map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        description: post.dek,
        datePublished: post.date,
        url: post.href,
        author,
      })),
    },
  })}
<body>
  <a class="skip" href="#blog-content">Skip to content</a>
  ${dock(site, { nav: true, page: "blog" })}
  <main class="stage blog-stage" id="blog-content" tabindex="-1">
    <header class="blog-intro">
      <a class="back-link" href="/"><span aria-hidden="true">←</span> Back to home</a>
      <p class="sec-tag">Field Notes · Blog</p>
      <h1>Notes from <em>the work.</em></h1>
      <p class="blog-description">${esc(site.blog.description)}</p>
      <div class="blog-author">
        <img class="portrait portrait-dark" src="${esc(site.person.photo.src)}" alt="" width="42" height="42">
        <img class="portrait portrait-light" src="${esc(site.person.photo.lightSrc)}" alt="" width="42" height="42">
        <span>By ${esc(site.person.name)}</span>
      </div>
    </header>
    <section class="blog-archive" aria-label="All posts">
      <div class="archive-heading"><p>All posts</p><span>${posts.length} ${posts.length === 1 ? "essay" : "essays"} · Newest first</span></div>
      <ol class="blog-posts">${posts.map(blogPost).join("\n")}</ol>
    </section>
  </main>
  <footer class="foot">
    <span>${esc(site.person.name)} · ${esc(site.person.aside)}</span>
    <div class="foot-end">
      ${site.person.email ? `<a href="mailto:${esc(site.person.email)}">${esc(site.person.email)}</a>` : ""}
      <a href="/">Back to home ↗</a>
    </div>
  </footer>
  ${mobileDock("blog")}
  <script src="${assets["/js/theme.js"]}" defer></script>
</body>
</html>
`.replace(/[ \t]+\n/g, "\n");
}

export function render404(site) {
  return `${head(site, {
    title: `Not here · ${site.person.name}`,
    robots: "noindex",
    path: "/404.html",
  })}
<body>
  ${dock(site, { nav: false, page: "404" })}
  <main class="stage lost">
    <h1>This page is not here.</h1>
    <p><a href="/">Go to the home page.</a></p>
  </main>
  <script src="${assets["/js/theme.js"]}" defer></script>
</body>
</html>
`.replace(/[ \t]+\n/g, "\n");
}

export { css };
