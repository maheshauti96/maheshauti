# maheshauti.com

Personal site. Facts live in `content/site.mjs`. `npm run build` writes `docs/` for GitHub Pages.

## Build

```sh
npm run build
```

Nothing to install. The build checks its own output: wording that must never
appear, facts that must, broken local links and images, repeated ids and JSON-LD
that doesn't parse. If a check fails, `docs/` stays as it was.

`content/lastmod.json` keeps the date each page last changed, for the sitemap.
Build and commit on the day you publish, so the dates are right.

- `content/site.mjs`: every fact and sentence, including the four jobs in the
  Limbo section and what you answer to each.
- `scripts/render.mjs`: the pages. `scripts/spiral.mjs`: the spiral's arithmetic.
- `src/site.css`, `src/site.js`: one stylesheet and one script for all pages.
- `src/scene.js` draws the village and plays the career climb on request.
  The slider jumps to a job and pauses. `READ` sets how long each role stays on
  screen. The steps come from the career list on the page. The build combines
  this script with three more files:
  - `src/mahesh.js`: his bones, and the `KIT` list of what he wears and carries at
    each job. Add a line there when you add a job.
  - `src/places.js`: the city that turns into a village behind him.
  - `src/body.js`: his shape. `npm run avatar` sculpts it from the formulas in
    `scripts/avatar.mjs`, so don't edit it by hand.
- `src/sound.js`: the sound, made in the browser with no recordings. It loads only
  when a visitor turns the sound on.
- `src/three.js`: the parts of Three.js 0.188 that `scene.js` uses, bundled once
  with esbuild (MIT). To use another part, add it to the export list and bundle
  again. Only the home page loads it.
- `npm run images -- --home` redraws just the two village backgrounds and the
  home share card from the opening frame of the 3D scene. Run it after changes
  to the scene, then rebuild. The backgrounds appear while WebGL starts and
  stay visible if WebGL is unavailable. With reduced motion enabled at load,
  the browser skips downloading the 3D scripts.
- `npm run images`: redraws the share cards, the icons and the smaller portraits
  with headless Chrome. Run it after changing your title or photo, then run
  `npm run build` to copy the new images into `docs/`. Use a square
  photo, 640 by 640, with your face near the middle.
- `img/limbo/`: drawn by Limbo from its own sample sessions. The commands are in
  `content/site.mjs`.

When you update the X post, change the counts and the `counted` date together.

## Add a blog post

Add an entry to `writing` in `content/site.mjs`:

```js
{
  title: "Your article title",
  href: "https://www.linkedin.com/pulse/your-published-article",
  date: "2026-09-26", // Publication date, YYYY-MM-DD.
  dek: "A short summary of the article.",
},
```

Run `npm run build`. The `/blog/` page lists every entry, newest first, and the
homepage shows the three newest. Both update from this one list.
Article links open the original publication. Commit the generated `docs/`
changes when publishing through GitHub Pages.

## GitHub Pages

Repo settings, Pages:

1. Source: Deploy from a branch.
2. Branch: `main`, folder `/docs`.
3. Custom domain: `maheshauti.com`.
4. Turn on Enforce HTTPS after DNS settles.

`docs/CNAME` already contains `maheshauti.com`.

## Spaceship DNS

Keep the domain at Spaceship. Point it at GitHub Pages.

Apex `maheshauti.com`, A records (replace the parking IPs):

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

`www`, CNAME to `maheshauti96.github.io`.

Optional AAAA for IPv6, from GitHub's Pages docs:

- `2606:50c0:8000::153`
- `2606:50c0:8001::153`
- `2606:50c0:8002::153`
- `2606:50c0:8003::153`

Do not keep Spaceship parking A records next to these.
