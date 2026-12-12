import { randomSource } from './ascii.js';
import { island } from './island.js';
import { stars } from './north.js';
import { horizon, midnight } from './sidereal.js';

const { sin, min, max, round, floor, exp, PI } = Math;
const tint = Array.from({length:64}, (_,i) => {
  const v = i/63;
  return `rgb(${round(1+201*v*v)},${round(5+250*v)},${round(5+190*v)})`;
});
const ink = n => tint[min(63,max(0,round(n)))];

// Soft grain for the galactic plane and distant hills. The grain places
// no stars. Each point of light comes from the catalogue.
function texture(random) {
  const grid = Float32Array.from({length:16384},random);
  return (x,y) => {
    const i = floor(x), j = floor(y), a = x-i, b = y-j;
    const n = (i+j*128)&16383;
    return (1-b)*((1-a)*grid[n]+a*grid[(n+1)&16383])
             + b*((1-a)*grid[(n+128)&16383]+a*grid[(n+129)&16383]);
  };
}

// Stereographic projection looking north. The horizon stays straight and
// the shapes of small groups of stars survive out to the edge of the field.
function chart(ctx,w,shore,local,noise,random) {
  const scale = max(shore/Math.tan(36*PI/180), w/2);
  const pole = local(192.85948,27.12825); // ICRS north galactic pole
  const image = ctx.createImageData(w,shore);
  const pixels = image.data;
  let k = 0;
  for (let y=0;y<shore;y++) {
    const v = (shore-y)/scale;
    const mist = exp(-6*(1-y/shore));
    for (let x=0;x<w;x++) {
      const u = (x-w/2)/scale;
      // Inverse projection dotted with the pole gives sin(galactic latitude).
      const r2 = u*u+v*v;
      const b = (2*u*pole.east + (1-r2)*pole.north + 2*v*pole.up)/(1+r2);
      const dust = noise(x/42,y/29)*.52 + noise(x/15,y/10)*.31 + noise(x/4,y/4)*.17;
      const lane = b + .32*(dust-.5);
      const glow = exp(-29*b*b)*(.26 + 4.8*dust*dust*dust) * (1-.79*exp(-450*lane*lane));
      const light = (.59 + .56*random())*glow + mist*(1.4+1.6*dust);
      pixels[k++] = 1 + 6*light;
      pixels[k++] = 6 + 25*light + random()*2;
      pixels[k++] = 6 + 19*light;
      pixels[k++] = 255;
    }
  }
  ctx.putImageData(image,0,0);
  const landmarks = [];
  for (const [ra,dec,mag,name] of stars) {
    const {east,north,up} = local(ra,dec);
    if (up<=0 || north<=-1) continue;
    const x = round(w/2 + scale*east/(1+north));
    const y = round(shore - scale*up/(1+north));
    if (x<0 || x>=w || y<0 || y>=shore) continue;
    const light = (20+14*(5.6-mag))*min(1,up*4);
    if (mag<=3.5) {
      const arm = name==='Polaris' ? 4 : mag<=1.5 ? 3 : mag<=2.5 ? 2 : 1;
      const r = arm*4;
      const halo = ctx.createRadialGradient(x+.5,y+.5,0,x+.5,y+.5,r);
      halo.addColorStop(0,'rgba(131,255,173,.26)');
      halo.addColorStop(.35,'rgba(69,221,143,.05)');
      halo.addColorStop(1,'rgba(40,210,153,0)');
      ctx.fillStyle=halo;
      ctx.fillRect(x-r,y-r,2*r+1,2*r+1);
      for (let j=arm;j>0;j--) {
        ctx.fillStyle=ink(light*(.95-.69*j/(arm+.5)));
        ctx.fillRect(x-j,y,2*j+1,1);
        ctx.fillRect(x,y-j,1,2*j+1);
      }
    }
    ctx.fillStyle=ink(light);
    ctx.fillRect(x,y,1,1);
    if (name) landmarks.push({name,x,y,up});
  }
  return landmarks;
}

// In this view the pine stands due north, underneath Polaris. Each distant
// ridge is painted over the stars so its silhouette masks the low sky.
function banks(ctx,w,h,shore,noise,random) {
  const skyline = new Uint16Array(w).fill(shore);
  function fir(x,y,height) {
    for (let j=0;j<height;j++) {
      const side = floor(j*(.09+.145*random()));
      const row = y-height+j;
      ctx.fillRect(x-side,row,side*2+1,1);
      for (let i=max(0,x-side);i<=min(x+side,w-1);i++) skyline[i]=min(skyline[i],row);
    }
  }
  for (let layer=0;layer<4;layer++) {
    let last = shore;
    for (let x=0;x<w;x++) {
      const u = x/w;
      const edge = Math.abs(2*u-1);
      let folds = 0;
      for (let i=1;i<=64;i*=2) folds += Math.abs(noise(6*i*u,17*layer+1)-.5)/i;
      const foothill = (.058+.23*edge**2) * (.12+folds);
      const height = h*((.073-layer*.024) + foothill*(1-.15*layer));
      const y = floor(shore-height);
      skyline[x] = min(y,skyline[x]);
      const light = 10 - 3*layer + (1-edge)*5;
      ctx.fillStyle=ink(light);
      ctx.fillRect(x,y,1,shore-y);
      // Thin lit facets of stone on the side facing the valley.
      const face = min(1,max(0,.24+(last-y)*(u<.5 ? -.46 : .46)));
      last = y;
      if (layer<2) {
        const depth = floor(height*(.55+random()*.45));
        for (let j=0;j<depth;j+=2) {
          const seam = x+(y+j)*(.5-u)*.7;
          const rock = noise(seam/2,j/9)*noise(x/9,(y+j)/13);
          ctx.fillStyle=ink(light+(1-j/depth)*(2+rock*18+face*exp(-j/9)*9)/(layer+1));
          ctx.fillRect(x,y+j,1,2);
        }
      }
      if (layer<2 || random()>.32) continue;
      fir(x,y,floor((.004+.055*edge**2)*h*(.28+random()**3)));
    }
  }
  const mist = ctx.createRadialGradient(w/2,shore,0,w/2,shore,min(h*.4,w*.48));
  mist.addColorStop(0,'rgba(66,180,126,.42)');
  mist.addColorStop(1,'rgba(66,180,126,0)');
  ctx.fillStyle=mist;
  ctx.fillRect(0,0,w,shore);
  // The near banks frame the island. Leave a break in the firs for the cabin.
  for (let x=0;x<w;x++) {
    const bank = max(.215-x/w,x/w-.738);
    if (bank<0) continue;
    const y = shore-floor(h*bank*bank*(1.32+noise(x/28,72)*.5));
    ctx.fillStyle=ink(1+noise(x/18,71));
    ctx.fillRect(x,y,1,shore-y);
    if (random()<.51 || Math.abs(x/w-.826)<.029) continue;
    fir(x,y,floor(h*bank*(.08+.46*random()**3)));
  }
  const x = floor(.826*w), s = max(1,round(h/450));
  const ground = shore-floor(.009*h);
  ctx.fillStyle=ink(1);
  ctx.fillRect(x-5*s,ground-5*s,11*s,5*s);
  for(let i=0;i<4;i++) ctx.fillRect(x-(3+i)*s,ground-(9-i)*s,(7+2*i)*s,s);
  ctx.fillStyle='#e7d796';
  ctx.fillRect(x,ground-4*s,s*2,s*2);
  return skyline;
}

function reflection(ctx,sky,random) {
  const {width:w,height:h} = ctx.canvas;
  const shore = sky.height;
  const pine = island(w,h*.77,ink);
  const base = floor(.796*h), left = floor((w-pine.width)/2);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sky,0,0);
  ctx.fillStyle=ink(0);
  ctx.fillRect(0,shore,w,h-shore);
  for (let y=shore;y<h;y++) {
    const d = (y-shore)/(h-shore);
    const ripple = floor((random()-.5)*d*5+.5);
    ctx.globalAlpha = .71-.28*d;
    ctx.drawImage(sky,0,shore-1-(y-shore),w,1,ripple,y,w,1);
    const j = y-base;
    if (j>=0 && j<pine.height) {
      ctx.globalAlpha=1;
      ctx.drawImage(pine,0,pine.height-1-j,pine.width,1,left+ripple,y,pine.width,1);
    }
  }
  ctx.globalAlpha=1;
  ctx.drawImage(pine,left,base-pine.height);
}

function describe(time,local,points=[],skyline,w) {
  const date = new Date(time).toUTCString().slice(5,16);
  const polaris = local(...stars.find(s=>s[3]==='Polaris'));
  const altitude = round(Math.asin(polaris.up)*180/PI);
  const lines = [date + '. Polaris stands ' + altitude + ' degrees above the horizon. A lone pine is mirrored in the lake below.'];
  const visible = points.filter(p=>p.name!=='Polaris' && p.y<skyline[p.x]-6).reverse();
  for (const side of ['left','right']) {
    const star = visible.find(p=>(p.x<w/2)===(side==='left'));
    if (star) lines.push(star.name+' shines to the '+side+'.');
  }
  return lines.join(' ');
}

// The picture rests between meteors. A short trail is the only animation,
// and it touches just a small patch of sky for a little over a second.
function meteor(ctx,sky,signal) {
  if (!window.matchMedia || !window.requestAnimationFrame) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!motion.addEventListener) return;
  const {width:w,height:h} = ctx.canvas;
  let wake, frame, restore;
  function clear() {
    clearTimeout(wake);
    cancelAnimationFrame(frame);
    restore?.();
    restore = undefined;
  }
  function schedule() {
    clear();
    if (!motion.matches && !document.hidden) wake = setTimeout(pass, 30000 + Math.random()*90000);
  }
  function pass() {
    const side = Math.random()<.5 ? 1 : -1;
    const x = floor(w*(.25+Math.random()*.5)), y = floor(h*(.06+Math.random()*.18));
    const length = floor(min(w*.18,h*.24)), drop = floor(length*(.38+Math.random()*.4));
    const left = side===1 ? x : x-length;
    restore = () => ctx.drawImage(sky,left,y,length+1,drop+1,left,y,length+1,drop+1);
    const start = performance.now();
    function draw(now) {
      const t = (now-start)/1150;
      if (t>=1) { schedule(); return; }
      restore();
      for (let j=0;j<length*.29;j++) {
        const p = t-j/length;
        if (p<0) break;
        ctx.globalAlpha=sin(PI*t)*(1-j/(length*.29))**2;
        ctx.fillStyle=ink(53);
        ctx.fillRect(x+side*round(length*p),y+round(drop*p),1,1);
      }
      ctx.globalAlpha=1;
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange',schedule,{signal});
  motion.addEventListener('change',schedule,{signal});
  signal.addEventListener('abort',clear,{once:true});
  schedule();
}

export function observatory(scene,still,signal) {
  const time = midnight(Date.now());
  const local = horizon(time);
  const canvas = scene.querySelector('canvas');
  const note = scene.querySelector('#sky-note');
  let timers, resize;
  function paint() {
    if (!scene.open || !canvas.clientWidth || !canvas.clientHeight) return;
    timers?.abort();
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error();
      const scale = min(1,960/canvas.clientWidth,620/canvas.clientHeight);
      const w = canvas.width = round(canvas.clientWidth*scale);
      const h = canvas.height = round(canvas.clientHeight*scale);
      const sky = document.createElement('canvas');
      sky.width=w;
      const shore = sky.height = floor(.735*h);
      const pen = sky.getContext('2d');
      const random = randomSource(1994);
      const noise = texture(random);
      const points = chart(pen,w,shore,local,noise,random);
      const skyline = banks(pen,w,h,shore,noise,random);
      reflection(ctx,sky,random);
      const description = describe(time,local,points,skyline,w);
      if (description!==note.textContent) note.textContent=description;
      if (!still) {
        timers = new AbortController();
        meteor(ctx,sky,timers.signal);
      }
    } catch {
      // Canvas may be unavailable or memory-constrained. Use the same
      // observation as the screen reader, without leaving an empty dialog.
      note.textContent = describe(time,local);
      note.classList.remove('sr-only');
      canvas.hidden=true;
    }
  }
  paint();
  window.addEventListener('resize',()=>{
    clearTimeout(resize);
    resize = setTimeout(paint,120);
  },{signal});
  return () => {
    timers?.abort();
    clearTimeout(resize);
    note.textContent='';
    note.classList.add('sr-only');
    canvas.hidden=false;
    canvas.width=canvas.height=1;
  };
}
