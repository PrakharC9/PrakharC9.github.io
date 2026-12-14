// Build for the U of T CS web server: https://www.cs.toronto.edu/~prakhar/
//   npm run build:cslab   (output in dist-cslab/, copy its contents into ~/public_html)
// Everything else comes from astro.config.mjs, which stays the GitHub Pages build.
import config from './astro.config.mjs';

export default {
  ...config,
  site: 'https://www.cs.toronto.edu',
  base: '/~prakhar/',
  outDir: './dist-cslab',
  // A sitemap below /~prakhar/ is not discoverable by crawlers; GitHub Pages keeps the real one.
  integrations: [],
};
