// Still frames for first paint, no-JS visits and the link preview.
import sharp from 'sharp';
import { createMesh } from '../src/demo/mesh.js';
import { createTerrain } from '../src/demo/terrain.js';

async function still(name, data, width, height) {
  await sharp(data,{raw:{width,height,channels:4}})
    .webp({ lossless:true }).toFile('public/media/'+name+'.webp');
}
await still('field',createTerrain(1440,640)(0),1440,640);
await still('knot',createMesh(480)(0,0),480,480);
