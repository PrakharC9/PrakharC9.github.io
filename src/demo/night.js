// Only an open, visible scene has a clock. Time spent in another tab
// doesn't count towards the stillness. Drawing once is enough for reduced motion.
export function night(paint, fps=10, duration=Infinity) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, elapsed=0, since;
  function stop() {
    clearInterval(timer);
    motion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
  }
  function tick() {
    const now=performance.now();
    elapsed = Math.min(duration,elapsed+(now-since)/1000);
    since=now;
    paint(elapsed,false);
    if (elapsed===duration) stop();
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
  return stop;
}
