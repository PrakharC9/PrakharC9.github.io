import { randomSource } from './ascii.js';

// Looking out from the light on the far shore. Keep the wood, objects
// and glass on a single transparent plate, with just the tea cooling.
export function cabin(w,h) {
  const rnd=randomSource(1875);
  const {floor,round,sin,min,max}=Math;
  const layer=document.createElement('canvas');
  layer.width=w;
  layer.height=h;
  const pen=layer.getContext('2d');
  const u=max(1,min(w,h)/300);
  const dark='#030906', wood='#101c14', edge='#39503c', gold='#958453';
  const ledge=round(h*.842), jamb=round(w*.085), rail=round(h*.115);
  function rect(x,y,width,height,colour) {
    pen.fillStyle=colour;
    pen.fillRect(floor(x),floor(y),max(1,round(width)),max(1,round(height)));
  }
  function line(x,y,dx,dy,colour,size=1) {
    const n=max(1,Math.ceil(max(Math.abs(dx),Math.abs(dy))));
    for(let i=0;i<=n;i++) rect(x+dx*i/n,y+dy*i/n,size,size,colour);
  }
  function boards(x,y,width,height,horizontal) {
    rect(x,y,width,height,dark);
    for(let i=0;i<(horizontal ? height : width)*2.5;i++) {
      const n=rnd()*width, m=rnd()*height;
      const extent=12+130*rnd();
      rect(x+n,y+m,horizontal ? min(width-n,extent) : 1,horizontal ? 1 : min(height-m,extent),
        rnd()>.6?'#1c2b1e66':'#30422b2b');
    }
  }
  // Deep reveals, two small sidelights and the transom.
  boards(0,0,w,rail,true);
  boards(0,0,jamb,h,false);
  boards(w-jamb,0,jamb,h,false);
  for(const side of [0,1]) {
    pen.save();
    if(side) { pen.translate(w,0);pen.scale(-1,1); }
    const mullion=floor(w*.205);
    rect(jamb-9*u,rail-3*u,7*u,ledge-rail+4*u,wood);
    rect(jamb-3*u,rail,2*u,ledge-rail,edge);
    rect(jamb-1,rail,2,ledge-rail,'#527557');
    rect(jamb,rail,mullion-jamb,ledge-rail,'#00120f55');
    rect(mullion-u,rail,5*u,ledge-rail,dark);
    rect(mullion+3*u,rail,1,ledge-rail,edge);
    rect(mullion-2*u,rail,1,ledge-rail,'#365542');
    rect(mullion+6*u,rail,u,ledge-rail,'#80f8bf12');
    for(let i=0;i<12;i++) {
      const x=jamb+rnd()*(mullion-jamb), y=rail+rnd()*(ledge-rail);
      line(x,y,-4,10+rnd()*42,'#73d78812');
    }
    pen.restore();
  }
  rect(jamb,rail-9*u,w-2*jamb,2*u,wood);
  rect(jamb,rail-2*u,w-2*jamb,2*u,edge);
  rect(jamb,rail,w-2*jamb,1,'#6b9872');
  const cross=round(h*.235);
  rect(jamb,cross,w-2*jamb,5*u,dark);
  rect(jamb,cross,w-2*jamb,1,edge);
  rect(jamb,cross+5*u,w-2*jamb,1,'#567e5e');

  // A few closer spruce branches beyond the left pane.
  function sprig(x,y,length,a,n) {
    const dx=length*Math.cos(a),dy=length*sin(a);
    line(x,y,dx,dy,dark,n>1?3:1);
    if (n) {
      for(let j=1;j<=5;j++) {
        const f=.14+j*.163;
        sprig(x+dx*f,y+dy*f,length*(.18+.27*rnd()),a+(j%2?1:-1)*(.25+.84*rnd()),n-1);
      }
    } else {
      for(let j=0;j<10;j++) {
        const f=rnd();
        line(x+dx*f,y+dy*f,rnd()*7*u-3*u,(rnd()-.38)*7*u,dark);
      }
    }
  }
  pen.save();
  pen.beginPath();
  for(const x of [jamb,round(w*.205)+4*u]) {
    const dx=x===jamb ? floor(w*.205)-u-x : floor(w*.265);
    pen.rect(x,rail+1,dx,cross-rail-1);
    pen.rect(x,cross+5*u+1,dx,ledge-cross-5*u-1);
  }
  pen.clip();
  sprig(jamb,rail+4*u,w*.21,.37,3);
  sprig(jamb,rail+h*.13,w*.125,.28,3);
  pen.restore();

  // Long strips of reflected moonlight across the sill.
  boards(0,ledge,w,h-ledge,true);
  rect(0,ledge,w,h*.091,'#42634a66');
  rect(0,ledge,w,2*u,'#5f8964');
  for(let i=0;i<w;i++) {
    const x=rnd()*w, y=ledge+3*u+rnd()*h*.084;
    rect(x,y,rnd()*40*u,1,rnd()>.4?'#adc58624':'#05140ec7');
  }
  rect(0,ledge+h*.09,w,1,'#76956b');
  rect(0,ledge+h*.095,w,2*u,dark);

  // Cloth-bound volumes with thread and gilt on the spines.
  const bx=w*.21, by=ledge+.056*h, bw=min(.30*w,113*u);
  for(let j=0;j<3;j++) {
    const x=bx+u*[0,-4,7][j], y=by-u*[9,19,27][j], width=bw*(1-.12*j);
    rect(x,y,width,9*u,dark);
    rect(x+u,y,width-2*u,1,edge);
    rect(x+u,y+u,width-2*u,6*u,[wood,'#293520','#1c2a22'][j]);
    if(j===1) {
      rect(x+4*u,y+2*u,width-5*u,4*u,'#978c60');
      rect(x+4*u,y+4*u,width-7*u,1,'#453f2a');
      rect(x+width*.66,y+4*u,3*u,11*u,'#906039');
    } else {
      for(const p of [.06,.10,.87,.91]) rect(x+width*p,y+u,1,6*u,gold);
      for(let k=0;k<8;k++) rect(x+width*(.26+k*.047),y+3*u,1+rnd()*width*.03,u,gold);
    }
  }

  // A cup placed just inside the glass.
  const cx=round(w*.67), cy=round(ledge+h*.043), r=round(13*u);
  rect(cx-1.24*r,cy-u,3.3*r,3*u,dark);
  for(let y=-r*.57;y<=r*.57;y++) {
    const half=Math.sqrt((r*.57)**2-y*y);
    rect(cx+r+half*.15,cy-r*.86+y,half,1,'#608063');
    if(half>2*u) rect(cx+r,cy-r*.86+y,half-1.7*u,1,dark);
  }
  for(let j=0;j<r*1.65;j++) {
    const k=floor(r*(.67+.33*Math.sqrt(j/(r*1.65))));
    rect(cx-k,cy-j,2*k,1,'#101f18');
    rect(cx-k,cy-j,k*.16,1,'#43644b');
    rect(cx-k*.8,cy-j,1,1,'#90ad77');
    rect(cx+k*.77,cy-j,k*.22,1,'#354739');
    if(j<r*.14) rect(cx-k,cy-j,k*2,1,dark);
  }
  for(let i=-3;i<=3;i++) {
    const half=round(r*Math.sqrt(1-(i/3.4)**2));
    const y=cy-r*1.65+i*u;
    rect(cx-half,y,half*2,u,'#a5b984');
    if(Math.abs(i)<3) rect(cx-half+u,y,half*2-2*u,u,i===2?gold:'#212216');
  }
  return (ctx,t,still)=>{
    ctx.drawImage(layer,0,0);
    for(let j=0;j<2;j++) for(let i=0;i<52;i++) {
      const f=i/52, phase=(still?0:t)*.95;
      const x=cx+(j-.5)*r*.52+sin(f*5-phase+j)*r*(.08+f*.6)+sin(11*f-phase*.76)*u;
      ctx.fillStyle='rgba(193,223,179,'+(.29*(1-f)**1.4)+')';
      ctx.fillRect(floor(x),floor(cy-r*1.92-i*u),1+floor(u*(.7+f*2)),Math.ceil(u));
    }
  };
}
