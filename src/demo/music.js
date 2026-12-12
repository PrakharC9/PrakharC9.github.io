// Night Crossing. A little 6/8 tracker in D minor. Each bar has twelve
// sixteenths. A dash holds a note, a dot rests. The seventh is raised.
const bars = [
  ['d','1-..3-5--.43'], ['a','2-..4-7--.54'],
  ['d','3-5-8-9-8-5-'], ['g','6---4-3-2---'],
  ['b','1-..3-6--.53'], ['g','4-..6-8--.96'],
  ['a','5-4-2-7-5-7-'], ['d','8-----..5-32'],

  ['d','1-235-8-5-43'], ['a','2-457-9-7-54'],
  ['d','3-5-8-a-9-8-'], ['g','b---a-9-8-64'],
  ['b','6-5-3-1-3-56'], ['g','8---6-4-6-89'],
  ['e','b-9-6-4-6-9-'], ['a','7-----5-..57'],

  ['b','a---9-8---5-'], ['f','3-5-8-a-8-53'],
  ['g','4-6-8-b---a-'], ['d','9-8-5-3---5-'],
  ['b','a-98a-c-..a-'], ['g','b-a-8-6-4-68'],
  ['e','9-64..9-6489'], ['a','7---5-7---57'],

  ['d','8-..5-3-..21'], ['a','2-..4-7--.54'],
  ['d','3-5-8-9-8-5-'], ['g','6---4-3-2---'],
  ['b','1-356-a-9-86'], ['g','4-688-b-..a-'],
  ['a','9-7-5-2-4-7-'], ['d','8-------....']
];
const scale = [0,62,64,65,67,69,70,73,74,76,77,79,81];
const chords = {
  d:[38,45,50,53], a:[33,40,49,52], g:[31,38,46,50], b:[34,41,46,50],
  e:[40,46,52,55], f:[36,41,45,53]
};
const rate = 24000;
const tick = 3000; // 125 ms
const names = ['C-','C#','D-','D#','E-','F-','F#','G-','G#','A-','A#','B-'];
const note = n => n ? names[n%12]+(Math.floor(n/12)-1) : '...';

// Render to one small, sample-accurate loop only when the listener asks.
// The tracker display reads the same events as the four sound channels.
function render(ctx) {
  const buffer = ctx.createBuffer(1, bars.length*12*tick, rate);
  const pcm = buffer.getChannelData(0);
  const rows = [];
  function voice(step, channel, key, length, volume) {
    if (!key) return;
    const pitch = 440 * 2**((key-69)/12) / rate;
    const duration = Math.round(length*tick);
    let phase = 0;
    for (let i=0; i<duration; i++) {
      const t = i / duration;
      phase += pitch;
      const p = phase%1;
      let wave;
      if (channel === 0) {
        // 25% pulse with a quieter tail.
        wave = (p < .25 ? 1 : -1/3) * (.64 + .36*Math.exp(-8*t));
      } else if (channel === 1) {
        wave = (p < .5 ? 1 : -1) * (1-t)**2;
      } else if (channel === 2) {
        wave = 4*Math.abs(Math.floor(32*p)/32 - .5)-1;
      } else {
        wave = (2*Math.random()-1) * (1-t)**4;
      }
      const envelope = Math.min(1,i/60,(duration-i)/230);
      pcm[step*tick+i] += volume * wave * envelope;
    }
  }
  for (const [bar,[chord,melody]] of bars.entries()) {
    const arp = chords[chord];
    const lift = bar >= 8 && bar < 24;
    for (let i=0; i<12; i++) {
      const step = rows.length;
      const lead = scale[parseInt(melody[i],16)];
      let hold = 1;
      while (melody[i+hold] === '-') hold++;
      const bass = i === 0 ? arp[0] : i === 6 ? arp[1] : 0;
      const chime = (lift || i%2 === 0) ? arp[[1,2,3,2,1,3,2,3,1,2,3,2][i]]+12 : 0;
      const snare = i === 6 && bar >= 4;
      const hat = bar >= 4 && (i%2 === 0 || (lift && i === 11));
      voice(step,0,lead,hold-.12,.115);
      voice(step,1,chime,.94,.038);
      voice(step,2,bass,lift ? 3.9 : 5.45,.123);
      voice(step,3,hat ? 1 : 0,snare ? 1.28 : .48,snare ? .11 : .043);
      rows.push([note(lead),note(chime),note(bass),snare?'SNR':hat?'HAT':'...'].join('  '));
    }
  }
  return {rows, buffer};
}

export function music(scene, signal) {
  const ctx = new AudioContext();
  const score = scene.querySelector('.score');
  const sound = ctx.createBufferSource();
  const gain = ctx.createGain();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function stop() {
    clearInterval(timer);
    gain.gain.setTargetAtTime(0,ctx.currentTime,.006);
    setTimeout(() => ctx.close(),45);
  }
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) scene.close();
  },{signal});
  try {
    ctx.resume().catch(() => { if (!signal.aborted) scene.close(); });
    const {rows,buffer} = render(ctx);
    sound.buffer = buffer;
    sound.loop = true;
    sound.connect(gain).connect(ctx.destination);
    const start = ctx.currentTime+.03;
    sound.start(start);
    function draw() {
      // Keep the active row centered, as in a tracker pattern editor.
      const head = Math.floor(Math.max(0,ctx.currentTime-start)*rate/tick);
      const lines = [];
      for (let i=-4; i<=4; i++) {
        const n = (head+i+rows.length)%rows.length;
        const line = document.createElement('span');
        if (i===0) line.className = 'now';
        const offset = n.toString(16).toUpperCase().padStart(3,'0');
        line.textContent = (i===0 ? '> ' : '  ') + offset + '  ' + rows[n] + '\n';
        lines.push(line);
      }
      score.replaceChildren(...lines);
    }
    function sync() {
      clearInterval(timer);
      draw();
      if (!reduced.matches) timer = setInterval(draw,1000*tick/rate);
    }
    reduced.addEventListener('change',sync,{signal});
    sync();
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}
