import { boughs } from './boughs.js';
import { randomSource } from './ascii.js';

// Draw the island just once. Its second image will be made from these
// very pixels, without planting another tree.
export function island(w,h,ink) {
  const random = randomSource(4152796845);
  const s = Math.min(h*.00047,w*.00056);
  const width = 2*Math.ceil(310*s), height = Math.ceil(422*s);
  const rock = document.createElement('canvas');
  rock.width = width;
  rock.height = height;
  const pen = rock.getContext('2d');
  const X = x => Math.round(width/2 + (x-312)*s);
  const Y = y => Math.round((y+4)*s);
  function mark(x,y,n,size=1) {
    pen.fillStyle=ink(n);
    pen.fillRect(x,y,size,1);
  }
  function limb(points,thickness,end=1) {
    for (let k=1;k<points.length;k++) {
      const [x0,y0]=points[k-1], [x1,y1]=points[k];
      const count=Math.ceil(Math.hypot(x1-x0,y1-y0)*s*1.6);
      for (let i=0;i<=count;i++) {
        const t=i/count, f=(k-1+t)/(points.length-1);
        const x=X(x0+(x1-x0)*t),y=Y(y0+(y1-y0)*t);
        const r=Math.round(s*(thickness*(1-f)+end*f)*.41);
        pen.fillStyle=ink(.5);
        pen.fillRect(x-r,y-r,2*r+1,2*r+1);
        if (r>1) mark(x+r,y,random()*5+3);
      }
    }
  }
  // Clusters of needles share the tips of the full-size drawing.
  function spray(x,y,span,depth,tone) {
    if (depth) {
      for(const side of [-1,1]) {
        const u=x+side*span*(.32+.2*random()), v=y-span*(.11+.33*random());
        limb([[x,y],[u,v]],2);
        spray(u,v,span*.54,depth-1,tone);
      }
      return;
    }
    const radius=Math.max(1,Math.round((14+random()*15)*s));
    for (let i=-radius;i<=radius;i++) {
      const edge=Math.round(Math.sqrt(radius*radius-i*i)*.52);
      for (let j=-edge;j<=edge;j++) {
        if (random()<.12) continue;
        const tip=j===-edge || i===radius;
        mark(X(x)+i,Y(y)+j,tip ? tone*(.54+random()*.88) : random()*3);
      }
    }
  }
  for(let x=0;x<width;x++) {
    const p=x/width;
    const depth = Math.max(0,1-Math.abs(p-.5)*2.1);
    const crag = .52+.23*Math.sin(24*p+3)+.18*Math.cos(51*p)+.14*random();
    const size = Math.floor((34+54*crag)*depth*s);
    for(let j=0;j<size;j++) {
      const lit = j>size-2 ? 7+random()*10 : random()*3;
      mark(x,height-1-j,lit);
    }
  }
  boughs(limb,spray);
  return rock;
}
