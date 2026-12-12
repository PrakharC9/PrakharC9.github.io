// Standalone 4K intro. Size is the entire uncompressed file on disk.
import { readFile, writeFile } from 'node:fs/promises';
import { transform } from 'esbuild';

const src=await readFile('src/demo/passage.js','utf8');
const {code}=await transform(src.replace('export function','function')+';passage(a,b)',{
  minify:true, format:'iife', target:'es2020'
});
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Passage</title><style>body{margin:0;overflow:hidden;background:#010807}canvas{width:100vw;height:100vh;height:100dvh;image-rendering:pixelated}button{position:fixed;right:1em;bottom:1em;background:none;border:none;color:#89ad99;font-size:22px}button[aria-pressed=true]{color:#fff}</style><canvas id=a></canvas><button id=b aria-label=Music aria-pressed=false>♫</button><script>${code}</script>`;
const bytes=Buffer.byteLength(html);
console.log('Passage',bytes,'bytes');
if(bytes>4096) throw Error('Over 4K');
await writeFile('public/media/passage.html',html);
