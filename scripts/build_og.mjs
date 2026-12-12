// Render the same geometry and wordmark as the page into a 1200×630 preview.
import sharp from 'sharp';
import { letters } from '../src/demo/lettering.js';
import { createMesh } from '../src/demo/mesh.js';
import { createTerrain } from '../src/demo/terrain.js';

function lettering(shadow) {
  return letters.map(({path,x,y}) => {
    const ink = shadow || (y ? 'url(#green)' : 'url(#white)');
    return `<path d="${path}" fill="${ink}" transform="translate(${x} ${y})"/>`;
  }).join('');
}
const title = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="210" fill-rule="evenodd">
  <defs>
    <linearGradient id="white" x2="0" y2="1">
      <stop stop-color="#f4fff6"/>
      <stop offset=".66" stop-color="#e3ffea"/>
      <stop offset="1" stop-color="#bbf9cd"/>
    </linearGradient>
    <linearGradient id="green" x2="0" y2="1">
      <stop stop-color="#9dffb6"/>
      <stop offset=".6" stop-color="#51fa82"/>
      <stop offset="1" stop-color="#25ce63"/>
    </linearGradient>
  </defs>
  <g transform="translate(0 8) scale(4.3 4.85)">${lettering('#164b28')}</g>
  <g transform="translate(0 4) scale(4.3 4.85)">${lettering('#459c60')}</g>
  <g transform="scale(4.3 4.85)">${lettering()}</g>
</svg>`);
const raw = {width:480, height:480, channels:4};
const knot = sharp(createMesh(480)(0,0), {raw});
const glow = await knot.clone().blur(8).png().toBuffer();
const floor = createTerrain(1200,630)(0);
await sharp(floor,{raw:{width:1200,height:630,channels:4}})
  .composite([
    {input:title, left:84, top:166},
    {input:glow, left:613, top:32},
    {input:await knot.png().toBuffer(), left:613, top:32}
  ]).png({palette:true, colours:256, dither:.3}).toFile('public/og.png');
