# prakharc9.github.io

Personal website of Prakhar Choudhary, built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Develop: `npm install`, then `npm run dev` (http://localhost:4321)
- Build: `npm run build` (output in `dist/`)
- Content: project list in `src/data/work.ts`, home page in `src/pages/index.astro`, case studies in `src/pages/work/`
- Media: `public/media/`, regenerated from local project sources by `scripts/build_media.py` (ball catch, lift, BondLab, world-model predictions, ClutchCast)
- Diffusion-policy clips (`ddpm-side*.mp4`): a real evaluation episode re-rendered in high resolution by `scripts/hd_render/render_hd.py` (runs in the A2 assignment's WSL environment; only reads its checkpoint and saved initial state) and encoded by `scripts/hd_render/encode.py`; provenance in `scripts/hd_render/ep35-meta.json`
- Diagrams and case-study illustrations live in `src/components/Diagram.astro` and `src/components/Art.astro`.
- Project covers are SVG illustrations generated at build time by `src/pages/media/[cover].svg.ts`. The play buttons switch to recorded simulations.

## The demo

The opening scene takes inspiration from the 1990s Amiga and DOS demoscene. Use the previous and next buttons or the arrow keys with a player control focused. Expand the demo to see the landscape on its own. Music is opt-in, and the animation starts paused when the browser requests reduced motion.

- [Rendering](src/demo/chrome.js) — a 280 × 280 software rasterizer draws a trefoil knot, a chain of vector balls or a gyroscope. It looks up reflections in a procedural sphere map and dithers the result. [The player](src/demo/player.js) reflects individual scanlines into the lake.
- [Sound](src/demo/music.js) — a short original score generated with Web Audio. The bass, chords and melody repeat over four patterns. The audio clock modulates the rotation speed.
- [Scenery](scripts/landscape.mjs) — run `node scripts/landscape.mjs` to regenerate the mountain lake and still frame. Both are checked in, so ordinary builds need no art generation step.
- [Social preview](scripts/build_og.mjs) — run `node scripts/build_og.mjs` to rebuild `public/og.png` with the same [lettering](src/demo/lettering.js) and renderer. The original `python scripts/build_og.py` command also works.

For background, see [Pilvari Pirtola’s introduction to the scene](https://mustekala.info/teemanumerot/demoscene-paris-art-scene-6-08/introduction-to-the-demoscene/), [Sanity’s *Arte* at Demozoo](https://demozoo.org/productions/5784/) and [Fabien Sanglard’s walkthrough of the effects in Future Crew’s *Second Reality*](https://fabiensanglard.net/second_reality/second_reality_parts.php).
