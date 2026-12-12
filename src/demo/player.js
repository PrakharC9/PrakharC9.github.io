const musicTime=installMusic();

const mount=document.querySelector('.mount');
const stage=mount.querySelector('.stage');
const dialog=mount.nextElementSibling;
const expand=stage.querySelector('[data-expand]');
const play=stage.querySelector('[data-play]');
const canvas=stage.querySelector('.chrome');
const reflection=stage.querySelector('.reflection').getContext('2d');
const ctx=canvas.getContext('2d');
const draw=createRenderer(canvas.width);
const names=['Chrome Knot','Vector Bloom','Gyroscope'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let scene=0, time=0, paused=motion.matches, visible=true;
let x=0, y=0, tiltX=0, tiltY=0;
let frameId=0, last=0;
reflection.imageSmoothingEnabled=false;

function render() {
  const pixels=draw(scene,time,tiltX,tiltY);
  ctx.putImageData(new ImageData(pixels,canvas.width),0,0);
  reflection.clearRect(0,0,280,74);
  for (let i=0;i<74;i++) {
    const wave=Math.sin(i*43.9+time)*Math.sin(i*.5-time*1.5);
    const shift=Math.round(wave*(13+i*.42));
    reflection.globalAlpha=Math.min(1,.18+Math.abs(wave));
    reflection.drawImage(canvas,0,Math.round(271-i*3.1+wave*27),280,1,shift,i,280,1);
  }
}
function animate(now) {
  if (now-last >= 1000/32) {
    // A slight push on each downbeat ties the motion to the optional tracker loop.
    const beat=musicTime?.();
    const pace=beat==null ? 1 : 1 + .42*Math.cos(Math.PI*beat);
    time+=Math.min(.08,(now-last)*.001)*pace;
    last=now;
    tiltX+=(x-tiltX)*.07;
    tiltY+=(y-tiltY)*.07;
    render();
  }
  frameId=requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(frameId);
  play.toggleAttribute('data-paused',paused);
  play.title=paused?'Play animation':'Pause animation';
  play.setAttribute('aria-label',play.title);
  if (!paused && visible && !document.hidden) {
    last=performance.now();
    frameId=requestAnimationFrame(animate);
  }
}
function change(step) {
  scene=(scene+step+names.length)%names.length;
  stage.querySelector('.track').textContent=names[scene];
  time=tiltX=tiltY=0;
  render();
}
stage.querySelector('[data-prev]').onclick=()=>change(-1);
stage.querySelector('[data-next]').onclick=()=>change(1);
play.onclick=()=>{ paused=!paused; sync(); };
expand.onclick=()=>{
  if (dialog.open) return dialog.close();
  dialog.append(stage);
  dialog.showModal();
  expand.title='Close demo';
  expand.setAttribute('aria-label',expand.title);
  expand.focus();
};
dialog.onclose=()=>{
  mount.append(stage);
  expand.title='Expand demo';
  expand.setAttribute('aria-label',expand.title);
  expand.focus({preventScroll:true});
};
stage.addEventListener('keydown',event=>{
  if (event.key==='ArrowLeft') change(-1);
  if (event.key==='ArrowRight') change(1);
});
stage.onpointermove=event=>{
  if (event.pointerType!=='mouse' || paused) return;
  const bounds=canvas.getBoundingClientRect();
  x=Math.max(-.42,Math.min(.42,(event.clientX-bounds.left)/bounds.width-.5));
  y=Math.max(-.35,Math.min(.35,(event.clientY-bounds.top)/bounds.height-.5));
};
stage.onpointerleave=()=>{ x=y=0; };
motion.addEventListener('change',()=>{ paused=motion.matches; sync(); });
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  sync();
}).observe(stage);
render();
stage.querySelector('.still').hidden=true;
stage.querySelector('.transport').hidden=false;
sync();
