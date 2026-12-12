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

## The artwork

The site takes inspiration from the 1990s Amiga and DOS demoscene and [Omarchy](https://omarchy.org/). Its green pine, moon and island are drawn on a 104 × 54 character grid. The static artwork works without JavaScript. The only motion in the opening illustration is a short ripple on the water, omitted for readers who prefer reduced motion.

- [Pine](src/demo/pine.js) — tapered branches split recursively into smaller sprays of needles. A Rule 90 cellular automaton generates the ripple. The [character set](src/demo/ascii.js) also draws the [contours](src/demo/contours.js) in the page margins.
- Run `node scripts/landscape.mjs` to rebuild the light and dark pine, the ripple strip, the repeating background and the [plain text drawing](public/media/pine.txt).
- Run `node scripts/build_og.mjs` to regenerate the link preview from these files. [The lettering script](scripts/wordmark.py) reads the site’s Instrument Serif font using Python with FontTools. All generated assets are checked in. Ordinary builds only need the Node dependencies.
- [Terminal](src/demo/commands.js) — the footer prompt and backtick key open a small local command menu. Try `hint` or `gallery`. Commands and their history stay in memory on the current page.

For background, see [Pilvari Pirtola’s introduction to the scene](https://mustekala.info/teemanumerot/demoscene-paris-art-scene-6-08/introduction-to-the-demoscene/), [Sanity’s *Arte* at Demozoo](https://demozoo.org/productions/5784/) and [Fabien Sanglard’s walkthrough of the effects in Future Crew’s *Second Reality*](https://fabiensanglard.net/second_reality/second_reality_parts.php).
