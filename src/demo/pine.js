import { paper, randomSource } from './ascii.js';

// Build a windswept pine on a 104 x 54 character grid. Positions are in
// bitmap pixels so that branches turn at the same angle on both axes.
export function pine() {
  const page = paper(104,54);
  const {mark} = page;
  // The water and tree share a fixed seed independent of the sky.
  const rnd = randomSource(4152796845);
  const pick = s => s[Math.floor(rnd()*s.length)];

  // Subtract one offset disc from another. Small marks soften the two
  // tips while the denser middle keeps its shape at phone sizes.
  for (let j=0; j<54; j++) for (let i=0; i<104; i++) {
    const x=i*6+3, y=j*9+4;
    const outer = 65-Math.hypot(x-504,y-77);
    const inner = Math.hypot(x-473,y-62)-64;
    const rim = Math.min(outer,inner);
    if (rim>-2) {
      const symbol = rim<0 ? (y<77 ? '.' : "'") : rim<2 ? '+' :
        rim<6 ? '*' : (i+j)%3 ? '#' : '@';
      mark(i,j,symbol,outer<8 ? 13 : inner<8 ? 8 : 11);
    }
    // Broken reflections below the island.
    if (y>391) {
      const shore = 284 - (y-399)*1.98;
      if (Math.abs(x-312+28*Math.sin(j*66))<shore && Math.sin(x*.076+j*2)+rnd()>.15) {
        mark(i,j,pick('--_~=.'),1+4*rnd()-(y-391)*.039);
      }
    }
  }

  // The ledge consists of overlapping, fractured ridges.
  for (const [cx,w,h] of [[143,57,20],[441,91,23],[224,99,38],[395,60,45],[310,109,58]]) {
    for (let i=0;i<104;i++) {
      const u = (6*i-cx)/w;
      if (Math.abs(u)>1) continue;
      const top = Math.round(45-h/9*(1-Math.abs(u)**1.35)*(.91+.17*rnd()));
      for(let j=top;j<=45;j++) {
        const v = 1-(j-top)/Math.max(1,45-top);
        const face = Math.cos(u*8+v*4);
        mark(i,j,j===top ? pick('+x~*o_=') : pick('/#;%\\:.=x'), 2+v*4+face+rnd()*2);
      }
    }
  }

  // Tangent-aligned strokes, tapering from a thick trunk to single characters.
  function limb(points,width,end=1) {
    for(let k=1;k<points.length;k++) {
      const [x0,y0]=points[k-1], [x1,y1]=points[k];
      const dx=x1-x0, dy=y1-y0, len=Math.hypot(dx,dy);
      const symbol = Math.abs(dy)<Math.abs(dx)*.45 ? '-' :
          Math.abs(dx)<Math.abs(dy)*.4 ? '|' : dx*dy<0 ? '/' : '\\';
      for(let s=0;s<=len;s+=2) {
        const t=s/len, u=(k-1+t)/(points.length-1);
        const r=(width*(1-u)+end*u)/2;
        for(let d=-Math.floor(r/5)*5;d<=r;d+=5) {
          const x=Math.floor((x0+t*dx-d*dy/len)/6);
          const y=Math.floor((y0+t*dy+d*dx/len)/9);
          const stroke = r<4 || rnd()<.52 ? symbol : pick('|)}#%Y{(');
          mark(x,y,stroke,6.5+d/r*2.5+rnd()*3);
        }
      }
    }
  }

  // Roots, trunk and the long, horizontal scaffold branches of the pine.
  limb([[307,362],[330,373],[364,379],[383,390],[409,390]],22);
  limb([[310,360],[294,378],[251,381],[224,396],[192,392]],21);
  limb([[319,364],[304,385],[323,401]],15);
  limb([[310,382],[311,357],[273,329],[273,306],[311,280],[328,246],
        [312,223],[268,190],[271,161],[317,134],[321,112],[294,81]],44,8);
  limb([[286,296],[242,296],[212,259],[180,251],[132,262],[90,250]],16);
  limb([[213,267],[187,282],[160,298],[116,282]],10);
  limb([[317,268],[371,268],[404,241],[440,244],[466,263],[516,271]],18);
  limb([[372,266],[416,285],[463,294]],9);
  limb([[402,242],[428,217],[483,213],[505,201]],11);
  limb([[292,207],[253,207],[223,188],[173,195],[130,175],[82,176]],15);
  limb([[240,199],[207,224],[161,222]],9);
  limb([[281,157],[317,173],[357,151],[392,169],[432,162]],12);
  limb([[319,128],[287,128],[247,109],[198,126],[161,120]],10);
  limb([[310,98],[350,107],[381,100]],8);

  // Each terminal twig splits into progressively smaller sprays.
  function spray(x,y,span,depth,light) {
    if (depth>0) {
      for (const side of [-1,1]) {
        const u=x+side*span*(.37+.18*rnd()), v=y-span*(.07+.37*rnd());
        limb([[x,y],[u,v]],2);
        spray(u,v,span*(.47+.17*rnd()),depth-1,light+rnd()-.5);
      }
      return;
    }
    const w=13+18*rnd(), h=10+14*rnd();
    for (let j=Math.floor((y-h)/9);j<=(y+h)/9;j++) {
      for (let i=Math.floor((x-w)/6);i<=(x+w)/6;i++) {
        const a=(i*6+3-x)/w, b=(j*9+4-y)/h;
        const d=a*a+b*b;
        if(d>1.15 || d>.52 && rnd()<.35) continue;
        const c = d>.85 ? pick("'.*+:") : pick('XO%#@*&$x+');
        mark(i,j,c,light-b*2.2+rnd()*3-1.5);
      }
    }
  }

  for (const [x,y,w,tone] of [
    [126,308,56,7],[191,278,35,7],[109,259,61,8],[180,254,42,10],
    [458,296,42,6],[509,275,57,8],[427,251,45,8],[492,213,54,8],[436,220,42,10],
    [176,220,49,6],[99,181,61,8],[177,191,54,9],[216,169,32,10],
    [390,172,59,7],[343,147,39,9],[202,128,54,8],[246,116,44,9],
    [354,110,48,8],[288,92,68,10],[307,65,42,11]
  ]) spray(x,y,w,3,tone);

  return page;
}

// A brief wake below the tree. Rule 90 turns two seeds into rows of ripples.
// Each cell in the next row is the XOR of its two neighbours.
export function wake() {
  const strip = paper(104,8*13);
  let row = new Uint8Array(104);
  row[40] = row[67] = 1;
  for (let y=0; y<8; y++) {
    for (let i=0; i<104; i++) if (row[i]) {
      for (let f=y; f<y+5; f++) {
        const light = [1,3,4,3,1][f-y];
        strip.mark(i,y+f*8,y%2 ? '-' : '~',light);
      }
    }
    row = row.map((_,i)=>row[i-1]^row[i+1]);
  }
  return strip.raster([0,35,52,75,110].map(a=>[75,157,108,a]));
}
