import { randomSource } from './ascii.js';

// A second view of the lake. Build the sky and ridges once, from the
// horizon towards the viewer. Only the reflection needs another pass.
export function landscape(canvas, ctx) {
  const random = randomSource(1994);
  const {abs, min, max, floor, sin, cos, exp} = Math;
  const scale = min(1, 880/innerWidth, 560/innerHeight);
  const w = canvas.width = Math.round(innerWidth*scale);
  const h = canvas.height = Math.round(innerHeight*scale);
  const shore = floor(h*.68), moon = floor(w*.63);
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
  const radius = min(w,h)*.064, cy = h*.255;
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
  ctx.drawImage(sky,0,0);
  ctx.imageSmoothingEnabled = false;
  let interval, step = 0;
  function water() {
    const t = step++/9;
    ctx.fillStyle = ramp[0];
    ctx.fillRect(0,shore,w,h-shore);
    for (let y=0;y<h-shore;y++) {
      const d = y/(h-shore);
      const sway = (sin(y*1.4-t*2)+cos(y*.47+t*1.5)+sin(y*.23-t))*(1+d*6);
      const row = min(shore-1,floor(y*1.36+abs(sway)*1.72));
      ctx.drawImage(sky,0,shore-1-row,w,1,floor(sway),shore+y,w,1);
      ctx.fillStyle = 'rgba(1,7,4,'+(.22+.53*d+.05*sin(y))+')';
      ctx.fillRect(0,shore+y,w,1);
      for(let i=-2;i<3;i++) {
        const x = moon+sway*2+i*(3+d*19)+sin(t+y*i)*4;
        const light = (1+sin(y*2.45-i*7-t*1.8))**3*(1-d*.75);
        if (light<2) continue;
        ctx.fillStyle = ink(6+light*(5-abs(i)));
        ctx.fillRect(floor(x),shore+y,2+floor(d*13),1);
      }
    }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    clearInterval(interval);
    if (!motion.matches && !document.hidden) interval = setInterval(water,1000/9);
  }
  water();
  sync();
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return () => {
    clearInterval(interval);
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
  };
}
