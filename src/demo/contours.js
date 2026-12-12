import { paper } from './ascii.js';

// A seamless field of contour lines. Quantize the tangent to a character
// rather than drawing a smooth stroke. The page sets the contrast in CSS.
export function contours() {
  const {sin,cos,PI,abs,round} = Math;
  const cols=240, rows=132;
  const {mark,raster} = paper(cols,rows);
  function field(x,y) {
    return 5*sin(x + .7*sin(y)) + 4*cos(y - .8*sin(x))
      + 2.2*sin(2*x+y+cos(2*y)) + 1.6*cos(3*y-x+sin(x+y))
      + .62*cos(4*x-3*y) + .22*sin(7*y+x);
  }
  const dx=2*PI/cols, dy=2*PI/rows;
  for (let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const x=i*dx, y=j*dy, h=field(x,y);
    const a=field(x+dx,y)-h, b=field(x,y+dy)-h;
    const d=abs(h-round(h))/(Math.hypot(a,b)+.04);
    if(d>.6) continue;
    const c = abs(b)>abs(a)*1.8 ? '-' : abs(a)>abs(b)*1.6 ? '|' : a*b>0 ? '/' : '\\';
    mark(i,j,c,4-5*d);
  }
  return raster([14,29,47,65,88].map(a=>[78,168,115,a]));
}
