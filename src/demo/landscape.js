import { island } from './island.js';
import { night } from './night.js';
import { randomSource } from './ascii.js';

// A second view of the lake. Build the sky and ridges once, from the
// horizon towards the viewer. Only the reflection needs another pass.
export function landscape(canvas, ctx, view='landscape', makeFrame, crossing=false) {
  const random = randomSource(1994);
  const {abs, min, max, floor, sin, cos, exp} = Math;
  const scale = min(1, 880/innerWidth, 560/innerHeight);
  const w = canvas.width = Math.round(innerWidth*scale);
  const h = canvas.height = Math.round(innerHeight*scale);
  const shore = floor(h*.68), moon = floor(w*.63);
  const frame=makeFrame?.(w,h);
  const sky = document.createElement('canvas');
  sky.width = w;
  sky.height = shore;
  const pen = sky.getContext('2d');
  const values = Float32Array.from({length:65536},random);
  function noise(x,y) {
    const a = floor(x), b = floor(y);
    const p = (b*256+a)&65535;
    const u = x-a, v = y-b;
    return (1-v)*(values[p]*(1-u)+values[(p+1)&65535]*u)
         + v*(values[(p+256)&65535]*(1-u)+values[(p+257)&65535]*u);
  }
  // A short ramp leaves bands of the same ink in the moon and on the snow.
  const ramp = Array.from({length:64},(_,i)=>{
    const t = min(1,i/60);
    return 'rgb('+floor(194*t*t)+','+floor(6+247*t)+','+floor(6+184*t)+')';
  });
  const ink = light => ramp[min(63,max(0,floor(light)))];
  const radius = min(w,h)*.064, cy = h*(frame ? .35 : .255);
  for (let y=0;y<shore;y++) for (let x=0;x<w;x++) {
    const dx = (x-moon)/h, dy = (y-cy)/h;
    const r = Math.hypot(dx,dy);
    const cloud = noise(x/62,y/27)+.55*noise(x/19,y/14)+.32*noise(x/8,y/5);
    const band = exp(-16*abs(dy+.49*dx-.18+.15*cloud));
    const glow = 20*exp(-3.8*Math.hypot(dx,dy-.39));
    let light = (1.1+glow+5*exp(-r*11)+10*band*cloud)*(cloud*.39+.62);
    if (r*h < radius) {
      if (Math.hypot(dx*h+radius*.43,dy*h+radius*.27)>radius*1.09) light=59-random()*6;
    } else if (random() < .003+.022*band) {
      light += random()**3*42;
    }
    pen.fillStyle = ink(light+random()*.85);
    pen.fillRect(x,y,1,1);
  }
  // Ridged fractal noise over successive depth slices. Compare adjacent
  // samples for the slopes which face the moon.
  function ridge(x,z) {
    let height=0;
    for (let k=1;k<=32;k*=2) height += (1-abs(2*noise(k*x,k*z)-1))/k;
    return height;
  }
  for (let layer=0;layer<3;layer++) {
    for (let z=0;z<56;z++) {
      let last=0;
      for (let x=0;x<w;x++) {
        const u = (x-moon)/w;
        const dist = min(1,abs(u)*3);
        const f = ridge(4*x/w+layer*13, 6+layer*16+z*.005);
        const altitude = (.029+dist*.13)*f*(1-layer*.14);
        const y = floor(shore-h*(.09-layer*.04+altitude-z*.0039));
        const slope = (last-y)*(u<0 ? -1 : 1);
        const snow = max(0,altitude-.096)*120;
        const face = min(1,max(.06,.22+.49*slope));
        const mist = 6*(1-dist)+3*layer;
        pen.fillStyle = ink(7-layer*2+mist*.45+face*(snow+9)/(layer+1)+random()*1.5);
        pen.fillRect(x,y,1,shore-y);
        last = y;
      }
    }
  }
  // Near shores, with sparse needles through the silhouette.
  for (let x=0;x<w;x++) {
    const edge = min(x/w,(1-x/w)*1.48);
    const slope = max(0,.39-edge)/.39;
    if (!slope) continue;
    const y = floor(shore - h*slope*slope*(.16+.025*noise(x/24,1)));
    pen.fillStyle = ink(1.5+noise(x/42,1));
    pen.fillRect(x,y,1,shore-y);
    if (random()>.33) continue;
    const trunk = floor(slope*h*(.025+.12*random()**3));
    for (let j=1;j<trunk;j++) {
      const half = floor(j*.2*random());
      pen.fillRect(x-half,y-trunk+j,half*2+1,1);
    }
  }
  // A low bank of luminous mist separates the dark trunk from the far hills.
  const fog = pen.createRadialGradient(w*.45,shore,0,w*.45,shore,w*.34);
  fog.addColorStop(0,'rgba(77,202,142,.34)');
  fog.addColorStop(1,'rgba(45,136,108,0)');
  pen.fillStyle=fog;
  pen.fillRect(0,0,w,shore);
  // In the gap between trees, a single lit window on the far shore.
  const lodgeX=floor(w*.868), lodgeY=shore-floor(.008*h), unit=max(1,floor(w/440));
  if (view!=='cabin') {
    pen.fillStyle=ink(0);
    pen.fillRect(lodgeX-4*unit,lodgeY-4*unit,9*unit,5*unit);
    for(let y=0;y<4;y++) pen.fillRect(lodgeX-(2+y)*unit,lodgeY+(y-8)*unit,(5+2*y)*unit,unit);
    pen.fillStyle='#e4d690';
    pen.fillRect(lodgeX,lodgeY-3*unit,unit,unit);
  }

  const pine = island(w,h,ink);
  const base = floor(h*(frame ? .70 : .756)), left = floor(w*(frame ? .398 : .448)-pine.width/2);
  const lake = document.createElement('canvas');
  lake.width=w;
  lake.height=h;
  const mirror=lake.getContext('2d');
  mirror.imageSmoothingEnabled=false;
  // The ridges recede in depth. Beyond them, reflect the sky at 1:1 so
  // that the two crescents have the same radius of curvature.
  for(let y=0;y<h-shore;y++) {
    const row = floor(y+.22*h*min(1,y/(h*.148)));
    mirror.drawImage(sky,0,shore-1-row,w,1,0,shore+y,w,1);
  }
  const light = mirror.createRadialGradient(w*.45,base,0,w*.45,base,w*.30);
  light.addColorStop(0,'rgba(76,169,114,.32)');
  light.addColorStop(1,'rgba(49,143,113,0)');
  mirror.fillStyle=light;
  mirror.fillRect(0,shore,w,h-shore);
  // The reflection is a row-for-row inversion of the actual pine. On
  // rough water, wave faces turn away from the tree and catch sky instead.
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sky,0,0);
  const ease = v => .5-.5*cos(Math.PI*min(1,max(0,v)));
  let resting = false;

  // The lamp from Passage, seen from the island. It slips behind the
  // pine and reaches the far bank before the lake goes still.
  function sail(t) {
    const part=t/34, size=max(1,Math.round(min(w,h)/330));
    const x=floor(w*(.28+.58*part)), y=shore+10*size+Math.round(.6*sin(t));
    const strip=(dx,dy,width,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(x+dx*size,y+dy*size,width*size,size);
    };
    ctx.globalAlpha=min(1,part*11,(1-part)*10);
    for (let j=0;j<8;j++) {
      strip(0,j-9,1,ink(1));
      strip(1,j-9,1+floor(j*.45),ink(34));
      if (j>1) strip(-floor(j*.44),j-9,floor(j*.44),ink(21));
    }
    strip(-6,-1,13,ink(0));
    strip(-4,0,9,ink(1));
    strip(-3,-2,1,'#ffe49a');
    for (let j=0;j<5;j++) strip(Math.round(sin(t+j)*2)-2,2+2*j,4-j*.5,ink(14-j));
    ctx.globalAlpha=1;
  }

  function water(t,reduced) {
    const season = t%98;
    // At fifty seconds there is no displacement at all. A single expanding
    // ring at sixty-six seconds precedes the return of the wind.
    const wind = reduced || view==='still' ? 0 : 1-ease((season-36)/14)+ease((season-66)/14);
    if (!wind && resting && !frame) return;
    if (frame) ctx.drawImage(sky,0,0);
    resting = !wind;
    ctx.fillStyle=ramp[0];
    ctx.fillRect(0,shore,w,h-shore);
    for (let y=0;y<h-shore;y++) {
      const d = y/(h-shore);
      const sway = (sin(y*1.4-t*2)+cos(y*.47+t*1.5)+sin(y*.23-t))*(1+d*6)*wind;
      const chop = wind*(3+d*9)*sin(2.15*y+1.1*t+sin(y*.5+t));
      const row = min(h-1,max(shore,shore+y+Math.round(chop)));
      ctx.drawImage(lake,0,row,w,1,Math.round(sway),shore+y,w,1);
      const reflected = row-base;
      if (reflected>=0 && reflected<pine.height) {
        const fade = wind*(.42+.42*sin(4.6*y+t*2)+.15*cos(1.8*y-t));
        ctx.globalAlpha = min(1,1-fade);
        ctx.drawImage(pine,0,pine.height-1-reflected,pine.width,1,
          left+Math.round(sway*1.6),shore+y,pine.width,1);
        ctx.globalAlpha=1;
      }
      ctx.fillStyle = 'rgba(1,7,4,'+(.18+.19*d+wind*(.04+.3*d+.05*sin(y)))+')';
      ctx.fillRect(0,shore+y,w,1);
      if (wind) for(let i=-2;i<3;i++) {
        const x = moon+sway*2+i*(3+d*19)+sin(t+y*i)*4;
        const light = (1+sin(y*2.45-i*7-t*1.8))**3*(1-d*.75);
        if (light<2) continue;
        ctx.globalAlpha=wind;
        ctx.fillStyle = ink(6+light*(5-abs(i)));
        ctx.fillRect(floor(x),shore+y,2+floor(d*13),1);
        ctx.globalAlpha=1;
      }
    }
    if (wind && season>66 && season<74) {
      for(let j=0;j<3;j++) {
        const age=season-66-j*.5;
        if(age<=0) continue;
        const r=age*w*.019;
        ctx.strokeStyle='rgba(102,208,151,'+(.5*(1-age/8)**2)+')';
        ctx.beginPath();
        ctx.ellipse(w*.55,h*.86,r,r*.17,0,0,Math.PI*2);
        ctx.stroke();
      }
    }
    if (crossing && !reduced && t<34) sail(t);
    ctx.drawImage(pine,left,base-pine.height);
    frame?.(ctx,t,reduced);
  }
  if (view==='still') {
    water(0,true);
    return;
  }
  return night(water,9);
}
