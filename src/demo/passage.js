// Passage. This very same function runs on the site and in the 4K file.
// No external fonts, images, libraries or sound samples.
export function passage(canvas,button) {
  const {floor,round,min,sin,cos}=Math;
  const size=min(1,600/innerWidth,420/innerHeight);
  const w=canvas.width=round(innerWidth*size);
  const h=canvas.height=round(innerHeight*size);
  const horizon=floor(h*.68);
  const sky=canvas.cloneNode();
  const pen=sky.getContext('2d');
  const out=canvas.getContext('2d');
  const dark='#010807', glow='#bcffe1';
  const box=(x,y,a,b,c)=>{
    pen.fillStyle=c;
    pen.fillRect(round(x),round(y),a,b);
  };
  const bg=pen.createLinearGradient(0,0,0,horizon);
  bg.addColorStop(0,'#030910');
  bg.addColorStop(1,'#328471');
  let step=0, audio, timer, t=0;
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  function draw() {
    box(0,0,w,h,bg);
    // Three shifting veils of aurora.
    for(let x=0;x<w;x++) {
      const s=x/w*6;
      for(let k=0;k<3;k++) {
        const v=s+k+t*.12;
        const rim=floor(h*(.28+.13*sin(v)+.058*cos(3*v+sin(v+t*.22))+.018*sin(10*v)));
        const alpha=(1+sin(v*2.7+t*.1))*(.52+.2*cos(x*.4+k)+.19*sin(x*12));
        for(let j=0;j<15;j++) {
          pen.globalAlpha=alpha*.29*(1-j/15)**2;
          box(x,rim-j*6,1,6,k===2?'#70b7ea':'#58ff9c');
        }
      }
    }
    for(let i=1;i<350;i++) {
      pen.globalAlpha=.19+.78*sin(i*23+t*.25)**2;
      box((sin(i*52)+1)*w/2,horizon*(.42+.4*sin(32*i)),i%33?1:2,1,glow);
    }
    pen.globalAlpha=1;
    const r=round(min(w,h)*.065);
    for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++)
      if(i*i+j*j<r*r && (i+r*.47)**2+(j+r*.2)**2>r*r)
        box(w*.67+i,h*.22+j,1,1,glow);
    // Each ridge moves a little faster than the one behind it.
    for(let k=0;k<4;k++) for(let x=0;x<w;x++) {
      const z=x*.016+t*.018*2**k+k*3;
      const y=h*(.46+k*.06+(.09*sin(z)+.037*cos(2.7*z)+.012*sin(z*8)+.005*cos(37*z))*(1-k*.2));
      box(x,y,1,h,['#205b50','#154239','#0a2922',dark][k]);
      if(k===3 && sin(z*12)>0) box(x,y-5*sin(z*87)**2,1,7,dark);
    }
    out.drawImage(sky,0,0);
    for(let j=0;j<h-horizon;j++){
      const shift=round((1+j*.09)*(sin(j*1.8+t)+sin(2*t-j*.47)));
      out.drawImage(sky,0,horizon-1-j,w,1,shift,horizon+j,w,1);
      out.fillStyle='rgba(0,10,12,'+(.25+.36*j/(h-horizon))+')';
      out.fillRect(0,horizon+j,w,1);
      const glint=sin(1.4*j+t*2)+cos(j*.31-t);
      if(glint>0) {
        out.fillStyle='#a5ebcb';
        out.globalAlpha=glint*.33;
        out.fillRect(round(w*.67+shift+sin(j*20)*j*.11),horizon+j,2+floor(j*.08),1);
        out.globalAlpha=1;
      }
    }
    // The boat is closer than the far shore. Its wake spreads left.
    pen.clearRect(0,0,w,h);
    const x=floor(w*(.40+.04*sin(t*.21))),y=floor(h*.76)+round(sin(t)*.8);
    box(x,y-27,1,28,dark);
    for(let j=0;j<20;j++) {
      box(x+2,y-24+j,1+floor(j*.53),1,'#b4e7b6');
      box(x-2-floor(j*.36),y-24+j,1+floor(j*.36),1,'#66a989');
    }
    for(let j=0;j<4;j++) box(x-15+j*2,y+j,32-j*4,1,dark);
    box(x-7,y-2,2,2,'#ffe49a');
    out.drawImage(sky,0,0);
    out.globalAlpha=.53;
    for(let j=0;j<34;j++) {
      out.drawImage(sky,0,y+3-j,w,1,round(sin(t*2+j)*j*.16),y+4+j,w,1);
      out.fillStyle='#598';
      out.fillRect(x-11-j*2,round(y+4+sin(t*3+j*9)+j*.11),3,1);
    }
    out.globalAlpha=1;
    t+=.08;
  }
  function stop(){
    clearInterval(timer);
    if(audio) audio.close();
    audio=null;
    button.setAttribute('aria-pressed',false);
  }
  button.onclick=()=>{
    if(audio) return stop();
    audio=new AudioContext();
    step=0;
    button.setAttribute('aria-pressed',true);
    timer=setInterval(()=>{
      const now=audio.currentTime;
      for(let i=0;i<2;i++) {
        const osc=audio.createOscillator(),gain=audio.createGain();
        osc.type=i?'square':'triangle';
        const root=[0,-5,-3,-7][step>>3&3];
        osc.frequency.value=147*2**((root+(i?12+[[0,7,12,15,19,15,7,12],[19,15,14,12,7,3,7,12],[7,12,16,19,16,12,7,4],[14,16,12,7,4,2,7,12]][step>>3&3][step&7]:0))/12);
        gain.gain.setValueAtTime(0,now);
        gain.gain.linearRampToValueAtTime(i ? .033 : .113,now+.02);
        gain.gain.exponentialRampToValueAtTime(.0001,now+.64);
        osc.connect(gain).connect(audio.destination);
        osc.start();
        osc.stop(now+.65);
      }
      step++;
    },240);
  };
  function visibility(){
    if(document.hidden) stop();
  }
  document.addEventListener('visibilitychange',visibility);
  let loop;
  function sync(){
    clearInterval(loop);
    if(!motion.matches&&!document.hidden) loop=setInterval(draw,80);
  }
  draw();
  sync();
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return ()=>{
    stop();
    clearInterval(loop);
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    document.removeEventListener('visibilitychange',visibility);
    button.onclick=null;
  };
}
