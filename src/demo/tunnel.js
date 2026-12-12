// A 90s tunnel effect. Build a polar lookup table once, then slide a
// checker texture down it and steer the viewport with the pointer.
function visitTunnel() {
  const dialog = document.querySelector('#tunnel');
  if (dialog.open) return;
  dialog.showModal();
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width = Math.min(640,Math.ceil(innerWidth/2));
  const h = canvas.height = Math.min(520,Math.ceil(innerHeight/2));
  const image = ctx.createImageData(w,h);
  const pixels = new Uint32Array(image.data.buffer);
  const stride = w*2;
  const angles = new Float32Array(w*h*4);
  const distance = new Float32Array(w*h*4);
  const palette = new Uint32Array(256);
  for (let c=0; c<256; c++) {
    const t = c/255;
    palette[c] = (255<<24) | (Math.floor(212*t*t)<<16) | (c<<8) | Math.floor(165*t**3);
  }
  for (let y=-h; y<h; y++) for (let x=-w; x<w; x++) {
    const p = (y+h)*stride+x+w;
    angles[p] = 14*Math.atan2(y,x)/Math.PI;
    distance[p] = Math.min(80,1.6*Math.min(w,h)/Math.max(1,Math.hypot(x,y)));
  }
  let px=0, py=0, frame, last=-100;
  const start = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(now) {
    if (now-last > 31) {
      const s = (now-start)*.001;
      const left = Math.floor(w*(.5+.19*Math.sin(.8*s)-px));
      const top = Math.floor(h*(.5+.12*Math.cos(1.4*s)-py));
      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        const p = (y+top)*stride+x+left;
        const z = distance[p];
        const a = angles[p] + s*1.5 + Math.sin(z*.56-s*1.4)*1.9;
        const b = z - s*2.2;
        const seam = Math.min(Math.abs(a-Math.round(a)),Math.abs(b-Math.round(b)));
        const cell = (Math.floor(a)^Math.floor(b))&1;
        const value = (seam<.04?245:cell?135:26) * Math.min(1,7/z) * Math.max(0,1-z/42);
        pixels[y*w+x] = palette[value|0];
      }
      ctx.putImageData(image,0,0);
      last=now;
    }
    if (!reduced.matches) frame=requestAnimationFrame(draw);
  }
  dialog.onpointermove = e => {
    px = (e.clientX/innerWidth-.5)*.49;
    py = (e.clientY/innerHeight-.5)*.49;
  };
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);
    dialog.onpointermove=null;
    dialog.onclose=null;
    document.dispatchEvent(new Event('console-visibility'));
  };
  draw(start);
  document.dispatchEvent(new Event('console-visibility'));
}
