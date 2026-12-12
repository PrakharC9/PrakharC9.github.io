// The header cycles the three themes. A note tucked into an illustration
// plays just its own theme. None of these settings survive navigation.
const buttons = [...document.querySelectorAll('[data-tune]')];
const status = document.querySelector('[data-now-playing]');
const titles = {
  mozart: 'Mozart · Eine kleine Nachtmusik',
  grieg: 'Grieg · In the Hall of the Mountain King',
  beethoven: 'Beethoven · Ode to Joy',
};
const suite = Object.keys(titles);
let active;

function indicate() {
  for (const button of buttons) {
    const playing = !!active && (button === active.button || button.dataset.tune === 'suite');
    button.setAttribute('aria-pressed',String(playing));
    button.title = playing ? 'Stop ' + titles[active.id] : button.getAttribute('aria-label');
  }
  status.textContent = active ? titles[active.id] : '';
}

export function stopTunes() {
  if (!active) return;
  const {ctx,gain,source} = active;
  active = undefined;
  indicate();
  // Allow a few milliseconds for the pulse to decay before disconnecting.
  if (source) source.onended = null;
  gain.gain.setTargetAtTime(0,ctx.currentTime,.006);
  setTimeout(()=>ctx.close(),45);
}

async function toggle(button) {
  const mode = button.dataset.tune;
  const turningOff = active && (button === active.button || mode === 'suite');
  stopTunes();
  if (turningOff) return;

  // Unlock Web Audio inside the gesture on mobile. Fetch the score only now.
  let session;
  function fail() {
    if (session !== active) return;
    stopTunes();
    status.textContent = button.title = 'Music unavailable';
  }
  try {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    session = active = {button, ctx, gain, id:mode==='suite' ? suite[0] : mode};
    indicate();
    const [{arrange}] = await Promise.all([import('./classics.js'),ctx.resume()]);
    function play(index) {
      if (active !== session) return;
      try {
        if (mode==='suite') session.id = suite[index];
        const source = session.source = ctx.createBufferSource();
        source.buffer = arrange(ctx,session.id);
        source.connect(gain);
        source.loop = mode!=='suite';
        if (!source.loop) source.onended = ()=>play((index+1)%suite.length);
        source.start();
        indicate();
      } catch { fail(); }
    }
    play(0);
  } catch { fail(); }
}

if (typeof AudioContext === 'function') {
  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click',()=>toggle(button));
    button.closest('dialog')?.addEventListener('close',()=>{
      if (active?.button === button) stopTunes();
    });
  }
  document.querySelector('.flask')?.addEventListener('click',()=>{
    if (active?.button.dataset.tune==='beethoven') stopTunes();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stopTunes();
  });
  window.addEventListener('pagehide',stopTunes);
}
