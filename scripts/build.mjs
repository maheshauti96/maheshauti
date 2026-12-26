import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../content/site.mjs";
import { esc, renderHome, renderApp, renderBlog, render404 } from "./render.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const live = join(root, "docs");
// Pages are written and checked here first, so a failed build never touches docs/.
const docs = mkdtempSync(join(tmpdir(), "maheshauti-"));
process.on("exit", () => rmSync(docs, { recursive: true, force: true }));

const FORBIDDEN = [
  /founder of quattr/i,
  /quattr founder/i,
  /i founded quattr/i,
  /passionate/i,
  /revolutionizing/i,
  /cutting-edge/i,
  /sinhgad/i,
  /parner/i,
  /ahmednagar/i,
  /vidyartha\.org/i,
  /openseo\.so/i,
  /vf-theme/,
  /#00708f/i,
  /#00789b/i,
  /#5cc8e4/i,
  /file:\/\//,
  /pbs\.twimg\.com/,
];

const vortexflowDemo = [
  `Version ${site.vortexflow.version} · Build ${site.vortexflow.build}`,
  `href="${site.vortexflow.download}"`,
  'id="try"',
  'src="/media/vortexflow-film.mp4"',
  'src="/media/vortexflow-film.vtt"',
  'poster="/media/vortexflow-film-poster.jpg"',
];

const REQUIRED = {
  "docs/vortexflow/index.html": vortexflowDemo,
  "docs/index.html": [
    `<title>${esc(`${site.person.name}, ${site.person.title} at Quattr`)}</title>`,
    esc(site.person.statement),
    esc(site.person.bio),
    site.person.email,
    ...vortexflowDemo,
    "https://github.com/maheshauti96/Limbo",
    "/img/products/vortexflow.png",
    "/img/products/limbo.svg",
    "/img/companies/quattr.png",
    "/img/companies/springworks.svg",
    "/img/companies/lti.png",
    "/img/companies/cuelogic.png",
    site.links.x,
    site.links.linkedin,
    'aria-label="GitHub"',
    "/img/og-home.jpg",
    "summary_large_image",
    '"@type":"ProfilePage"',
    '<link rel="canonical" href="https://maheshauti.com/">',
    site.post.url,
  ],
};

function check(text, path) {
  const failures = [];
  for (const rule of FORBIDDEN) if (rule.test(text)) failures.push(`${path}: matched ${rule}`);
  if (path === "docs/index.html" && /codenotch/i.test(text)) failures.push(`${path}: Codenotch must not appear`);
  for (const need of REQUIRED[path] ?? []) if (!text.includes(need)) failures.push(`${path}: missing ${need.slice(0, 80)}`);
  if (path.endsWith(".html")) {
    // every local file a page points at must exist
    for (const [, url] of text.matchAll(/(?:src|href|poster|content)="(?:https:\/\/maheshauti\.com)?(\/[^"#?]*)[^"]*"/g)) {
      const target = join(docs, url.endsWith("/") ? `${url}index.html` : url);
      if (!existsSync(target)) failures.push(`${path}: ${url} does not exist`);
    }
    // and so must every size of an image, and everything the structured data names
    const more = [...text.matchAll(/srcset="([^"]+)"/g)].flatMap(([, set]) => set.split(",").map((part) => part.trim().split(/\s+/)[0]))
      .concat([...text.matchAll(/"https:\/\/maheshauti\.com(\/[^"#?]*)/g)].map(([, url]) => url));
    for (const url of new Set(more)) if (!existsSync(join(docs, url.endsWith("/") ? `${url}index.html` : url))) failures.push(`${path}: ${url} does not exist`);
    // a link to a part of another page needs that part to be there
    for (const [, page, id] of text.matchAll(/href="(\/[^"#?]*)#([^"]+)"/g)) {
      const target = join(docs, page, "index.html");
      if (existsSync(target) && !readFileSync(target, "utf8").includes(` id="${id}"`)) failures.push(`${path}: nothing on ${page} has id ${id}`);
    }
    const ids = [...text.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (twice.length) failures.push(`${path}: repeated id ${[...new Set(twice)]}`);
    for (const [, id] of text.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(id)) failures.push(`${path}: nothing has id ${id}`);
    for (const [, json] of text.matchAll(/<script type="application\/(?:ld\+)?json"[^>]*>(.*?)<\/script>/gs)) JSON.parse(json);
  }
  if (failures.length) throw new Error(failures.join("\n"));
}

/* ---------- pages, and the date each one last really changed ---------- */

const pages = {
  "/": (dates) => renderHome(site, dates),
  "/vortexflow/": (dates) => renderApp(site, "vortexflow", dates),
  "/limbo/": (dates) => renderApp(site, "limbo", dates),
  "/blog/": (dates) => renderBlog(site, dates),
};

const ledger = join(root, "content/lastmod.json");
/** The dates as last committed, so building twice before you publish doesn't fix an early date. */
function committed() {
  try {
    return JSON.parse(execFileSync("git", ["show", "HEAD:content/lastmod.json"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    return {};
  }
}
const known = committed();
const dates = {};
for (const [path, render] of Object.entries(pages)) {
  // the page itself: its title, description, words, links and pictures. Not the footer, styles or versions
  const html = render({});
  const main = html.match(/<main[\s\S]*<\/main>/)[0].replace(/<(script|svg|style)[\s\S]*?<\/\1>/g, "").replace(/\?v=[\w-]+/g, "");
  const words = [
    html.match(/<title>[^<]*/)[0],
    html.match(/<meta name="description" content="[^"]*/)[0],
    main.replace(/<[^>]+>/g, " "),
    ...[...main.matchAll(/\s(?:href|src|alt)="([^"]*)"/g)].map((m) => m[1]),
  ].join(" ").replace(/\s+/g, " ");
  const hash = createHash("sha256").update(words).digest("hex").slice(0, 16);
  if (known[path]?.hash !== hash) known[path] = { hash, date: new Date().toLocaleDateString("sv-SE") };
  dates[path] = known[path].date;
}

/* ---------- write the pages, check them, then replace docs/ ---------- */

function write(path, body) {
  const full = join(docs, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, body);
}

cpSync(join(root, "img"), join(docs, "img"), { recursive: true, filter: (src) => !/(\.DS_Store|icon-48\.png|favicon\.ico|apple-touch-icon\.png|icon\.svg)$/.test(src) });
cpSync(join(root, "media"), join(docs, "media"), { recursive: true });
mkdirSync(join(docs, "css"));
mkdirSync(join(docs, "js"));
copyFileSync(join(root, "src/site.css"), join(docs, "css/site.css"));
copyFileSync(join(root, "src/site.js"), join(docs, "js/site.js"));
writeFileSync(join(docs, "js/scene.js"), ["body", "mahesh", "places", "scene"].map((f) => readFileSync(join(root, `src/${f}.js`), "utf8")).join(""));
copyFileSync(join(root, "src/sound.js"), join(docs, "js/sound.js"));
copyFileSync(join(root, "src/three.js"), join(docs, "js/three.js"));
copyFileSync(join(root, "img/icon.svg"), join(docs, "favicon.svg"));
copyFileSync(join(root, "img/favicon.ico"), join(docs, "favicon.ico"));
copyFileSync(join(root, "img/apple-touch-icon.png"), join(docs, "apple-touch-icon.png"));

const html = Object.fromEntries(Object.entries(pages).map(([path, render]) => [`${path.slice(1)}index.html`, render(dates)]));
html["404.html"] = render404(site);
for (const [path, body] of Object.entries(html)) write(path, body);
write("CNAME", "maheshauti.com\n");
write(".nojekyll", "");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).map((path) => `  <url><loc>${site.origin}${path}</loc><lastmod>${dates[path]}</lastmod></url>`).join("\n")}
</urlset>
`);

for (const path of Object.keys(html)) check(readFileSync(join(docs, path), "utf8"), `docs/${path}`);

for (const dir of ["css", "js", "img", "media", "blog", "vortexflow", "limbo"]) rmSync(join(live, dir), { recursive: true, force: true });
cpSync(docs, live, { recursive: true });
writeFileSync(ledger, `${JSON.stringify(known, null, 2)}\n`);

console.log("Wrote docs/ for GitHub Pages.");
for (const [path, body] of Object.entries(html)) console.log(`  ${path}  ${(body.length / 1024).toFixed(0)} KB`);
console.log(`Apex A records: ${site.dns.apexA.join(", ")}`);
console.log(`www CNAME: ${site.dns.wwwCname}`);
