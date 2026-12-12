import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { contours } from '../src/demo/contours.js';
import { pine, wake } from '../src/demo/pine.js';

function colors(stops) {
  return stops.map(rgb=>[...Buffer.from(rgb,'hex'),255]);
}

const lines=contours();
await sharp(lines.data,{raw:lines.raw}).webp({lossless:true}).toFile('public/media/contours.webp');

const water=wake();
await sharp(water.data,{raw:water.raw}).webp({lossless:true}).toFile('public/media/wake.webp');

const scene=pine();
await writeFile('public/media/pine.txt', scene.text().trimEnd()+'\n');
for (const [name,palette] of [
  ['pine', ['0c1c15','123026','1c4734','256049','327657','358b62','45a575',
    '5bbc84','76ce92','90dfa1','aff0b6','c8faca','ddffde','ecfff0']],
  ['pine-day', ['d1dfd4','b6cebd','98bda5','7fa68f','66987d','578869','41765a',
    '306b4a','225b3e','124e36','08432a','0b3628','0b261b','051e14']]
]) {
  const {data,raw} = scene.raster(colors(palette));
  await sharp(data,{raw}).resize({width:raw.width*2,kernel:'nearest'}).webp({lossless:true}).toFile('public/media/'+name+'.webp');
}
