# prakharc9.github.io

Personal website of Prakhar Choudhary, built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Develop: `npm install`, then `npm run dev` (http://localhost:4321)
- Build: `npm run build` (output in `dist/`)
- Content: project list in `src/data/work.ts`, home page in `src/pages/index.astro`, case studies in `src/pages/work/`
- Media: `public/media/`, regenerated from local project sources by `scripts/build_media.py` (ball catch, lift, BondLab, world-model predictions, ClutchCast)
- Diffusion-policy clips (`ddpm-side*.mp4`): a real evaluation episode re-rendered in high resolution by `scripts/hd_render/render_hd.py` (runs in the A2 assignment's WSL environment; only reads its checkpoint and saved initial state) and encoded by `scripts/hd_render/encode.py`; provenance in `scripts/hd_render/ep35-meta.json`
- Social preview: `python scripts/build_og.py` writes `public/og.png` in the site's own fonts
- Diagrams are hand-written SVG in `src/components/Diagram.astro`; illustrations in `src/components/Art.astro`
