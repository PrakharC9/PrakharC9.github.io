// The header cycles the three themes. A note tucked into an illustration
// plays just its own theme. None of these settings survive navigation.
const buttons = [...document.querySelectorAll('[data-tune]')];
const status = document.querySelector('[data-now-playing]');
const titles = {
  swan: 'Tchaikovsky · Swan Lake',
  mozart: 'Mozart · Eine kleine Nachtmusik',
  grieg: 'Grieg · In the Hall of the Mountain King',
  beethoven: 'Beethoven · Ode to Joy',
};
const suite = ['beethoven','grieg','mozart'];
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
  const {ctx,gain,cancel} = active;
  active = undefined;
  indicate();
  // Allow a few milliseconds for the pulse to decay before disconnecting.
  cancel?.();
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
    const resume = ctx.resume();
    async function play(index) {
      if (active !== session) return;
      try {
        const id = mode==='suite' ? suite[index] : mode;
        const next = mode==='suite' ? ()=>play((index+1)%suite.length) : null;
        const load = id==='swan' ? import('./swan.js')
          : id==='mozart' ? import('./mozart.js') : import('./classics.js');
        const [score] = await Promise.all([load,resume]);
        if (active !== session) return;
        session.id = id;
        if (id==='swan') {
          session.cancel = score.playSwan(ctx,gain);
        } else if (id==='mozart') {
          session.cancel = score.playMozart(ctx,gain,next);
        } else {
          const source = ctx.createBufferSource();
          source.buffer = score.arrange(ctx,id);
          source.connect(gain);
          source.loop = !next;
          source.onended = next;
          session.cancel = ()=>{ source.onended=null; };
          source.start();
        }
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
