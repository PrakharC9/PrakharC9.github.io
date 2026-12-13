import { randomSource } from './ascii.js';
import { night } from './night.js';

const W=576, H=320;
const {sin,cos,PI,abs,floor,round,max,min}=Math;

const leaves = {
  hills: {
    lines: 'beyond the last ridge\nthe last ridge',
    draw: hills
  },
  memory: {
    lines: 'the lake has forgotten the stone\nbut still remembers its circles',
    draw: memory
  },
  between: {
    lines: 'an inch of water\nall that sky',
    draw: between
  },
  dawn: {
    lines: 'by morning\neven the moon\nwill have left no trace',
    draw: dawn
  }
};

export function openPoem(scene,name) {
  const {lines,draw}=leaves[name];
  const page=scene.querySelector('#poem');
  const canvas=scene.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if (!ctx) throw Error();
  scene.setAttribute('aria-label',lines.replaceAll('\n',', '));
  page.textContent=lines;
  ctx.clearRect(0,0,W,H);
  const finish=draw(ctx,page,scene);
  return ()=>{
    finish?.();
    ctx.clearRect(0,0,W,H);
    page.replaceChildren();
  };
}

function plate() {
  const canvas=document.createElement('canvas');
  canvas.width=W;
  canvas.height=H;
  return canvas.getContext('2d');
}
function dot(ctx,x,y,color,w=1,h=1) {
  ctx.fillStyle=color;
  ctx.fillRect(round(x),round(y),w,h);
}
function crescent(ctx,x,y,r) {
  for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++) {
    if (i*i+j*j<=r*r && (i+r*.4)**2+(j+r*.17)**2>r*r)
      dot(ctx,x+i,y+j,(i+j)%3 ? '#bceec3' : '#75b18a');
  }
}
function stars(ctx,rnd,limit) {
  for(let j=0;j<170;j++) {
    const x=rnd()*W,y=rnd()*limit;
    const light=rnd();
    dot(ctx,x,y,light>.95?'#b7f8ce':light>.5?'#51866b':'#1b4d35');
    if (light>.98) {
      dot(ctx,x-2,y,'#5d9e7a',5);
      dot(ctx,x,y-2,'#93d7a1',1,5);
    }
  }
}

// Midpoint displacement. Every interval splits into two smaller ridges.
function hills(ctx) {
  const rnd=randomSource(75);
  const heights=[];
  function ridge(a,y,b,z,rough) {
    if (b-a===1) { heights[a]=y; return; }
    const m=floor((a+b)/2);
    const p=(y+z)/2+(rnd()-.5)*rough;
    ridge(a,y,m,p,rough*.59);
    ridge(m,p,b,z,rough*.59);
  }
  stars(ctx,rnd,175);
  crescent(ctx,383,69,25);
  for (let level=0;level<6;level++) {
    const v=level/5, base=227+92*v;
    const peak=round(220+94*sin(level*4));
    ridge(0,base,peak,base-184+v*146,93-v*52);
    ridge(peak,base-184+v*146,W,base,113-v*64);
    for(let x=0;x<W;x++) {
      const y=round(heights[x]);
      const slope=heights[max(0,x-2)]-heights[min(W-1,x+2)];
      const size=H-y;
      dot(ctx,x,y,'#020704',1,size);
      const light=max(.18,1-v*.87);
      for(let j=0;j<size;j++) {
        const density=light*(1-j/size)*min(1,.5-slope*.06);
        if(rnd()<density) dot(ctx,x,y+j,j<8?'#528f6b':'#276043');
      }
      dot(ctx,x,y,slope<0?'#acdcab':'#487c59');
    }
  }
}

// Successive rows of Rule 90. The cell that began the pattern fades
// away entirely, leaving the interference of its descendants.
function memory(ctx) {
  const cells=[];
  let row=new Uint8Array(257);
  row[128]=1;
  for(let j=0;j<128;j++) {
    const xs=[];
    row.forEach((bit,x)=>{ if (bit) xs.push(2*x+32); });
    cells.push(xs);
    row=row.map((_,x)=>row[x-1]^row[x+1]);
  }
  return night((time,reduced)=>{
    const t=reduced ? 13.1 : time%27;
    ctx.clearRect(0,0,W,H);
    const surface=40;
    if(t<1) dot(ctx,288,t*t*surface,'#e0ffda',3,3);
    const age=max(0,t-1);
    const reach=age*11;
    for(let k=0;k<4;k++) {
      const radius=(age-k*1.5)*24;
      if(radius<=0||radius>365) continue;
      ctx.strokeStyle='rgba(116,219,163,'+(.54*(1-radius/365))+')';
      ctx.beginPath();
      ctx.ellipse(288,surface+radius*.13,radius,radius*.24,0,0,2*PI);
      ctx.stroke();
    }
    for(let y=0;y<min(128,reach);y++) {
      const ageInRows=reach-y;
      const light=min(1,ageInRows,(132-ageInRows)/12);
      if(light<=0) continue;
      ctx.globalAlpha=light*min(1,(27-t)/3);
      for(const x of cells[y]) {
        const wave=sin(.054*x+.12*y-.84*t);
        dot(ctx,x,40+2*y,wave>.7?'#b7f1bf':wave>-.4?'#69bd91':'#367751',3,2);
      }
    }
    ctx.globalAlpha=1;
  },12);
}

// A single drop falls from the bent grass. Only the lower sky ripples.
function between(ctx) {
  const sky=plate(), rnd=randomSource(71);
  const glow=sky.createRadialGradient(290,165,6,290,160,172);
  glow.addColorStop(0,'#397d59');
  glow.addColorStop(1,'#020704');
  sky.fillStyle=glow;
  sky.fillRect(0,0,W,160);
  stars(sky,rnd,150);
  crescent(sky,360,63,29);
  for(let x=15;x<281;x++) {
    const u=(x-15)/266;
    const y=round(159-(sin(u*PI)*22+(.6*sin(x/28)+.11*sin(x/5))*11+u*14)*min(1,u*8,(1-u)*7)+rnd()*3);
    if(y>=160) continue;
    dot(sky,x,y,'#030905',1,160-y);
    dot(sky,x,y,x%5?'#326341':'#799d6a',2);
    if (rnd()>.38) continue;
    const tall=floor(2+rnd()**2*17);
    for(let j=0;j<tall;j++) dot(sky,x+j*j*.024,y-j,j>tall-3?'#a9c88d':'#385942');
  }
  const tip=294;
  for (let i=0;i<19;i++) {
    const root=202+rnd()*47, reach=i ? 10+rnd()*42 : tip-root;
    const height=i ? 13+rnd()*31 : 48;
    for (let j=0;j<=100;j++) {
      const t=j/100;
      const x=root+reach*t;
      const y=148-height*t*(2.9-2.5*t);
      dot(sky,x,y,i ? '#447450' : '#9ec78b',t<.6 ? 2 : 1);
    }
  }
  // Keep an undisturbed reflection in the lower half of the original.
  for (let y=0;y<160;y++) {
    ctx.globalAlpha=.85-y*.002;
    ctx.drawImage(sky.canvas,0,159-y,W,1,0,160+y,W,1);
  }
  ctx.globalAlpha=1;
  sky.drawImage(ctx.canvas,0,160,W,160,0,160,W,160);

  return night((t,still)=>{
    const phase=still ? 0 : t%12-3;
    // The upper arcs cross the bank. Restore both halves each time.
    ctx.clearRect(0,160,W,160);
    if (phase<=0) {
      ctx.drawImage(sky.canvas,0,0);
    } else {
      ctx.drawImage(sky.canvas,0,0,W,160,0,0,W,160);
      const swell=sin(PI*phase/9)**2;
      for(let y=0;y<160;y++) {
        const bend=sin(y*.7-phase*3)*min(5,y/10)*swell;
        ctx.drawImage(sky.canvas,0,160+y,W,1,round(bend),160+y,W,1);
      }
    }
    if (phase>=-2 && phase<0) {
      const fall=max(0,1+phase/.45);
      const size=phase<-1 ? 1 : 2;
      const y=round(130+28*fall*fall);
      dot(ctx,tip,y,'#c3f8cf',size,size);
      dot(ctx,tip,H-y-size,'#80af96',size,size);
    }
    for(let i=0;i<3;i++) {
      const age=phase-.52*i;
      if(age<=0 || age>8) continue;
      ctx.beginPath();
      ctx.strokeStyle='rgba(156,236,181,'+(.84*(1-age/8)**2)+')';
      ctx.ellipse(tip,160,age*24,age*1.6,0,0,PI*2);
      ctx.stroke();
    }
  });
}

// Erase the actual letters, then the moon. The empty page returns to
// the prompt. With reduced motion the reader owns the last line.
function dawn(ctx,page,scene) {
  const original=page.textContent;
  const paper=plate();
  crescent(paper,288,157,92);
  const letters=[...original].map(char=>{
    const span=document.createElement('span');
    span.textContent=char;
    return span;
  });
  page.replaceChildren(...letters);
  return night((time,still)=>{
    const t=still?0:time;
    if(t>25) { scene.close(); return; }
    letters.forEach((letter,i)=>{
      const age=t-6-i*.18;
      const value=age>=1 && original[i]!=='\n'?' ':original[i];
      if (letter.textContent!==value) letter.textContent=value;
      letter.style.opacity=String(max(0,min(1,1-age)));
    });
    ctx.clearRect(0,0,W,H);
    for(let y=62;y<252;y++) {
      ctx.globalAlpha=min(1,max(0,1-(t-16-(y-62)/40)/1.8));
      ctx.drawImage(paper.canvas,0,y,W,1,0,y,W,1);
    }
    ctx.globalAlpha=1;
  },9);
}
