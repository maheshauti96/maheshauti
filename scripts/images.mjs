/**
 * Draws the share cards and icons from HTML with a headless Chrome, and cuts the
 * smaller portraits from img/mahesh-natural.jpg. macOS only: it uses sips.
 * Run it after changing your title or photo:  CHROME=/path/to/chrome npm run images
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { site } from "../content/site.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const file = (p) => pathToFileURL(join(root, p)).href;
const tmp = mkdtempSync(join(tmpdir(), "cards-"));

const sips = (...args) => execFileSync("sips", args, { stdio: "ignore" });

function shoot(html, out, w, h) {
  const page = join(tmp, "page.html");
  writeFileSync(page, html);
  execFileSync(chrome, ["--headless", "--hide-scrollbars", "--force-device-scale-factor=1", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--virtual-time-budget=8000", `--user-data-dir=${join(tmp, "profile")}`, `--window-size=${w},${h}`, `--screenshot=${out}`, pathToFileURL(page).href], { stdio: "ignore", timeout: 30_000 });
  console.log("drew", out.replace(`${root}/`, ""));
}

/** A share card: drawn as PNG, checked, saved as a JPEG small enough for chat apps. */
function shareCard(options, name) {
  const png = join(tmp, `${name}.png`);
  shoot(typeof options === "string" ? options : card(options), png, 1200, 630);
  if (statSync(png).size < 250_000) throw new Error(`${name}: the sea was not painted. Run it again.`);
  sips("-s", "format", "jpeg", "-s", "formatOptions", "88", png, "--out", join(root, `img/${name}.jpg`));
}

const card = ({ sea, title, line, small, art, size = 104, light = false }) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,300..900&display=block">
<link rel="stylesheet" href="${file("src/site.css")}">
<style>body{width:1200px;height:630px;overflow:hidden;position:relative;color:${light ? "#fff" : "#141a30"}}
.t{position:absolute;left:72px;top:64px;width:690px}h1{font-size:${size}px;line-height:.88;margin-left:-.045em}
.l{margin-top:30px;font-size:37px;line-height:1.18;font-weight:690;letter-spacing:-.02em;text-wrap:balance}
.d{position:absolute;left:72px;bottom:44px;font-size:28px;font-weight:640;color:#fff;text-shadow:0 1px 10px rgba(10,30,50,.55)}
.a{position:absolute;right:84px;top:110px;width:340px;height:340px;border-radius:${art.round ? "50%" : "78px"};object-fit:cover;box-shadow:0 0 0 7px #7ee8d0,0 0 60px 8px rgba(126,232,208,.7),0 22px 60px rgba(10,20,50,.4)}
.a.app{box-shadow:0 26px 70px rgba(10,20,50,.45)}.a.bare{border-radius:0;box-shadow:none;filter:drop-shadow(0 18px 30px rgba(10,20,50,.35))}</style>
<canvas class="sea" data-sea="${sea}" data-hz=".82" data-hill=".1" data-sx=".78" data-sy=".62" data-seed="3"></canvas>
<div class="t"><h1>${title}</h1><p class="l">${line}</p></div><p class="d">${small}</p>
<img class="a ${art.round ? "" : art.bare ? "bare" : "app"}" src="${file(art.src)}">
<script>IntersectionObserver = function (f) { this.observe = function (t) { f([{ isIntersecting: true, target: t }]); }; };</script>
<script src="${file("src/site.js")}"></script>`; // paint at once, not when scrolled into view

const p = site.person;

// Capture the actual WebGL scene for link previews and the static fallback.
const flat = readFileSync(join(root, "docs/index.html"), "utf8").match(/<ol class="st"[\s\S]*?<\/ol>/)[0].replaceAll('src="/', `src="${file("")}/`);
const scene = (card) => `<!doctype html><html class="js"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,300..900&display=block">
<link rel="stylesheet" href="${file("src/site.css")}">
<style>
.stage{height:100vh;min-height:0;background:none}
.stage canvas{transition:none}
.st{position:absolute;top:2000px}
.hero-c{margin-left:64px;width:565px}
.hero h1{font-size:70px;letter-spacing:-.05em}
.hero-l{margin-top:18px;font-size:36px;letter-spacing:-.025em;line-height:1.18}
${card ? "" : ".stage::before,.hero-c{display:none}"}
</style>
<body class="home"><section class="hero"><div class="stage"><canvas class="sea" data-scene></canvas>
<div class="hero-c"><h1>${p.name}</h1><p class="hero-l">${p.title} at Quattr, an AI search platform</p></div></div></section>${flat}
<script>const media = window.matchMedia.bind(window); window.matchMedia = q => q.includes('reduced-motion') ? { matches: true, addEventListener() {} } : media(q)</script>
${["three","body","mahesh","places","scene"].map((f) => `<script src="${file(`src/${f}.js`)}"></script>`).join("")}`;
for (const [name,w,h] of [["village",1440,880],["village-phone",1080,1080]]) {
  const png = join(tmp, name + ".png");
  shoot(scene(false), png, w, h);
  if (statSync(png).size < 100_000) throw new Error("WebGL scene was not painted");
  sips("-s","format","jpeg","-s","formatOptions","65",png,"--out",join(root,`img/${name}.jpg`));
}
shareCard(scene(true), "og-home");
if (process.argv.includes("--home")) {
  rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

// The portrait's other sizes. sips crops from the centre.
const photo = join(root, p.photo.src);
copyFileSync(photo, join(root, "img/mahesh-1x1.jpg"));
sips("-c", "480", "640", photo, "--out", join(root, "img/mahesh-4x3.jpg"));
sips("-c", "360", "640", photo, "--out", join(root, "img/mahesh-16x9.jpg"));
sips("-Z", "128", photo, "--out", join(root, "img/mahesh-96.jpg"));

shareCard({ sea: "noon", title: "VortexFlow", line: "Your Mac windows, around<br>your pointer. A free window<br>switcher by Mahesh Auti.", small: "maheshauti.com/vortexflow", art: { src: "img/vortexflow/mark-512.png", bare: true } }, "og-vortexflow");
shareCard({ sea: "dusk", title: "Limbo", size: 132, line: "Which AI agent is waiting for you? One list for your Mac, by Mahesh Auti.", small: "maheshauti.com/limbo", art: { src: "img/products/limbo.svg" } }, "og-limbo");
shareCard({ sea: "noon", title: "Writing", size: 132, line: "Mahesh Auti on AI, evaluation and engineering judgment", small: "maheshauti.com/blog", art: { src: p.photo.src, round: true } }, "og-writing");

// Icons, all from img/icon.svg. The .ico is a small wrapper around the 48px PNG.
const svg = readFileSync(join(root, "img/icon.svg"), "utf8");
const icon = (s) => `<!doctype html><style>body{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${svg.replace('rx="8"', 'rx="0"')}`;
shoot(icon(180), join(root, "img/apple-touch-icon.png"), 180, 180);
shoot(icon(192), join(root, "img/icon-192.png"), 192, 192);
shoot(icon(48), join(root, "img/icon-48.png"), 48, 48);
const png = readFileSync(join(root, "img/icon-48.png"));
const ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico[6] = 48; ico[7] = 48;
ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(png.length, 14); ico.writeUInt32LE(22, 18);
writeFileSync(join(root, "img/favicon.ico"), Buffer.concat([ico, png]));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
