// Orthographic software renderer. Interpolate the normals of a swept tube
// across triangles, then look up the reflected sky in a sphere map.
export function createRenderer(size) {
  const count = size * size;
  const depth = new Float32Array(count);
  const nx = new Float32Array(count), ny = new Float32Array(count);
  const image = new Uint8ClampedArray(count * 4);
  const { PI, sin, cos, sqrt, max, min, floor, exp, abs } = Math;
  const turn = PI * 2;
  const unit = size / 8.45;
  const center = size / 2;

  const mapSize = 384;
  const chrome = new Uint8ClampedArray(mapSize * mapSize * 3);
  const sky = [
    [-1, 17, 9, 58], [-.87, 44, 23, 130], [-.62, 148, 92, 248],
    [-.38, 248, 170, 241], [-.22, 255, 226, 194], [-.13, 255, 183, 154],
    [-.06, 248, 137, 201], [0, 134, 75, 227], [.018, 25, 12, 78],
    [.16, 56, 30, 148], [.25, 24, 11, 85], [.49, 9, 9, 47],
    [.62, 34, 33, 119], [.77, 88, 97, 238], [.91, 165, 194, 255],
    [1.1, 231, 250, 255]
  ];
  for (let j=0; j<mapSize; ++j) {
    for (let i=0; i<mapSize; ++i) {
      const x = 2*i/(mapSize-1)-1, y = 2*j/(mapSize-1)-1;
      const z = sqrt(max(0,1-x*x-y*y));
      const u = 2*x*z, v = 2*y*z, w = 2*z*z-1;
      const h = -v + .11*u + .07*sin(u*5 + w*2) + .025*sin(u*12);
      let band = 1;
      while (band < sky.length-1 && h > sky[band][0]) ++band;
      const a = sky[band-1], b = sky[band];
      const mix = min(1,max(0,(h-a[0])/(b[0]-a[0])));
      const rim = (1-z)**3;
      const glow = exp(-abs(h-.55)*9) + exp(-abs(h+.6)*6);
      const panel = exp(-((u+.65)**2 + (v+.55)**2 + (w-.5)**2)*5);
      const strip = exp(-((u-.77)**2 + (v+.30)**2 + (w-.56)**2)*10);
      const flare = exp(-abs(h-.92)*26) + exp(-abs(h+.185)*82);
      const spec = panel**5*400 + strip**5*350 + 130*flare;
      const shade = .58 + .45*w;
      const p = 3*(j*mapSize+i);
      for (let k=1; k<=3; k++) {
        const light = (a[k]+(b[k]-a[k])*mix) * shade;
        chrome[p+k-1] = light + (glow+panel+strip)*(k===1?45:k===2?55:125)
          + spec + rim*(k===1?270:k===2?235:365);
      }
    }
  }

  function triangle(a,b,c) {
    const x0=a[0], y0=a[1], x1=b[0]-x0, y1=b[1]-y0, x2=c[0]-x0, y2=c[1]-y0;
    const det = x1*y2-x2*y1;
    if (abs(det)<.0001) return;
    const left = max(0,Math.ceil(min(x0,b[0],c[0]))), right = min(size-1,max(x0,b[0],c[0]));
    const top = max(0,Math.ceil(min(y0,b[1],c[1]))), bottom = min(size-1,max(y0,b[1],c[1]));
    for (let y=top; y<=bottom; ++y) {
      for (let x=left; x<=right; ++x) {
        const u = ((x-x0)*y2 - (y-y0)*x2)/det;
        const v = ((y-y0)*x1 - (x-x0)*y1)/det;
        const w = 1-u-v;
        if (u<0 || v<0 || w<0) continue;
        const z = w*a[2]+u*b[2]+v*c[2], p = y*size+x;
        if (z <= depth[p]) continue;
        depth[p] = z;
        nx[p] = w*a[3]+u*b[3]+v*c[3];
        ny[p] = w*a[4]+u*b[4]+v*c[4];
      }
    }
  }

  const steps = 156, sides = 32;
  const points = Array.from({length:steps},()=>new Float32Array(3));
  const mesh = Array.from({length:steps*sides},()=>new Float32Array(6));
  function tube(radius) {
    for (let i=0; i<steps; ++i) {
      const a=points[(i+steps-1)%steps], b=points[(i+1)%steps], q=points[i];
      const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
      const l = sqrt(dx*dx+dy*dy), d = sqrt(l*l+dz*dz);
      const ux=-dy/l, uy=dx/l, vx=-uy*dz/d, vy=ux*dz/d, vz=l/d;
      for (let j=0; j<sides; ++j) {
        const u=cos(turn*j/sides), v=sin(turn*j/sides), r=mesh[i*sides+j];
        r[3] = ux*u+vx*v; r[4] = uy*u+vy*v; r[5] = vz*v;
        r[0] = center + (q[0]+radius*r[3])*unit;
        r[1] = center + (q[1]+radius*r[4])*unit;
        r[2] = q[2]+radius*r[5];
      }
    }
    for (let i=0; i<steps; ++i) {
      const row = i*sides, next = (i+1)%steps*sides;
      for (let j=0; j<sides; ++j) {
        const k=(j+1)%sides;
        const a=mesh[row+j], b=mesh[row+k], c=mesh[next+k], d=mesh[next+j];
        if (a[5]<0 && b[5]<0 && c[5]<0 && d[5]<0) continue;
        triangle(a,b,c);
        triangle(a,c,d);
      }
    }
  }

  function ball(x,y,z,r) {
    const cx=center+x*unit, cy=center+y*unit, s=r*unit;
    for (let j=max(0,Math.ceil(cy-s)); j<=min(size-1,cy+s); ++j) {
      for (let i=max(0,Math.ceil(cx-s)); i<=min(size-1,cx+s); ++i) {
        const dx=(i-cx)/s, dy=(j-cy)/s, d=1-dx*dx-dy*dy;
        if (d<=0) continue;
        const p=j*size+i, h=z+sqrt(d)*r;
        if (h<=depth[p]) continue;
        depth[p]=h; nx[p]=dx; ny[p]=dy;
      }
    }
  }

  const dither = [-1.5,.5,1.5,-.5];
  function shade() {
    for (let p=0; p<count; p++) {
      const z = depth[p];
      if (z===-10) continue;
      const x = p%size, y = floor(p/size);
      const i = floor((1+nx[p])*.5*(mapSize-1)+.5);
      const j = floor((1+ny[p])*.5*(mapSize-1)+.5);
      const q = (i+j*mapSize)*3;
      // Contact shadows where the front turns of the knot cross the back.
      const cover = max(0, (depth[p-7*size-5] ?? -10)-z, (depth[p-11*size+6] ?? -10)-z, (depth[p+8] ?? -10)-z);
      const light = (.94+.055*z) * (1-min(.48,cover*.25));
      const noise = dither[(y&1)*2+(x&1)]*4;
      image[p*4]   = floor((chrome[q]*light+noise)/8)*8;
      image[p*4+1] = floor((chrome[q+1]*light+noise)/8)*8;
      image[p*4+2] = floor((chrome[q+2]*light+noise)/8)*8 + 7;
      image[p*4+3] = 255;
    }
  }

  return function draw(scene, t, tiltX = 0, tiltY = 0) {
    depth.fill(-10);
    image.fill(0);
    const ax = -.18+.34*sin(.38*t) + tiltY, ay=.26*cos(.33*t) + tiltX;
    const az = -.34+.17*t;
    function rotate(p,x,y,z) {
      const h=y*cos(ax)-z*sin(ax), w=z*cos(ax)+y*sin(ax);
      const u=x*cos(ay)+w*sin(ay);
      p[0]=u*cos(az)-h*sin(az); p[1]=u*sin(az)+h*cos(az)+.07*sin(t*1.1);
      p[2]=w*cos(ay)-x*sin(ay);
    }
    if (scene===0) {
      for (let i=0; i<steps; ++i) {
        const u = turn*i/steps;
        rotate(points[i], 1.32*sin(u)+2*sin(2*u), 1.32*cos(u)-2*cos(2*u), -1.12*sin(3*u));
      }
      tube(.69);
    } else if (scene===1) {
      const p=points[0];
      for (let i=0; i<90; i++) {
        const u=turn*i/90, d=2.6+.46*cos(u*5-t);
        rotate(p,d*cos(u),d*sin(u),1.58*sin(4*u+t));
        ball(...p,.36+.31*cos(5*u-t));
      }
      ball(0,0,0,1.32+.12*sin(2*t));
    } else {
      ball(0,0,0,.89);
      for (let ring=0; ring<3; ring++) {
        const angle = t*.62 + ring*1.15;
        for (let i=0; i<steps; ++i) {
          const u=turn*i/steps, r=3.45-ring*.91, v=r*sin(u);
          rotate(points[i],r*cos(u),v*cos(angle),v*sin(angle));
        }
        tube(.34);
      }
    }
    shade();
    return image;
  };
}
