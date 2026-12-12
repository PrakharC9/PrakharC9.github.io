// Generate the 1200×630 link preview from the same paths and geometry as the hero.
import sharp from 'sharp';
import { letters } from '../src/demo/lettering.js';
import { createRenderer } from '../src/demo/chrome.js';

const paths = letters.map(({path,x,y}) =>
  `<path d="${path}" transform="translate(${x} ${y})"/>`).join('');
const title = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="210" fill-rule="evenodd">
  <defs>
    <linearGradient id="type" x2="0" y2="1">
      <stop stop-color="#fff"/>
      <stop offset=".66" stop-color="#e7e3ff"/>
      <stop offset="1" stop-color="#b9afff"/>
    </linearGradient>
  </defs>
  <g transform="translate(0 8) scale(4.3 4.85)" fill="#29205e">${paths}</g>
  <g transform="translate(0 4) scale(4.3 4.85)" fill="#7161ba">${paths}</g>
  <g transform="scale(4.3 4.85)" fill="url(#type)">${paths}</g>
</svg>`);
const knot = await sharp(createRenderer(360)(0,0), {raw:{width:360,height:360,channels:4}})
  .resize(455,455,{kernel:'nearest'}).png().toBuffer();
await sharp('public/media/dusk.webp')
  .resize(1200,630,{fit:'fill',kernel:'nearest'})
  .composite([{input:title,left:84,top:177},{input:knot,left:627,top:34}])
  .png({palette:true, colours:256, dither:.3})
  .toFile('public/og.png');
