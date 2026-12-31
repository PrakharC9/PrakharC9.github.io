# prakharc9.github.io

Personal website of Prakhar Choudhary, built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

- Develop: `npm install`, then `npm run dev` (http://localhost:4321)
- Build: `npm run build` (output in `dist/`)
- U of T CS copy: `npm run build:cslab` builds the same site for https://www.cs.toronto.edu/~prakhar/ (output in `dist-cslab/`, settings in `astro.config.cslab.mjs`). It is served from the `/~prakhar/` subpath, so write internal links and media paths as `url('/media/…')` or `url('/work/…/')` from `src/lib/url.ts`, never as bare `/…` paths. Both builds name the GitHub Pages address as canonical.
- Content: project list in `src/data/work.ts`, home page in `src/pages/index.astro`, case studies in `src/pages/work/`
- Media: `public/media/`, regenerated from local project sources by `scripts/build_media.py` (ball catch, lift, BondLab, world-model predictions, ClutchCast)
- Diffusion-policy clips (`ddpm-side*.mp4`): a real evaluation episode re-rendered in high resolution by `scripts/hd_render/render_hd.py` (runs in the A2 assignment's WSL environment; only reads its checkpoint and saved initial state) and encoded by `scripts/hd_render/encode.py`; provenance in `scripts/hd_render/ep35-meta.json`
- Diagrams and case-study illustrations live in `src/components/Diagram.astro` and `src/components/Art.astro`.
- Home page videos play silently while in view. The robot-learning entry pairs a real diffusion-policy evaluation with a ball-catching simulation. The world-models entry pairs the Lift rollout with real and predicted frames.
- New visits open in dark mode. Explicit theme and work layout choices are stored locally. JetBrains Mono and Inter are self-hosted. The [interface icons](src/components/Glyph.astro) use a 16 × 16 grid.

## The artwork

The site takes inspiration from the 1990s Amiga and DOS demoscene and [Omarchy](https://omarchy.org/). Its green pine, moon and island are drawn on a 104 × 54 character grid. The static artwork works without JavaScript. Only the water moves. The still illustration remains in place when reduced motion is enabled or Canvas is unavailable.

- [Pine](src/demo/pine.js) — tapered branches split recursively into smaller sprays of needles. The [character set](src/demo/ascii.js) also draws the [contours](src/demo/contours.js) in the page margins.
- [Water](src/demo/water.js) — a Rule 90 cellular automaton evolves across eight lines below the island. The reflection updates eight times per second and pauses offscreen, in hidden tabs and behind dialogs. Tab past the social links to pause or resume it from the keyboard.
- Run `node scripts/landscape.mjs` to rebuild the light and dark pine, the repeating background and the [plain text drawing](public/media/pine.txt). The [artwork URLs](src/data/artwork.ts) include a content hash for cache invalidation.
- Run `node scripts/build_og.mjs` to regenerate the link preview from these files. [The lettering script](scripts/wordmark.py) reads the site’s JetBrains Mono font using Python with FontTools and Brotli. All generated assets are checked in. Ordinary builds only need the Node dependencies.
- [Terminal](src/demo/commands.js) — the footer prompt and backtick key open a small local command menu. Try `hint` or `gallery`. Tap a scene or press Escape to return to the same prompt. Command history stays in memory on the current page.
- [Landscape](src/demo/landscape.js) draws the island across a mountain lake. The distant pine and the homepage share the same [branches](src/demo/boughs.js). After 50 seconds the wind dies and the reflection stays still. Try `still` for an immediate reflection. The original open water is a separate scene under [lake](https://prakharc9.github.io/#gallery/lake). Links of the form `#gallery/lake` open visual scenes directly. Tap to return to the gallery. The scenes load only when opened.
- [Observatory](src/demo/stars.js) looks north over the island at Toronto midnight. Try `stars` or `stars still`. Reduced motion also skips the occasional meteor.
- [Quine](src/demo/quine.js) prints itself, poem included. Run it with Node to compare its output with the source.
- `poems` opens a small collection of [executable poems](src/demo/poems.js). The terrain recurses, the lake remembers a falling stone through Rule 90, and one poem erases itself. In reduced motion, each stays on a single readable frame.
- [Passage](src/demo/passage.js) is a self-contained 4K intro. Run `node scripts/passage.mjs` to rebuild the [offline edition](public/media/passage.html). The 4,096-byte budget includes the HTML, CSS, scene and synthesizer. In the gallery, use `4k` to watch, or `save` to keep the file.
- [Night Crossing](src/demo/music.js) is an original 48-second chiptune. The terminal’s `music` command plays it in a tracker. Closing the scene or hiding the tab stops playback.
- The header’s pixel notes start with Beethoven’s *Ode to Joy*, then Grieg’s *In the Hall of the Mountain King* and Mozart’s *Eine kleine Nachtmusik*. The research tree plays Beethoven, the plain-text pine plays Grieg, and the island plays Tchaikovsky’s *Swan Lake*. Music is opt-in and synthesised locally. No recordings or playback preferences are stored.

For background, see [Pilvari Pirtola’s introduction to the scene](https://mustekala.info/teemanumerot/demoscene-paris-art-scene-6-08/introduction-to-the-demoscene/), [Sanity’s *Arte* at Demozoo](https://demozoo.org/productions/5784/) and [Fabien Sanglard’s walkthrough of the effects in Future Crew’s *Second Reality*](https://fabiensanglard.net/second_reality/second_reality_parts.php).

### Music by the lake

In `landscape` and `still`, the small pair of notes plays [Scène](src/demo/swan-score.js), the opening movement of Tchaikovsky’s *Swan Lake* suite, Op. 20a. This chiptune uses Eduard Langer’s public-domain [four-hand piano score](https://imslp.org/wiki/Swan_Lake_(suite),_Op.20a_(Tchaikovsky,_Pyotr)#IMSLP105426), Moscow, P. Jurgenson, 1900, plate 25805a, pp. 2–7. The [player](src/demo/swan.js) gives the two players different pulse waves, reduces octave doublings and schedules one measure at a time. The original `lake` view stays quiet.

The [Mozart player](src/demo/mozart.js) plays the first movement of K. 525 once through all 137 measures, without repeating sections. Two violins and a viola use pulse waves, with a triangle wave for the cello. It schedules a bar at a time. The [shorter Grieg and Beethoven arrangements](src/demo/classics.js) use the [tracker](src/demo/chip.js).

The [note data](src/demo/kv525.js) comes from Mike Blackstock’s public-domain [Mutopia edition](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2230), based on Breitkopf & Härtel’s 1883 score. The converter realises trills and measured tremolos marked in the LilyPond parts. To regenerate the data, install `mido==1.3.3` and run `python scripts/kv525.py path/to/MozartWA-KV525-mids.zip` with the [Mutopia MIDI archive](https://www.mutopiaproject.org/ftp/MozartWA/KV525/MozartWA-KV525/MozartWA-KV525-mids.zip). Ordinary builds use the checked-in notes.

### The midnight sky

The scene uses Toronto’s civil midnight at 43.65° N, 79.38° W. The date rolls over at local noon, so both sides of a night show the same sky. The [calculation](src/demo/sidereal.js) applies precession and [mean sidereal time](https://aa.usno.navy.mil/faq/GAST) before projecting the stars onto a north-facing view. It uses the device clock without requesting location or contacting a sky service. The light along the galactic plane, meteor and terrain are illustrations. The chart omits planets, refraction and local observing conditions.

The [northern star data](src/demo/north.js) comes from David Nash’s [HYG v4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT). The original catalogue and this filtered, rounded subset are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). To regenerate it, run `python scripts/north.py path/to/hygdata_v41.csv`. The script selects northern stars through visual magnitude 5.6, converts right ascension to degrees and keeps a few names for the text description.

Run `node --test tests/stars.test.mjs` to check the date boundary, daylight saving changes and sample positions against [ERFA](https://github.com/liberfa/erfa/blob/master/src/atco13.c).
