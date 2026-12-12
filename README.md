# prakharc9.github.io

Personal website of Prakhar Choudhary, built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Develop: `npm install`, then `npm run dev` (http://localhost:4321)
- Build: `npm run build` (output in `dist/`)
- Content: project list in `src/data/work.ts`, home page in `src/pages/index.astro`, case studies in `src/pages/work/`
- Media: `public/media/`, regenerated from local project sources by `scripts/build_media.py` (ball catch, lift, BondLab, world-model predictions, ClutchCast)
- Diffusion-policy clips (`ddpm-side*.mp4`): a real evaluation episode re-rendered in high resolution by `scripts/hd_render/render_hd.py` (runs in the A2 assignment's WSL environment; only reads its checkpoint and saved initial state) and encoded by `scripts/hd_render/encode.py`; provenance in `scripts/hd_render/ep35-meta.json`
- Diagrams and case-study illustrations live in `src/components/Diagram.astro` and `src/components/Art.astro`.
- Home page videos play silently while in view. The robot-learning entry pairs a real diffusion-policy evaluation with a ball-catching simulation. The world-models entry pairs the Lift rollout with real and predicted frames.
- The terminal’s gallery keeps four older project illustrations. Astro builds the SVGs from `src/pages/media/[cover].svg.ts`.

## The demo

The opening scene takes inspiration from the 1990s Amiga and DOS demoscene. Move the pointer to tilt the wireframe, or tap it to freeze and resume the scene. Music is opt-in. The scene and videos start paused when the browser requests reduced motion.

- [Wireframes](src/demo/mesh.js) — four surfaces share 9,600 vertices. The [animation loop](src/demo/player.js) picks a different surface at random intervals. The points scatter and reassemble as the shape changes. Rendering stops when the scene leaves the viewport.
- [Landscape](src/demo/terrain.js) — a perspective grid and streams of hand-drawn hexadecimal digits share a pixel buffer.
- [Sound](src/demo/music.js) — a short original score generated with Web Audio. The bass, chords and melody repeat over four patterns. The audio clock modulates the rotation speed.
- [Terminal](src/demo/commands.js) — the footer prompt and backtick key open a small local command menu. Try `hint`. Commands and their history stay in memory on the current page.
- [Still frames](scripts/landscape.mjs) — run `node scripts/landscape.mjs` to regenerate the landscape and knot for the first paint and for browsers without JavaScript.
- [Social preview](scripts/build_og.mjs) — run `node scripts/build_og.mjs` to rebuild `public/og.png` with the same [lettering](src/demo/lettering.js) and renderer. The original `python scripts/build_og.py` command also works.

For background, see [Pilvari Pirtola’s introduction to the scene](https://mustekala.info/teemanumerot/demoscene-paris-art-scene-6-08/introduction-to-the-demoscene/), [Sanity’s *Arte* at Demozoo](https://demozoo.org/productions/5784/) and [Fabien Sanglard’s walkthrough of the effects in Future Crew’s *Second Reality*](https://fabiensanglard.net/second_reality/second_reality_parts.php).
