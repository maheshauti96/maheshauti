import { mkdirSync, writeFileSync, copyFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../content/site.mjs";
import { renderHome, renderBlog, render404 } from "./render.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");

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
];

function check(text, path) {
  const failures = [];
  for (const rule of FORBIDDEN) {
    if (rule.test(text)) failures.push(`${path}: matched ${rule}`);
  }
  if (path === "docs/index.html") {
    if (!text.includes("Acting Engineering Manager")) {
      failures.push(`${path}: missing current title`);
    }
    if (!text.includes("vortexflow.io")) {
      failures.push(`${path}: missing VortexFlow`);
    }
    if (!text.includes("github.com/maheshauti96/Limbo")) {
      failures.push(`${path}: missing Limbo`);
    }
    if (/codenotch/i.test(text)) {
      failures.push(`${path}: Codenotch must not appear`);
    }
    if (!text.includes("/img/products/vortexflow.png")) {
      failures.push(`${path}: missing VortexFlow logo`);
    }
    if (!text.includes("/img/products/limbo.svg")) {
      failures.push(`${path}: missing Limbo logo`);
    }
    for (const company of ["quattr.png", "springworks.svg", "lti.png", "cuelogic.png"]) {
      if (!text.includes(`/img/companies/${company}`)) {
        failures.push(`${path}: missing ${company}`);
      }
    }
    if (!text.includes("https://x.com/MaheshBauti")) {
      failures.push(`${path}: missing X door`);
    }
    if (!text.includes('aria-label="GitHub"')) {
      failures.push(`${path}: missing GitHub icon`);
    }
    if (!text.includes("I help founders go from idea to launch.")) {
      failures.push(`${path}: missing offer`);
    }
    if (!text.includes("/img/og-card.png")) {
      failures.push(`${path}: missing OG card image`);
    }
    if (!text.includes("summary_large_image")) {
      failures.push(`${path}: missing summary_large_image twitter card`);
    }
    if (site.person.email && !text.includes(site.person.email)) {
      failures.push(`${path}: missing contact email`);
    }
  }
  if (failures.length) {
    throw new Error(failures.join("\n"));
  }
}

function write(path, body) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  check(typeof body === "string" ? body : "", path.replace(root + "/", ""));
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="#1c1917"/>
  <text x="16" y="22" text-anchor="middle" font-size="16" font-family="system-ui, sans-serif" font-weight="700" fill="#f4f1ea">M</text>
</svg>
`;

const robots = `User-agent: *
Allow: /
Sitemap: ${site.origin}/sitemap.xml
`;

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.origin}/</loc></url>
  <url><loc>${site.origin}/blog/</loc></url>
</urlset>
`;

mkdirSync(join(docs, "img"), { recursive: true });
mkdirSync(join(docs, "js"), { recursive: true });
mkdirSync(join(docs, "css"), { recursive: true });

write(join(docs, "index.html"), renderHome(site));
write(join(docs, "blog/index.html"), renderBlog(site));
write(join(docs, "404.html"), render404(site));
write(join(docs, "CNAME"), "maheshauti.com\n");
write(join(docs, ".nojekyll"), "");
write(join(docs, "robots.txt"), robots);
write(join(docs, "sitemap.xml"), sitemap);
write(join(docs, "favicon.svg"), favicon);
copyFileSync(join(root, "src/theme.js"), join(docs, "js/theme.js"));
copyFileSync(join(root, "src/vortex-glass.js"), join(docs, "js/vortex-glass.js"));
copyFileSync(join(root, "src/vortex-spiral.js"), join(docs, "js/vortex-spiral.js"));
copyFileSync(join(root, "src/theme.css"), join(docs, "css/site.css"));
for (const src of [site.person.photo.src, site.person.photo.lightSrc, site.ogImage].filter(Boolean)) {
  const relativePath = src.slice(1);
  copyFileSync(join(root, relativePath), join(docs, relativePath));
}
mkdirSync(join(docs, "img/products"), { recursive: true });
for (const name of readdirSync(join(root, "img/products"))) {
  copyFileSync(join(root, "img/products", name), join(docs, "img/products", name));
}
mkdirSync(join(docs, "img/companies"), { recursive: true });
for (const name of readdirSync(join(root, "img/companies"))) {
  copyFileSync(join(root, "img/companies", name), join(docs, "img/companies", name));
}
if (existsSync(join(root, "img/logos"))) {
  mkdirSync(join(docs, "img/logos"), { recursive: true });
  for (const name of readdirSync(join(root, "img/logos"))) {
    copyFileSync(join(root, "img/logos", name), join(docs, "img/logos", name));
  }
}
if (existsSync(join(root, "img/ui"))) {
  mkdirSync(join(docs, "img/ui"), { recursive: true });
  for (const name of readdirSync(join(root, "img/ui"))) {
    copyFileSync(join(root, "img/ui", name), join(docs, "img/ui", name));
  }
}

const roundTrip = readFileSync(join(docs, "index.html"), "utf8");
if (roundTrip !== renderHome(site)) {
  throw new Error("docs/index.html did not round-trip");
}

console.log("Wrote docs/ for GitHub Pages.");
console.log("Apex A records:");
for (const ip of site.dns.apexA) console.log(`  ${ip}`);
console.log(`www CNAME: ${site.dns.wwwCname}`);
