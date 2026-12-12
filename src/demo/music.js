// Four eight-beat patterns. Synthesize a seamless loop on the first click,
// including the echo and releases that cross back into the first pattern.
function compose(context) {
  const rate = 32000, tick = 4000;
  const length = 128*tick;
  const loop = context.createBuffer(2, length, rate);
  const left = loop.getChannelData(0), right = loop.getChannelData(1);
  const tau = 2*Math.PI;
  const chords = [
    [38,57,60,64,65,69],
    [34,53,57,60,62,65],
    [41,57,60,64,67,72],
    [36,55,58,62,64,67]
  ];
  const phrase = [5,0,0,3,0,0,4,0, 0,2,0,0,3,0,0,0, 0,0,1,0,0,0,2,0, 0,0,0,3,0,2,0,0];
  function voice(at, note, duration, kind, pan) {
    const phase = tau*440*2**((note-69)/12)/rate;
    const n = duration*tick;
    for (let i=0; i<n; ++i) {
      const p = i*phase, u = i/n;
      let sample;
      if (kind==='pad') {
        sample = .022 * Math.sin(u*Math.PI) * (Math.sin(p)+.6*Math.sin(p*1.003));
      } else if (kind==='bass') {
        sample = .12 * Math.min(i/600,1) * (1-u)**.65 * (Math.sin(p)+.22*Math.sin(p*2));
      } else {
        const envelope = Math.min(i/150,1) * (1-u)**4;
        sample = .07 * envelope * (Math.sin(p)+.32*Math.sin(3*p)+.15*Math.sin(5*p));
      }
      const j = (at*tick+i)%length;
      left[j] += sample*(1-pan);
      right[j] += sample*(1+pan);
    }
  }
  chords.forEach((chord, k) => {
    const start=k*32;
    for (let c=1; c<=4; c++) voice(start, chord[c], 39, 'pad', c%2?.38:-.38);
    for (const i of [0,8,14,20,24]) voice(start+i, chord[0]+(i===14?12:0), i===0?9:5, 'bass', 0);
    phrase.forEach((value,i) => {
      if (value) voice(start+i, chord[value]+(i<6 && k===2 ? 0 : 12), 7, 'lead', .2*Math.cos(i));
    });
  });
  const dry = left.slice();
  for (let i=0; i<length; ++i) {
    left[i] += .32*right[(i+length-3*tick)%length];
    right[i] += .27*dry[(i+length-5*tick)%length];
  }
  const source=context.createBufferSource();
  source.buffer=loop;
  source.loop=true;
  source.connect(context.destination);
  source.start();
}

function installMusic() {
  const buttons = document.querySelectorAll('[data-sound]');
  if (!window.AudioContext) return;
  let context;
  function reflectState() {
    const on = context.state === 'running';
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', on ? 'Mute music' : 'Play music');
      button.querySelector('[data-level]').textContent = on ? 'on' : 'off';
    });
  }
  async function toggle() {
    if (!context) {
      context = new AudioContext();
      context.onstatechange = reflectState;
      compose(context);
      await context.resume();
    } else if (context.state === 'running') await context.suspend();
    else await context.resume();
    reflectState();
  }
  buttons.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', toggle);
  });
  let resume = false;
  window.addEventListener('pagehide', () => {
    resume = context?.state === 'running';
    if (resume) context.suspend();
  });
  window.addEventListener('pageshow', () => {
    if (resume) context.resume();
  });
  return () => context?.state === 'running' ? context.currentTime : null;
}
