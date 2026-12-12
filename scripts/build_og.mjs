// Compose the link preview from the same letterforms and ASCII art as the page.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';

const name = execFileSync('python',['scripts/wordmark.py']);
const pine = await sharp('public/media/pine.webp').resize(560).png().toBuffer();
const lines = await sharp('public/media/contours.webp')
  .extract({width:1200,height:630,left:120,top:0})
  .linear([1,1,1,.32],[0,0,0,0]).png().toBuffer();

await sharp({create:{width:1200,height:630,channels:3,background:'#060a08'}})
  .composite([
    {input:lines, left:0, top:0},
    {input:name, left:83, top:178},
    {input:pine, left:576, top:96}
  ]).png({palette:true,colours:128,dither:0}).toFile('public/og.png');
