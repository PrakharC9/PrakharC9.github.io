// Only an open, visible scene has a clock. Time spent in another tab
// doesn't count towards the stillness. Drawing once is enough for reduced motion.
export function night(paint, fps=10) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, elapsed=0, since;
  function tick() {
    const now=performance.now();
    elapsed += (now-since)/1000;
    since=now;
    paint(elapsed,false);
  }
  function sync() {
    clearInterval(timer);
    if (document.hidden) return;
    since=performance.now();
    paint(elapsed,motion.matches);
    if (!motion.matches) timer=setInterval(tick,1000/fps);
  }
  sync();
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return () => {
    clearInterval(timer);
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
  };
}
