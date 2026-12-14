// Links to this site's own pages and files. The GitHub Pages build is served from "/", the
// U of T CS copy from "/~prakhar/" (astro.config.cslab.mjs). Write every internal path as
// url('/media/clip.mp4') or url('/work/slug/') so both builds point at the right place.
// Astro already prefixes its own bundled files (_astro/...) and CSS url()s to public files.
// Project.astro, robot-learning.astro and world-models.astro inline this one line instead of importing it:
// the extra import changes the order of their style blocks in the GitHub Pages build.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (path: string) => base + path;
