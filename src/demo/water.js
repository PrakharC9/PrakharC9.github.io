// Only the last eight lines of the illustration move. All other marks,
// including the still water underneath, belong to the static pine.
function startWater() {
  const canvas = document.querySelector('.pine canvas');
  const control = document.querySelector('[data-water]');
  if (!canvas?.getContext || !('IntersectionObserver' in window)) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Rule 90. One cell spans four characters. A new disturbance enters at
  // the shoreline, then each row is the XOR of its two upstream neighbours.
  const width = 26, depth = 8;
  let rows = Array.from({length:depth}, () => new Uint8Array(width));
  function advance() {
    const next = rows.map((row,y) => row.map((_,x) =>
      y ? rows[y-1][x-1] ^ rows[y-1][x+1] : 0
    ));
    next[0][4+Math.floor(18*Math.random())] = 1;
    rows = next;
  }
  for (let j=0; j<depth; j++) advance();

  // Fade between generations instead of blinking cells on and off. Offset
  // the reflected strokes along each row as a swell travels across the lake.
  let last = rows, step = 0;
  const fps = 8;
  function sample(row, u) {
    const i = Math.floor(u), f = u-i;
    return (1-f)*(row[i] || 0) + f*(row[i+1] || 0);
  }
  function draw() {
    const t = step / fps;
    const mix = .5 - .5*Math.cos(Math.PI*(step%fps)/fps);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#8fe5af';
    for (let y=0; y<depth; y++) {
      const sway = 1.5*Math.sin(t*.78-y*.65) + .7*Math.sin(t*1.12+y*1.4);
      for (let x=0; x<104; x++) {
        const u = x + sway;
        const cell = (1-mix)*sample(last[y],u/4) + mix*sample(rows[y],u/4);
        const shore = Math.min(1,(49 - y*2.5 - Math.abs(x-52))/7);
        if (shore <= 0) continue;
        const crest = .5 + .5*Math.cos(.36*u - t*1.55 + y*2 + Math.sin(y*1.9+t*.6));
        const wave = .5 + .5*Math.sin(.14*u + t*.8 - y*1.15);
        const light = shore*(1-.085*y)*(.35+.65*wave)*(.23+.77*crest)*(.36+cell*.68);
        if (light < .04) continue;

        // A broken line of -, ~ and = in the same 6 x 9 cells as the pine.
        const left = 6*x, top = 9*y+3;
        ctx.globalAlpha = Math.min(1,(light-.04)*1.95);
        if ((x+3*y)%5===0) {
          ctx.fillRect(left,top+1,2,1);
          ctx.fillRect(left+2,top,3,1);
        } else {
          ctx.fillRect(left,top,5,1);
          if (light>.27) {
            ctx.globalAlpha = Math.min(1,(light-.27)*2);
            ctx.fillRect(left,top+2,5,1);
          }
        }
      }
    }
  }

  function tick() {
    if (++step % fps === 0) {
      last = rows;
      advance();
    }
    draw();
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, paused = false, timer;
  function sync() {
    clearInterval(timer);
    control.hidden = motion.matches;
    canvas.hidden = motion.matches;
    if (!visible || paused || document.hidden || motion.matches || document.querySelector('dialog[open]')) return;
    draw();
    timer = setInterval(tick, 1000/fps);
  }
  control.onclick = () => {
    paused = !paused;
    control.textContent = paused ? 'Resume water animation' : 'Pause water animation';
    sync();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  const dialogs = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(dialog =>
    dialogs.observe(dialog,{attributes:true, attributeFilter:['open']})
  );
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
}
startWater();
