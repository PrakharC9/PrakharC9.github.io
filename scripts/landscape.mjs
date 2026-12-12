// Pixel backdrop for the home demo. Run with node scripts/landscape.mjs.
// Work at the display's logical resolution so a ripple is a single row.
import sharp from 'sharp';
import { createRenderer } from '../src/demo/chrome.js';

const width = 960, height = 416, horizon = 308;
let seed = 100;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const values = Float32Array.from({length: 65536}, random);
const clamp = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t)));
const falloff = (v, size) => Math.exp(-(v * v) / (size * size));
function ramp(colors, n) {
  const u = clamp(n) * (colors.length - 1);
  const i = Math.min(Math.floor(u), colors.length - 2);
  return blend(colors[i], colors[i+1], u-i);
}
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const tx = x - i, ty = y - j;
  const k = (i + j * 347);
  return lerp(lerp(values[k&65535], values[k+1&65535], tx),
              lerp(values[k+347&65535], values[k+348&65535], tx), ty);
}
function detail(x, y, layers = 6) {
  let v = 0, a = 1;
  for (let i = 0; i < layers; ++i) {
    v += (noise(x, y) - .5) * a;
    x = 2.09*x + 17;
    y = 2.03*y + 31;
    a *= .55;
  }
  return v;
}
const pixels = Buffer.alloc(width * height * 3);
function point(x, y, color, opacity = 1) {
  if (x<0 || x>=width || y<0 || y>=height) return;
  const p = 3 * (x + y * width);
  for (let i = 0; i < 3; i++) pixels[p+i] = Math.round(lerp(pixels[p+i], color[i], clamp(opacity)));
}
const sky = [
  [9,8,24], [13,12,37], [19,17,57], [34,28,89], [70,52,149],
  [130,82,196], [225,127,200], [255,185,152], [255,211,166]
];
const fog = [[5,6,19],[10,9,32],[30,21,69],[107,53,137],[219,100,182],[255,169,161]];
for (let y = 0; y < horizon; y++) {
  for (let x = 0; x < width; x++) {
    const u = (x - 700)/width, t = y/horizon;
    const dusk = falloff(u, .31);
    const grain = (random()-.5)*.013 + .005 * ((x^y)&1);
    const level = t**1.6 * (.48 + .57*dusk);
    let color = ramp(sky, level + grain);
    // Wispy high clouds and increasingly narrow horizontal bands near the water.
    const high = detail(x/136, y/39 + x/200) * .21;
    const cloud = detail(x/109 + 45, y/18 + high*1.6);
    const mist = clamp(.34 + high + cloud*.85);
    const profile = (.7 + .22*noise(x/160,8)) - t;
    const edge = clamp((cloud+.3) * 5) * clamp(1.6 - 10*Math.abs(profile)) * dusk;
    color = blend(color, ramp(fog, level+.17), mist*falloff(t-.62,.24)*.88);
    const nebula = detail(x/95+high, y/49+x/125+high);
    const band = falloff(y+x*.42-432,49)*dusk;
    color = blend(color, [117,89,230], clamp(nebula*.8+.24)*band*.32);
    color = blend(color, ramp(fog, level-.075), edge*.45);
    color = blend(color, [255,174,192], edge * clamp(1-Math.abs(cloud+.19)*14) * .6);
    const streak = detail(x/88,y/3,4);
    if (streak>.26) color = blend(color, [255,168,195], (streak-.23)*.86*falloff(t-.83,.12)*dusk);
    point(x, y, color);
  }
}

// Sparse white, lavender and peach stars. Brighter stars get diffraction spikes.
for (let i = 0; i < 1080; i++) {
  const x = Math.floor(random()*width), y = Math.floor(random()*264);
  const c = random()<.45 ? [147,151,255] : random()<.75 ? [242,224,255] : [255,182,148];
  const a = (random()**3 * .88 + .12) * clamp(1.6 - y/172);
  point(x,y,c,a);
  if (a > .96 && random()<.7) {
    for (let d = -3; d <= 3; d++) {
      point(x+d,y,c,1-Math.abs(d)*.4);
      point(x,y+d,c,1-Math.abs(d)*.3);
    }
    point(x,y,[255,255,255]);
  }
}
for (const [x,y] of [[51,92],[218,34],[404,100],[547,57],[825,82],[906,158],[638,211],[506,174]]) {
  for (let d=-4; d<=4; d++) {
    point(x+d,y,[235,214,255],1-Math.abs(d)*.34);
    point(x,y+d,[216,201,255],1-Math.abs(d)*.23);
  }
}
const daylight = x => falloff(x - 710, 200);
const profiles = [
  [37,51,37,40,33,42,44,60,27,31,17,31,38,16,14,24,32,24,44,48,37],
  [45,72,59,47,52,38,52,34,51,46,58,26,36,20,13,11,29,55,35,86,65],
  [74,48,64,76,51,61,28,62,22,33,19,14,5,-8,-10,-5,7,15,49,62,85],
  [52,55,28,32,41,19,39,37,45,23,15,10,-9,-10,-18,-5,-6,4,16,44,55]
];
// Render distant ridges first, then successively darker slopes. Breaking each
// ridge into facets along its fall line gives the peaks their pixel highlights.
const palettes = [
  [[85,56,163],[152,92,209],[222,121,205],[255,173,184]],
  [[44,31,115],[89,63,172],[156,95,213],[248,138,201]],
  [[19,16,65],[43,36,112],[95,68,179],[191,100,201]],
  [[10,9,36],[25,21,72],[46,39,112],[107,72,172]]
];
profiles.forEach((profile, layer) => {
  function ridge(x) {
    const u = clamp(x/width)*20;
    const a = Math.min(19, Math.floor(u));
    const base = lerp(profile[a],profile[a+1],u-a);
    return base + (detail(x/42, layer*24.5+5.7)*22 + detail(x/8,layer*4.75)*5)*clamp((base+4)/30);
  }
  for (let x=0; x<width; x++) {
    const peak = Math.round(ridge(x));
    const illum = x<710 ? 1 : -1;
    const exposure = .24+.76*daylight(x);
    for (let z=peak; z>0; z--) {
      const s = (peak-z);
      const contour = x + illum*s*.57 + detail(x/18,z/19)*7;
      const slope = (ridge(contour-illum*2)-ridge(contour+illum*2))*.16;
      const shine = clamp(.35+slope + detail((x+z*illum*.74)/11,z/25,4)*.6);
      const n = shine**1.7 * Math.exp(-s/23)*.94 + (1-z/100)*.08;
      const c = ramp(palettes[layer], Math.round(9*n)/9);
      const col = blend([9,9,35], c, exposure);
      const haze = Math.exp(-z/14)*(.28-layer*.05);
      point(x,horizon-z,blend(col, [230,125,205],haze*exposure));
    }
  }
});

for (let y=horizon; y<height; y++) {
  const z = y-horizon, t = z/(height-horizon);
  const wave = (random() - .5) * (.5 + t);
  for (let x=0; x<width; x++) {
    const ripple = detail(x/(11+55*t), y*.93, 4);
    const sx = Math.floor((width+x + wave*24 + ripple*27) % width);
    const sy = horizon-1-Math.floor((z+.4) * (1.5 + ripple*1.27 + wave*.6));
    const i = (sx+sy*width)*3;
    const light = daylight(x);
    const reflected = [pixels[i], pixels[i+1], pixels[i+2]];
    const c = blend([18,16,56], reflected, clamp(.88-t*.95 + ripple*.32));
    const glint = clamp((ripple+wave*.2-.17)*1.55)*(.35+.6*falloff(x-699,100))*(1-t);
    point(x, y, blend(c, [255,170,221], glint*light));
  }
}

// Broken near shore and pine forest.
for (let j=0; j<3; j++) {
  const terrain = x => (j===0 ? 186-.29*x : j===1 ? 168-.58*x : 125-.19*x) +
    23*detail(x/116,j*9.6) + detail(x/12,13+j)*4;
  const tree = j===0 ? [14,12,46] : j===1 ? [7,7,24] : [6,6,19];
  for (let x=0; x<width; x++) {
    const h = Math.round(terrain(j===1 ? width-x : x));
    const base = Math.floor(horizon+6+j*21 + 11*detail(x/65,9*j) + random()*2);
    if (h<416-base) continue;
    const ground = height-h;
    for (let y=ground; y<=base;y++) point(x,y,tree);
    for (let y=base+1; y<Math.min(height,base+38);y++) {
      point(x,y,tree,(1-(y-base)/38) * clamp((base-ground)/30) * (.65+noise(x/10,y)*.53));
    }
    const size = Math.floor((random()**2*.62+.08)*Math.min(80,base-ground) * (j===2?2:.72));
    for (let y=0;y<size;y++) {
      const b = Math.floor((size-y)*(.035+random()*.132));
      for (let dx=-b;dx<=b;dx++) point(x+dx,ground-y,tree);
    }
  }
}

for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
  // Keep the left sky quiet behind the type and taper to the page at the foot.
  point(x,y,[7,7,21],.85*falloff(x-215,232)*falloff(y-216,126));
  point(x,y,[8,8,19],clamp((y-329)/86)**1.45);
  // Quantize the palette more tightly in the dark end of the sky.
  for (let c=0; c<3; c++) {
    const i = (y*width+x)*3+c, step=pixels[i]<47?2:4;
    pixels[i]=Math.min(255,Math.round(pixels[i]/step)*step);
  }
}
await sharp(pixels,{raw:{width,height,channels:3}}).webp({lossless:true}).toFile('public/media/dusk.webp');
await sharp(createRenderer(280)(0,0), {raw:{width:280,height:280,channels:4}})
  .webp({lossless:true}).toFile('public/media/knot.webp');
