import { allegro } from './kv525.js';

const tick = 60 / (132 * 384);
export const barSeconds = 4 * 384 * tick;

// A pulse for each upper string, with the highest harmonics rolled off.
// The cello has the rounder triangle voice. All parts keep their written octaves.
function pulse(ctx, duty) {
  const real = new Float32Array(25);
  for (let n=1;n<real.length;n++) {
    real[n] = Math.sin(Math.PI*duty*n) / n * Math.exp(-.012*n*n);
  }
  return ctx.createPeriodicWave(real,new Float32Array(real.length));
}

export function orchestra(ctx, output) {
  const waves = [pulse(ctx,.25), pulse(ctx,.375), pulse(ctx,.5)];
  const forte = [76,55,55,66];
  const level = [.11,.052,.047,.114];

  function note(time, part, key, ticks, velocity) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    if (part===3) osc.type = 'triangle';
    else osc.setPeriodicWave(waves[part]);
    osc.frequency.value = 440 * 2**((key-69)/12);

    // Leave a little air between bow strokes, less on the turns and trills.
    const length = ticks*tick * (ticks===192 ? .81 : ticks===384 ? .86 : .94);
    // Keep the treble from biting, and the measured tremolos behind the tune.
    const weight = part>0 && ticks===96 ? .7 : 1;
    const peak = level[part] * (velocity/forte[part])**2.5 * weight * .97**Math.max(0,key-76);
    const gain = amp.gain;
    gain.setValueAtTime(0,time);
    gain.linearRampToValueAtTime(peak,time+.004);
    gain.linearRampToValueAtTime(peak*.76,time+Math.min(.065,length*.46));
    gain.linearRampToValueAtTime(peak*.45,time+length-Math.min(.048,length*.33));
    gain.linearRampToValueAtTime(0,time+length);
    osc.connect(amp).connect(output);
    osc.start(time);
    osc.stop(time+length);
  }

  return (bar, start) => {
    const notes = allegro[bar];
    for (let i=0;i<notes.length;i+=5) {
      note(start+notes[i]*tick,notes[i+1],notes[i+2],notes[i+3],notes[i+4]);
    }
  };
}

// Let the audio clock place the notes. Queue just the next bar ahead so that
// four minutes of music need neither a long PCM buffer nor a timer per note.
export function playMozart(ctx, output, next) {
  const render = orchestra(ctx,output);
  let bar=0, when=ctx.currentTime+.05, timer;
  function queue() {
    if (ctx.state==='closed') return;
    const now = ctx.currentTime;
    if (bar===allegro.length && next) {
      if (when<=now) next();
      else timer=setTimeout(queue,Math.max(30,(when-now)*1000));
      return;
    }
    when = Math.max(when,now+.015);
    render(bar++,when);
    when += barSeconds;
    if (bar===allegro.length) {
      when += .4;
      if (!next) bar=0;
    }
    timer=setTimeout(queue,Math.max(0,(when-ctx.currentTime-1)*1000));
  }
  queue();
  return ()=>clearTimeout(timer);
}
