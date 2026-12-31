import { scene } from './swan-score.js';

// Pulse widths give the two soloists different colours. Round the corners
// of each pulse in the frequency domain, especially the quiet tremolo.
function wave(ctx, width, rolloff) {
  const real=new Float32Array(23);
  for (let i=1;i<real.length;i++) {
    real[i]=Math.sin(Math.PI*width*i)/i*Math.exp(-rolloff*i*i);
  }
  return ctx.createPeriodicWave(real,new Float32Array(real.length));
}

export function ensemble(ctx,output) {
  const bus=ctx.createGain();
  bus.connect(output);
  // Short, progressively darker reflections. No impulse file and
  // no feedback loop to keep processing after the last note decays.
  for (const [lag,amount,hz] of [[.071,.14,3300],[.174,.17,2400],[.346,.19,1700],[.522,.09,1100],[.697,.06,900]]) {
    const delay=ctx.createDelay(), filter=ctx.createBiquadFilter(), mix=ctx.createGain();
    delay.delayTime.value=lag;
    filter.frequency.value=hz;
    mix.gain.value=amount;
    bus.connect(delay).connect(filter).connect(mix).connect(output);
  }

  const voices={
    reed:  {tone:wave(ctx,.36,.034), gain:.112, attack:.044, release:.12,  pan:-.09},
    horn:  {tone:wave(ctx,.21,.021), gain:.147, attack:.036, release:.107, pan:.09},
    bass:  {tone:null,               gain:.081, attack:.016, release:.124, pan:0},
    pedal: {tone:wave(ctx,.5,.061),  gain:.039, attack:.055, release:.12,  pan:0},
    pulse: {tone:wave(ctx,.44,.052), gain:.040, attack:.016, release:.077, pan:-.23},
    pluck: {tone:wave(ctx,.28,.016), gain:.070, attack:.007, release:.28,  pan:.24},
  };
  for (const v of Object.values(voices)) {
    v.out=bus;
    if (v.pan && ctx.createStereoPanner) {
      v.out=ctx.createStereoPanner();
      v.out.pan.value=v.pan;
      v.out.connect(bus);
    }
  }

  function play({part,key,beat,length,weight},start,unit) {
    const v=voices[part], osc=ctx.createOscillator(), amp=ctx.createGain();
    if (v.tone) osc.setPeriodicWave(v.tone);
    else osc.type='triangle';
    const t=start+beat*unit, duration=length*unit, end=t+duration;
    const peak=v.gain*weight*.966**Math.max(0,key-76);
    const attack=Math.min(v.attack,duration*.19);
    osc.frequency.value=440 * 2**((key-69)/12);
    const solo=part==='horn' || part==='reed';
    if (solo && duration>.42) {
      // Let the long notes bloom before the vibrato enters.
      const curve=new Float32Array(Math.ceil(duration*60));
      for (let i=0;i<curve.length;i++) {
        const s=duration*i/(curve.length-1);
        curve[i]=Math.min(1,Math.max(0,(s-.16)*3))*6*Math.sin(2*Math.PI*4.65*s);
      }
      osc.detune.setValueCurveAtTime(curve,t,duration);
    }
    const g=amp.gain;
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(peak,t+attack);
    if (part==='pluck') {
      g.exponentialRampToValueAtTime(peak*.13,end);
    } else {
      g.linearRampToValueAtTime(peak*(solo ? .78 : .64),t+duration*.33);
      if (solo) g.linearRampToValueAtTime(peak*.89,t+duration*.64);
      g.linearRampToValueAtTime(peak*(solo ? .58 : .36),t+duration*.91);
    }
    g.linearRampToValueAtTime(0,end+v.release);
    osc.connect(amp).connect(v.out);
    osc.start(t);
    osc.stop(end+v.release);
  }
  return (bar,start)=>{
    for (const n of bar.notes) play(n,start,bar.seconds/4);
  };
}

export function playSwan(ctx,output) {
  const render=ensemble(ctx,output);
  let when=ctx.currentTime+.05, index=0, timer;
  function queue() {
    if (ctx.state==='closed') return;
    const bar=scene[index];
    when=Math.max(when,ctx.currentTime+.015);
    render(bar,when);
    when+=bar.seconds;
    index=(index+1)%scene.length;
    timer=setTimeout(queue,Math.max(0,(when-ctx.currentTime-1)*1000));
  }
  queue();
  return ()=>clearTimeout(timer);
}
