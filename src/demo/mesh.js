// Each surface is woven from the same set of vertices. Keep their identities
// during a change of shape so they can leave the surface and settle elsewhere.
export function createMesh(size) {
  const { PI, sin, cos, max, min, sqrt, exp } = Math;
  const tau = 2 * PI;
  const rows = 240, columns = 40, count = rows * columns;
  const xyz = () => new Float32Array(3 * count);
  const from = xyz(), to = xyz(), dust = xyz();
  const buffer = new Float32Array(size * size);
  const image = new Uint8ClampedArray(size * size * 4);
  const gain = new Float32Array(count);
  const pixel = new Uint32Array(image.buffer);
  const scale = size / 8.56;
  const ramp = new Uint32Array(1024);
  for (let i = 0; i < ramp.length; i++) {
    const l = i/220;
    const r = min(255, 61*l + 52*l*l);
    const g = min(255, 340*l);
    const b = min(255, 142*l + 28*l*l);
    const a = min(255, 30 + 510*l);
    ramp[i] = (a<<24) | (b<<16) | (g<<8) | r;
  }
  let seed = 17;
  for (let i = 0; i < dust.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    dust[i] = seed / 2147483648 - 1;
  }

  // Sweep a circle along the knot, perpendicular to its tangent.
  const path = new Float32Array(rows*3);
  function knot(out, t, loops) {
    for (let i = 0; i < rows; i++) {
      const u = i*tau/rows, h = i*3;
      path[h]   = 1.32*sin(u)+2*sin(loops*u);
      path[h+1] = 1.32*cos(u)-2*cos(loops*u);
      path[h+2] = -1.08*sin((loops+1)*u);
    }
    for (let i = 0; i < rows; i++) {
      const a = (i+rows-1)%rows*3, b = (i+1)%rows*3;
      const x = path[b]-path[a], y = path[b+1]-path[a+1], z = path[b+2]-path[a+2];
      const l = sqrt(x*x+y*y), d = sqrt(l*l+z*z);
      const r = loops === 2 ? .74 : .47;
      for (let j = 0; j < columns; j++) {
        const angle = tau*(j/columns + 1.5*i/rows) + .12*t;
        const p = (i*columns+j)*3, u = r*cos(angle), v = r*sin(angle);
        out[p]   = path[i*3]   - u*y/l - v*x*z/(l*d);
        out[p+1] = path[i*3+1] + u*x/l - v*y*z/(l*d);
        out[p+2] = path[i*3+2] + v*l/d;
      }
    }
  }
  function gyroscope(out, t) {
    for (let i = 0; i < rows; i++) {
      const k = Math.floor(i/80), u = i*tau/80;
      const angle = t*.48 + k*1.2 + .28;
      for (let j = 0; j < columns; j++) {
        const v = j*tau/columns, p = (i*columns+j)*3;
        const r = 3.43 - k*1.16 + .34*cos(v);
        out[p]   = r*cos(u);
        out[p+1] = r*sin(u)*cos(angle) - .34*sin(v)*sin(angle);
        out[p+2] = r*sin(u)*sin(angle) + .34*sin(v)*cos(angle);
      }
    }
  }
  function bloom(out, t) {
    for (let i = 0; i < rows; i++) {
      const u = tau*i/rows;
      const radius = 2.75 + .46*sin(5*u+t);
      for (let j = 0; j < columns; j++) {
        const p = (i*columns+j)*3, v = tau*j/columns;
        const r = .46+.32*cos(u*5+t);
        out[p]   = (radius+r*cos(v))*cos(u);
        out[p+1] = (radius+r*cos(v))*sin(u);
        out[p+2] = 1.62*sin(4*u+t) + r*sin(v);
      }
    }
  }
  const shapes = [(out,t)=>knot(out,t,2), gyroscope, bloom, (out,t)=>knot(out,t,3)];

  // Additive subpixel lines. Overlapping strands glow where the eye sees
  // the surface edge-on. A small group of points remains brighter than the rest.
  function point(x,y,value) {
    if (x<0 || y<0 || x>=size-1 || y>=size-1) return;
    const i = x|0, j = y|0;
    const fx=x-i, fy=y-j, p=i+j*size;
    buffer[p] += (1-fx)*(1-fy)*value;
    buffer[p+1] += fx*(1-fy)*value;
    buffer[p+size] += (1-fx)*fy*value;
    buffer[p+size+1] += fx*fy*value;
  }
  function line(a,b,value) {
    const x=from[a], y=from[a+1];
    const dx=from[b]-x, dy=from[b+1]-y;
    const n=Math.ceil(max(Math.abs(dx),Math.abs(dy)));
    if (n>size*.12) return;
    for (let i=1; i<=n; i++) point(x+dx*i/n,y+dy*i/n,value);
  }
  return function draw(scene, t, tiltX=0, tiltY=0, next=scene, mix=0) {
    buffer.fill(0);
    pixel.fill(0);
    shapes[scene](from,t);
    if (mix>0) shapes[next](to,t);
    const scatter = sin(mix*PI)**2;
    const ax = -.18+.43*sin(.34*t) + tiltY, ay = .25*cos(.31*t)+tiltX;
    const az = -.32+.125*t;
    const sx=sin(ax), cx=cos(ax), sy=sin(ay), cy=cos(ay), sz=sin(az), cz=cos(az);
    for (let i=0; i<count; i++) {
      const p=i*3;
      let x=from[p], y=from[p+1], z=from[p+2];
      if (mix>0) {
        x += (to[p]-x)*mix + dust[p]*scatter*2.4;
        y += (to[p+1]-y)*mix + dust[p+1]*scatter*2.4;
        z += (to[p+2]-z)*mix + dust[p+2]*scatter*1.5;
      }
      const h=y*cx-z*sx, w=z*cx+y*sx, u=x*cy+w*sy;
      const depth=w*cy-x*sy;
      const X=from[p]=size*.5 + (u*cz-h*sz)*scale;
      const Y=from[p+1]=size*.5 + (u*sz+h*cz+.08*sin(t*1.2))*scale;
      const strength=gain[i]=.16+.94/(1+exp(-depth*1.75));
      point(X,Y, strength*(i%3===0 ? 236 : 75)+scatter*110);
    }
    const weave = max(0,1-14*scatter);
    if (weave>0) {
      const shape = mix>.5 ? next : scene;
      for (let i=0; i<count; i++) {
        const p=i*3, row=Math.floor(i/columns);
        const brightness=gain[i]*weave;
        let q = (i+columns)%count;
        // Close each ring separately. The knot's cross section twists by
        // one and a half turns, so the closing row is half a circle ahead.
        if (shape===1 && row%80===79) q = i - 79*columns;
        if ((shape===0 || shape===3) && row===rows-1) q = (q + columns/2)%columns;
        line(p,3*q, brightness*(i%4===0?168:89));
        if (row%2===0) line(p, i%columns===columns-1?p-3*(columns-1):p+3, brightness*98);
      }
    }
    for (let i=0; i<pixel.length; i++) {
      if (buffer[i]>1) pixel[i] = ramp[min(1023,buffer[i]|0)];
    }
    return image;
  };
}
