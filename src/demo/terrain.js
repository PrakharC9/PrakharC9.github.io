// A low-resolution phosphor display shared by the page and the static preview.
// Perspective rows recede toward the horizon. The foreground moves more quickly.
export function createTerrain(width, height) {
  const { sin, cos, exp, floor, min, max } = Math;
  const rgba = new Uint8ClampedArray(width*height*4);
  const pixels = new Uint32Array(rgba.buffer);
  const color = new Uint32Array(256);
  for (let i=0; i<256; i++) {
    color[i] = (255<<24) | (min(255,5+i*.44)<<16) | (min(255,6+i)<<8) | (3+i*.13);
  }
  function point(x,y,level) {
    if (x<0 || x>=width || y<0 || y>=height) return;
    const p = (y|0)*width+(x|0);
    const l = (pixels[p]>>>8 & 255) - 6;
    pixels[p] = color[min(255,l+level|0)];
  }
  function line(x,y,u,v,level) {
    const dx=u-x, dy=v-y;
    const n=Math.ceil(max(Math.abs(dx),Math.abs(dy)));
    const steep = Math.abs(dy) > Math.abs(dx);
    for (let i=0; i<n; i++) {
      const a=x+i*dx/n, b=y+i*dy/n;
      const f=steep ? a-floor(a) : b-floor(b);
      point(a,b,level*(1-f));
      point(steep ? a+1 : a,steep ? b : b+1,level*f);
    }
  }
  // Five-bit scanlines for a tiny hexadecimal alphabet.
  const hex = [
    [14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,6,8,16,31],[30,1,1,14,1,1,30],
    [2,6,10,18,31,2,2],[31,16,30,1,1,17,14],[6,8,16,30,17,17,14],[31,1,2,4,8,8,8],
    [14,17,17,14,17,17,14],[14,17,17,15,1,2,12],[14,17,17,31,17,17,17],[30,17,17,30,17,17,30],
    [14,17,16,16,16,17,14],[30,17,17,17,17,17,30],[31,16,16,30,16,16,31],[31,16,16,30,16,16,16]
  ];
  let seed=127;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const streams=Array.from({length:132},(_,i)=>{
    const x=floor(width*(i+.5)/132);
    const zone = 1-.95*exp(-(((x/width-.26)/.22)**4));
    return {x,offset:floor(random()*73),speed:1.2+random()*4,shine:zone*(.12+random()**2*.65),
      length:6+floor(random()*22),text:Array.from({length:73},()=>floor(random()*16))};
  });
  const ridges=new Float32Array(301*2);
  return function terrain(time) {
    pixels.fill(color[0]);
    for (const rain of streams) {
      const pos=rain.offset+time*rain.speed;
      for (let j=0; j<rain.length; j++) {
        const slot=(floor(pos)-j+73)%73;
        const y=slot*11-75;
        if (y<0 || y>height*.84) continue;
        const level=(j===0?150:76)*rain.shine*(1-j/rain.length)*min(1,y/86,(height*.84-y)/96);
        const glyph=hex[rain.text[slot]];
        for (let row=0; row<7; row++) for (let x=0; x<5; x++) {
          if (glyph[row] & (16>>x)) point(rain.x+x,y+row,level);
        }
      }
    }
    const drift = time*.24;
    for (let row=0; row<=60; row++) {
      const d=row/60;
      const spacing=width*(.0039+.017*d*d);
      const center=width*.73;
      let x0,y0;
      for (let i=0; i<=300; i++) {
        const x=center+(i-200)*spacing;
        if (x<-40 || x>width+40) continue;
        const u=x/width, v=(i-200)/45;
        const crest=.53*sin(13*u+d*5+drift)+.32*sin(32*u-d*6+1-.7*drift)
          +.16*cos(8*v+d*9+drift) +.11*sin(52*u+d*13);
        const envelope=exp(-(((d-.32)*3.1)**2));
        const valley=1-.88*exp(-(((u-.73)*6.6)**2));
        const shore=1-.77*exp(-(((u-.23)*5.6)**4));
        const hill=valley*(.14+crest*.13)*envelope;
        const y=height*(.81+.39*d*d - hill*shore +.018*sin(25*u+d*11+drift));
        const front=max(0,min(1,(1-y/height)*6.3));
        const light=front*min(1,d*5+.04)*(.4+shore*.6)*(30+envelope*(66+56*crest));
        if (x0!==undefined) line(x0,y0,x,y,light);
        if (row>0) line(ridges[i*2],ridges[i*2+1],x,y,light*.61);
        ridges[i*2]=x; ridges[i*2+1]=y;
        x0=x; y0=y;
      }
    }
    return rgba;
  };
}
