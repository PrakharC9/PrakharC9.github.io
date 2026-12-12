const musicTime = installMusic();
const stage = document.querySelector('.stage');
const sculpture = stage.querySelector('.sculpture');
const screen = sculpture.querySelector('canvas').getContext('2d');
const horizon = stage.querySelector('.field canvas').getContext('2d', { alpha:false });
const draw = createMesh(screen.canvas.width);
const landscape = createTerrain(horizon.canvas.width, horizon.canvas.height);
const motion = matchMedia('(prefers-reduced-motion: reduce)');

let scene = 0, next = 0, elapsed = 0, time = 0;
let changeAt = 11 + Math.random()*6;
let paused = motion.matches, visible = false;
let x = 0, y = 0, tiltX = 0, tiltY = 0;
let frameId = 0, last = 0, lastLandscape = -1, leftAt = 0;

function chooseShape() {
  return (scene + 1 + Math.floor(Math.random()*3)) % 4;
}

function render() {
  let mix = 0;
  if (elapsed >= changeAt) {
    if (scene === next) next = chooseShape();
    const progress = Math.min(1,(elapsed-changeAt)/2.35);
    mix = progress*progress*(3-2*progress);
    if (progress === 1) {
      scene = next;
      changeAt = elapsed + 10 + Math.random()*16;
      mix = 0;
    }
  }
  const pixels = draw(scene,time,tiltX,tiltY,next,mix);
  screen.putImageData(new ImageData(pixels,screen.canvas.width),0,0);
  if (elapsed-lastLandscape >= .075) {
    horizon.putImageData(new ImageData(landscape(elapsed),horizon.canvas.width),0,0);
    lastLandscape = elapsed;
  }
}

function animate(now) {
  if (now-last >= 1000/32) {
    const delta = Math.min(.08,(now-last)*.001);
    const beat = musicTime?.();
    elapsed += delta;
    time += delta*(beat == null ? 1 : 1 + .38*Math.cos(Math.PI*beat));
    last = now;
    tiltX += (x-tiltX)*.07;
    tiltY += (y-tiltY)*.07;
    render();
  }
  frameId = requestAnimationFrame(animate);
}

function sync() {
  cancelAnimationFrame(frameId);
  sculpture.setAttribute('aria-label',paused ? 'Animate the wireframe' : 'Freeze the wireframe animation');
  if (!paused && visible && !document.hidden && !document.querySelector('dialog[open]')) {
    last = performance.now();
    frameId = requestAnimationFrame(animate);
  }
}

sculpture.onclick = () => { paused = !paused; sync(); };
stage.onpointermove = event => {
  if (event.pointerType !== 'mouse' || paused) return;
  const box = sculpture.getBoundingClientRect();
  x = Math.max(-.42, Math.min(.42,(event.clientX-box.left)/box.width-.5));
  y = Math.max(-.35, Math.min(.35,(event.clientY-box.top)/box.height-.5));
};
stage.onpointerleave = () => { x=y=0; };
motion.addEventListener('change',()=>{ paused=motion.matches; sync(); });
document.addEventListener('visibilitychange',sync);
document.addEventListener('console-visibility',sync);
new IntersectionObserver(([entry])=>{
  // Come back to a different shape after spending time reading the page.
  // Nothing needs to run while the scene is offscreen.
  if (visible && !entry.isIntersecting) leftAt = entry.time;
  if (entry.isIntersecting && !paused && leftAt && entry.time-leftAt > 15000) {
    scene = next = chooseShape();
    changeAt = elapsed + 10 + Math.random()*16;
    render();
  }
  visible = entry.isIntersecting;
  sync();
}).observe(stage);
render();
stage.querySelectorAll('img').forEach(img=>{ img.hidden=true; });
sculpture.disabled = false;
sync();
